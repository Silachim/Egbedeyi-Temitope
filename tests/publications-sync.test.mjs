import test from 'node:test'
import assert from 'node:assert/strict'
import { curatedPublications, publications, getFeaturedByType } from '../src/data/publicationsData.js'
import { normalizeTitle, normalizeDoi, mergePublications } from '../src/data/publicationIdentity.js'
import { crossrefEvidence, orcidEvidence, openAlexEvidence, reconcile, assertSnapshot } from '../scripts/publications/engine.mjs'

const config={orcid:'0000-0002-7300-2387',familyName:'Egbedeyi',givenInitial:'T',approved:[],excluded:[]}
const empty={version:1,updatedAt:null,records:[]}
const now=new Date('2026-12-12T12:00:00Z')
function publisher(overrides={}){
  return {DOI:'10.12345/example-test', title:['A synthetic study of children’s mathematics strategies'],
    type:'journal-article','container-title':['Example Journal of Mathematics Education'],
    author:[{given:'Karl William',family:'Example'},{given:'Temitope Funminiyi',family:'Egbedeyi',ORCID:'https://orcid.org/'+config.orcid}],
    'published-online':{'date-parts':[[2026,10,1]]}, volume:'12',issue:'2',page:'10-18',...overrides}
}
function run(raw, opts={}){
  const evidence=opts.evidence??[crossrefEvidence(raw,config)].filter(Boolean)
  return reconcile({curated:opts.curated??curatedPublications,previous:opts.previous??empty,evidence,
    crossrefByDoi:new Map([[normalizeDoi(raw.DOI),raw]]), config:opts.config??config,today:now})
}
test('all curated records and their featured cards remain intact',()=>{
  const curatedIds=new Set(curatedPublications.map(p=>p.id))
  assert.deepEqual(publications.filter(p=>curatedIds.has(p.id)),curatedPublications)
  assert.equal(getFeaturedByType('Journal Articles').length,3)
  assert.equal(getFeaturedByType('Conference Proceedings').length,3)
  assert.equal(publications.filter(p=>p.doi==='10.51272/pmena.47.2025').length,curatedPublications.filter(p=>p.doi==='10.51272/pmena.47.2025').length)
})
test('normalizes punctuation, DOI prefixes, & and hyphenated title variants',()=>{
  assert.equal(normalizeTitle('Children’s Multi-Digit Division & Multiplication'),normalizeTitle("Children's Multidigit Division and Multiplication"))
  assert.equal(normalizeDoi('https://doi.org/10.12345/ABC'), '10.12345/abc')
  assert.equal(normalizeDoi('javascript:alert(1)'), '')
})
test('publisher ORCID match appends a real-shaped new item with ordered APA-style author initials',()=>{
  const r=run(publisher())
  assert.equal(r.report.added.length,1)
  assert.equal(r.total,curatedPublications.length+1)
  const item=r.snapshot.records[0]
  assert.deepEqual(item.authors,[{name:'Example, K. W.'},{name:'Egbedeyi, T. F.',self:true}])
  assert.equal(item.volumeIssuePages,'12(2), 10–18')
  assert.equal(item.abstract,'')
  assert.equal(item.articleUrl,'https://doi.org/10.12345/example-test')
  assert.equal(item.year,2026)
  assert.equal(r.snapshot.updatedAt,'2026-12-12')
})
test('repeat run does not duplicate or rewrite date',()=>{
  const first=run(publisher())
  const second=run(publisher(),{previous:first.snapshot})
  assert.equal(second.changed,false)
  assert.deepEqual(second.snapshot,first.snapshot)
})
test('provider outage or absence preserves previously indexed records',()=>{
  const first=run(publisher())
  const result=run(publisher(),{previous:first.snapshot,evidence:[]})
  assert.equal(result.changed,false)
  assert.deepEqual(result.snapshot,first.snapshot)
})
test('new publisher metadata can update an automatic record without clearing existing data',()=>{
  const first=run(publisher())
  const r=run(publisher({page:'19-27'}),{previous:first.snapshot})
  assert.equal(r.report.updated.length,1)
  assert.equal(r.snapshot.records[0].volumeIssuePages,'12(2), 19–27')
})
test('rejects uncertain name-only hit and conflicting ORCID',()=>{
  const raw=publisher({author:[{given:'Temitope',family:'Egbedeyi'}]})
  assert.equal(run(raw).report.review.length,1)
  assert.equal(run(raw).snapshot.records.length,0)
  const mismatch=publisher({author:[{given:'Temitope',family:'Egbedeyi',ORCID:'0000-0001-1111-1111'}]})
  assert.equal(run(mismatch).snapshot.records.length,0)
})
test('ORCID and OpenAlex corroboration of exact DOI/title supports name match',()=>{
  const raw=publisher({author:[{given:'Temitope',family:'Egbedeyi'}]})
  const ev=[crossrefEvidence(raw,config),
    {source:'ORCID',doi:raw.DOI,title:raw.title[0],identity:true},
    {source:'OpenAlex',doi:raw.DOI,title:raw.title[0],identity:true}]
  assert.equal(run(raw,{evidence:ev}).report.added.length,1)
})
test('ORCID part-of links do not count as article-level DOIs',()=>{
  const result=orcidEvidence({group:[{'work-summary':[{title:{title:{value:'A paper'}},'external-ids':{'external-id':[
    {'external-id-type':'doi','external-id-value':'10.12345/volume','external-id-relationship':'part-of'}]}}]}]})
  assert.equal(result[0].doi,'')
})
test('OpenAlex exact ORCID not merely author name is needed for corroboration',()=>{
  const result=openAlexEvidence({results:[{title:'A paper',doi:'10.12345/paper',authorships:[{author:{orcid:'https://orcid.org/'+config.orcid}}]}]},config)
  assert.equal(result[0].identity,true)
})
test('manual shared proceedings DOI is never used as permission to add a different title',()=>{
  const raw=publisher({DOI:'10.51272/pmena.47.2025',type:'proceedings-article'})
  const curated=[{id:'manual-volume-1',title:'First different conference paper',doi:raw.DOI},{id:'manual-volume-2',title:'Second different conference paper',doi:raw.DOI}]
  assert.equal(run(raw,{curated}).report.review.length,1)
  assert.equal(run(raw,{curated}).snapshot.records.length,0)
  assert.equal(mergePublications(curatedPublications,[]).length,curatedPublications.length)
})
test('normalization identifies same title even when metadata omits a DOI in curated record',()=>{
  const item={id:'manual-existing',title:'A synthetic curated publication title',year:2026}
  const r=run(publisher({title:[item.title]}),{curated:[item]})
  assert.equal(r.report.existing.length,1)
  assert.equal(r.report.metadataNotes.length,1)
  assert.equal(r.total,1)
})
test('near duplicate spelling difference goes to review, never silently merged',()=>{
  const raw=publisher({title:['Availability and Challenges of Inclusive Lower Primary Education Schools']})
  const curated=[{id:'manual-near',title:'Availability and Challenges of Inclusive Lower Primary Education School'}]
  const result=run(raw,{curated})
  assert.equal(result.report.review.length,1)
  assert.equal(result.snapshot.records.length,0)
})
test('different titles for the same new DOI are held for review',()=>{
  const raw=publisher()
  const r=run(raw,{evidence:[crossrefEvidence(raw,config),{source:'ORCID',doi:raw.DOI,title:'Entire proceedings volume',identity:true}]})
  assert.equal(r.snapshot.records.length,0)
  assert.equal(r.report.review.length,2)
})
test('unpublished, unsupported, retracted and correction records are not inserted',()=>{
  for(const raw of [
    publisher({type:'posted-content'}),
    publisher({'published-online':{'date-parts':[[2028,1,1]]}}),
    publisher({title:['Correction: synthetic study of children’s reasoning']}),
    publisher({relation:{'is-preprint-of':[]}}),
    publisher({'updated-by':[{type:'retraction'}]}),
  ]) assert.equal(run(raw).snapshot.records.length,0)
  const raw=publisher()
  assert.equal(run(raw,{evidence:[crossrefEvidence(raw,config),{source:'OpenAlex',doi:raw.DOI,title:raw.title[0],identity:true,retracted:true}]}).snapshot.records.length,0)
})
test('a conference article uses the existing conference grouping and citation fields',()=>{
  const r=run(publisher({type:'proceedings-article',publisher:'Example University'}))
  assert.equal(r.snapshot.records[0].type,'Conference Proceedings')
  assert.equal(r.snapshot.records[0].publisher,'Example University')
  assert.equal(r.snapshot.records[0].volumeIssuePages,'12(2), pp. 10–18')
})
test('review decisions require exact DOI/title and do not override duplicate checks',()=>{
  const raw=publisher({author:[{given:'Temitope',family:'Egbedeyi'}]})
  const approved={...config,approved:[{doi:raw.DOI,title:raw.title[0]}]}
  assert.equal(run(raw,{config:approved}).report.added.length,1)
  assert.equal(run(raw,{config:{...approved,excluded:approved.approved}}).snapshot.records.length,0)
  const wrong={...approved,approved:[{doi:raw.DOI,title:'Another title'}]}
  assert.equal(run(raw,{config:wrong}).snapshot.records.length,0)
})
test('malformed generated file is rejected instead of overwriting past records',()=>{
  assert.throws(()=>assertSnapshot({version:1,records:['broken']}))
})

test('2026 PME-NA papers remain distinct despite a shared proceedings DOI', () => {
  const expected = new Map([
    ['egbedeyi-kosko-2026-multiplication-algorithms-errors', 'pp. 609–613'],
    ['kosko-egbedeyi-wang-gill-2026-decimal-multiplication', 'pp. 586–594'],
    ['zolfaghari-et-al-egbedeyi-2026-kindergarten-robotics', 'pp. 1797–1801'],
  ])
  const records = curatedPublications.filter(p => p.year === 2026 && p.doi === '10.51272/pmena.48.2026')
  assert.equal(records.length, 3)
  assert.equal(new Set(records.map(p => normalizeTitle(p.title))).size, 3)
  for (const p of records) {
    assert.equal(p.type, 'Conference Proceedings')
    assert.equal(p.volumeIssuePages, expected.get(p.id))
    assert.equal(p.doiScope, 'proceedings-volume')
    assert.equal(p.publisher, 'Brigham Young University')
    assert.equal(p.authors.filter(a => a.self).length, 1)
    assert.ok(p.themes.every(t => ['Multiplicative Reasoning', 'Spatial Reasoning', 'Technology & Noticing', 'Early Childhood Education'].includes(t)))
  }
  assert.ok(records.every(p => publications.some(item => item.id === p.id)))
  const currentYearFeatured = getFeaturedByType('Conference Proceedings')
  assert.ok(currentYearFeatured.every(p => p.year >= 2026))
  assert.equal(mergePublications(curatedPublications, records).length, curatedPublications.length)
})
