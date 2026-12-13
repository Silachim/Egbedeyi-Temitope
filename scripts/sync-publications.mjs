import { readFile, writeFile, mkdir, rename } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { curatedPublications } from '../src/data/publicationsData.js'
import { normalizeDoi, mergePublications } from '../src/data/publicationIdentity.js'
import { crossrefEvidence, orcidEvidence, openAlexEvidence, reconcile, assertSnapshot } from './publications/engine.mjs'

const root = new URL('../', import.meta.url)
const file = name => fileURLToPath(new URL(name, root))
const readJson = async name => JSON.parse(await readFile(file(name), 'utf8'))
const config = await readJson('scripts/publications/config.json')
const previous = await readJson('src/data/publicationsAuto.json')
assertSnapshot(previous)
const args = process.argv.slice(2)
if (args.some(arg=>!['--apply','--dry-run'].includes(arg)) || args.includes('--apply') && args.includes('--dry-run')) {
  throw new Error('Use --dry-run (default) or --apply.')
}
const apply = args.includes('--apply')
const reportDir = '.publication-sync'
const statuses = {}
const evidence = []
const records = new Map()
const warnings = []
const userAgent = 'EgbedeyiAcademicWebsite/1.0 (https://egbedeyitemitope.com)'
const delay = ms => new Promise(resolve=>setTimeout(resolve,ms))

async function request(origin, pathname, params={}, token='') {
  const url = new URL(pathname,origin)
  for (const [key,value] of Object.entries(params)) if (value!==undefined && value!=='') url.searchParams.set(key,value)
  const headers = {Accept:'application/json','User-Agent':userAgent}
  if (token) headers.Authorization='Bearer '+token
  for(let attempt=0;attempt<3;attempt++) {
    try {
      const response = await fetch(url, {headers, signal:AbortSignal.timeout(25000), redirect:'error'})
      if (response.status===404) return null
      if (response.status===429 || response.status>=500) {
        if(attempt<2) { await delay(Math.min(10000, Math.max(1000*(2**attempt), Number(response.headers.get('retry-after')||0)*1000))); continue }
      }
      if (!response.ok) throw new Error('HTTP '+response.status)
      return await response.json()
    } catch (error) {
      // Do not expose API keys/URL credentials or raw response bodies in reports.
      if (attempt===2 || /^HTTP (?:4\d\d)$/.test(error.message)) {
        throw new Error(/^HTTP \d+$/.test(error.message)?error.message:'Request failed or response was invalid')
      }
      await delay(1000*(2**attempt))
    }
  }
  throw new Error('Request exhausted retries')
}

async function runSource(name, fn, required=false) {
  try {
    const result = await fn()
    if (!Array.isArray(result)) throw new Error('Unexpected API response')
    evidence.push(...result.filter(Boolean))
    statuses[name] = {ok:true, found:result.filter(Boolean).length}
  } catch(error) {
    statuses[name] = {ok:false, error:error.message}
    warnings.push(name+': '+error.message)
    if(required) statuses[name].required=true
  }
}

// Crossref's ORCID search and a bounded author search find new publisher deposits.
async function crossrefList(params, maxPages=4) {
  let cursor='*'
  const entries=[]
  for(let page=0;page<maxPages;page++) {
    const data=await request('https://api.crossref.org','/works',{...params,rows:100,cursor,
      mailto:process.env.CROSSREF_MAILTO||''})
    const items=data?.message?.items
    if(!Array.isArray(items)) throw new Error('Unexpected Crossref response')
    entries.push(...items)
    if(items.length<100 || !data.message['next-cursor']) return entries
    cursor=data.message['next-cursor']
    await delay(300)
  }
  warnings.push('Crossref search reached its page limit; later results were not examined.')
  return entries
}

function storeCrossref(items) {
  return items.map(raw=>{
    const doi=normalizeDoi(raw.DOI)
    if(doi) records.set(doi,raw)
    return crossrefEvidence(raw,config)
  }).filter(Boolean)
}

await runSource('Crossref ORCID', async()=>storeCrossref(await crossrefList({filter:'orcid:'+config.orcid})),true)
await runSource('Crossref author search', async()=>{
  const data=await request('https://api.crossref.org','/works',{'query.author':config.searchName,rows:100,
    mailto:process.env.CROSSREF_MAILTO||''})
  if(!Array.isArray(data?.message?.items)) throw new Error('Unexpected Crossref response')
  return storeCrossref(data.message.items)
})

await runSource('ORCID',async()=>{
  const data=await request('https://pub.orcid.org','/v3.0/'+config.orcid+'/works',{},process.env.ORCID_READ_TOKEN||'')
  if(!Array.isArray(data?.group)) throw new Error('Unexpected ORCID response')
  return orcidEvidence(data)
})

await runSource('OpenAlex',async()=>{
  let cursor='*'
  const items=[]
  for(let page=0;page<10;page++){
    const data=await request('https://api.openalex.org','/works',{
      filter:'authorships.author.orcid:'+config.orcid,
      per_page:100,cursor,select:'id,doi,title,type,authorships,is_retracted',
    },process.env.OPENALEX_API_KEY||'')
    if(!Array.isArray(data?.results)) throw new Error('Unexpected OpenAlex response')
    items.push(...data.results)
    if(data.results.length<100 || !data.meta?.next_cursor) return openAlexEvidence({results:items},config)
    cursor=data.meta.next_cursor
    await delay(300)
  }
  warnings.push('OpenAlex search reached its page limit.')
  return openAlexEvidence({results:items},config)
})

// Obtain publisher metadata for DOIs discovered in each of the other sources.
// Do not retry already curated DOIs; mismatches are reported by reconciliation.
const curatedDois=new Set(curatedPublications.map(p=>normalizeDoi(p.doi)).filter(Boolean))
const candidateDois=[...new Set(evidence.map(e=>e.doi).filter(Boolean))]
  .filter(doi=>!records.has(doi)&&!curatedDois.has(doi))
for(const doi of candidateDois){
  try {
    const data=await request('https://api.crossref.org','/works/'+encodeURIComponent(doi),{
      mailto:process.env.CROSSREF_MAILTO||''})
    if(data?.message?.DOI && normalizeDoi(data.message.DOI)===doi){
      records.set(doi,data.message)
      const item=crossrefEvidence(data.message,config)
      if(item) evidence.push(item)
    }
  } catch(error) { warnings.push('Crossref DOI '+doi+': '+error.message) }
  await delay(250)
}

const result=reconcile({curated:curatedPublications,previous,evidence,crossrefByDoi:records,config})
const blocked=!statuses['Crossref ORCID']?.ok
const report={
  checkedAt:new Date().toISOString(), mode:apply?'apply':'dry-run',
  sources:statuses,warnings, blocked,
  currentTotal:mergePublications(curatedPublications,previous.records).length,
  proposedTotal:result.total, ...result.report,
}
await mkdir(file(reportDir),{recursive:true})
await writeFile(file(reportDir+'/report.json'),JSON.stringify(report,null,2)+'\n')
await writeFile(file(reportDir+'/proposed.json'),JSON.stringify(result.snapshot,null,2)+'\n')
for(const [source,status] of Object.entries(statuses)){
  console.log(status.ok?'OK':'WARNING',source,status.ok?status.found+' records':status.error)
}
console.log('New:',result.report.added.length,'Updated:',result.report.updated.length,'Review:',result.report.review.length,'Proposed total:',result.total)
console.log('Reports: '+reportDir+'/report.json and '+reportDir+'/proposed.json')
if(blocked){
  console.error('Required Crossref query failed. Existing publication data was not changed.')
  process.exitCode=1
} else if(apply && result.changed){
  const target=file('src/data/publicationsAuto.json')
  await writeFile(target+'.tmp',JSON.stringify(result.snapshot,null,2)+'\n')
  await rename(target+'.tmp',target)
  console.log('Verified changes saved to src/data/publicationsAuto.json (local only).')
} else console.log(apply?'No changes necessary.':'Dry run: no website data changed.')
