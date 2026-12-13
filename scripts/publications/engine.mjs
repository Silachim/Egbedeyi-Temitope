import { createHash } from 'node:crypto'
import { normalizeDoi, normalizeTitle, mergePublications } from '../../src/data/publicationIdentity.js'

const TYPES = {
  'journal-article': 'Journal Articles',
  'proceedings-article': 'Conference Proceedings',
}

export const cleanText = value => String(value ?? '')
  .replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/\s+/g, ' ').trim()

const orcidId = value => String(value || '').replace(/^https?:\/\/orcid\.org\//i, '').toUpperCase()
const ownName = (person, config) =>
  normalizeTitle(person?.family) === normalizeTitle(config.familyName) &&
  normalizeTitle(person?.given).startsWith(config.givenInitial.toLowerCase())
const hasOwnOrcid = (person, config) => orcidId(person?.ORCID) === config.orcid
const journal = record => cleanText(record?.['container-title']?.[0])
const crTitle = record => cleanText(record?.title?.[0])
const compactKey = (doi, title) => normalizeDoi(doi) + '|' + normalizeTitle(title)

export function crossrefEvidence(raw, config) {
  const authors = Array.isArray(raw.author) ? raw.author : []
  const matches = authors.filter(a => ownName(a, config))
  if (!matches.length && !authors.some(a => hasOwnOrcid(a, config))) return null
  return {
    source: 'Crossref', doi: normalizeDoi(raw.DOI), title: crTitle(raw),
    identity: matches.length === 1 && hasOwnOrcid(matches[0], config),
    raw,
  }
}

export function orcidEvidence(response) {
  const results = []
  for (const group of response.group || []) {
    for (const work of group['work-summary'] || []) {
      const title = cleanText(work.title?.title?.value)
      if (!title) continue
      const dois = (work['external-ids']?.['external-id'] || [])
        .filter(id => String(id['external-id-type']).toLowerCase() === 'doi' &&
          id['external-id-relationship'] === 'self')
        .map(id => normalizeDoi(id['external-id-value'])).filter(Boolean)
      for (const doi of new Set(dois.length ? dois : [''])) {
        results.push({ source: 'ORCID', doi, title, identity: true, type: work.type })
      }
    }
  }
  return results
}

export function openAlexEvidence(response, config) {
  return (response.results || []).map(work => ({
    source: 'OpenAlex', doi: normalizeDoi(work.doi),
    title: cleanText(work.title || work.display_name),
    identity: (work.authorships || []).some(a =>
      [a.author?.orcid, a.raw_orcid].some(id => orcidId(id) === config.orcid)),
    type: work.type, retracted: work.is_retracted === true,
  })).filter(item => item.title)
}

function initials(given) {
  // Preserve hyphenated initials and handle names already supplied as initials.
  return cleanText(given).split(/\s+/).filter(Boolean).map(word =>
    word.split('-').map(part => {
      const letter = part.match(/\p{L}/u)?.[0]
      return letter ? letter.toUpperCase() + '.' : ''
    }).filter(Boolean).join('-')
  ).join(' ')
}

function publishedYear(record, today) {
  // Prefer the year of the final issue, then the online/issued date.
  // A future date or a missing published date is not evidence of publication.
  for (const field of ['published-print', 'published-online', 'published', 'issued']) {
    const parts = record[field]?.['date-parts']?.[0]
    if (!Array.isArray(parts) || !Number.isInteger(parts[0]) || parts[0] < 1900) continue
    const [y, m = 1, d = 1] = parts
    const date = new Date(Date.UTC(y, m - 1, d))
    if (date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 &&
        date.getUTCDate() === d && date <= today) return y
  }
  return null
}

function suspectedUpdate(record) {
  return /^(?:correction|corrigendum|erratum|retraction|withdrawal|expression of concern|editorial)\b/i.test(crTitle(record)) ||
    (record['update-to'] || []).length > 0 ||
    (record['updated-by'] || []).some(u => /retract|withdraw|concern/i.test(u.type || u.label || '')) ||
    Object.keys(record.relation || {}).some(key => /is-preprint-of|is-version-of|is-identical-to|is-retracted-by/i.test(key))
}

function themeTags(title) {
  const checks = [
    ['Multiplicative Reasoning', /multiplicative|multiplication|multi[- ]?digit|partial products/i],
    ['Spatial Reasoning', /spatial|spatial structuring/i],
    ['Fractions', /fraction/i],
    ['Teacher Education', /preservice|pre-service|teacher education|teacher preparation/i],
    ['Place-Based & Indigenous Education', /place[- ]based|indigenous/i],
    ['Inclusive Education', /inclusive education|inclusive lower/i],
    ['Technology & Noticing', /eye[- ]tracking|teacher noticing|embodied noticing|robotic/i],
    ['Early Childhood Education', /early childhood|preschool|kindergarten/i],
    ['Child Development & Rights', /child development|child[’']?s rights|child labour/i],
  ]
  return checks.filter(([, pattern]) => pattern.test(title)).map(([theme]) => theme)
}

function nearTitle(a, b) {
  // High similarity only flags possible duplicates for review; it never merges.
  const x = normalizeTitle(a), y = normalizeTitle(b)
  if (Math.min(x.length, y.length) < 25 ||
      Math.abs(x.length-y.length) > Math.max(x.length,y.length) * 0.1) return false
  let prev = Array.from({length:y.length+1}, (_,i)=>i)
  for (let i=1;i<=x.length;i++) {
    const row = [i]
    for(let j=1;j<=y.length;j++) row[j] = Math.min(row[j-1]+1, prev[j]+1, prev[j-1]+(x[i-1]!==y[j-1]))
    prev = row
  }
  return prev[y.length] / Math.max(x.length,y.length) <= 0.08
}

function toRecord(record, owner, today, evidence) {
  const doi = normalizeDoi(record.DOI)
  const title = crTitle(record)
  const type = TYPES[record.type]
  const year = publishedYear(record, today)
  const venue = journal(record)
  if (!doi || !title || !type || !year || !venue || normalizeTitle(venue) === normalizeTitle(title)) return null
  const authors = record.author.map((a, i) => ({
    name: a.family ? [cleanText(a.family), initials(a.given)].filter(Boolean).join(', ') : cleanText(a.name),
    ...(i === owner ? { self: true } : {}),
  }))
  if (authors.some(a => !a.name)) return null
  const volume = cleanText(record.volume), issue = cleanText(record.issue)
  const pages = cleanText(record.page || record['article-number']).replace(/(?<=\d)-(?=\d)/g, '–')
  const detail = [volume ? volume + (issue ? '('+issue+')' : '') : issue ? 'Issue '+issue : '',
    pages ? (type === 'Conference Proceedings' ? 'pp. ' : '') + pages : ''].filter(Boolean).join(', ')
  return {
    id: 'indexed-' + createHash('sha256').update(doi).digest('hex').slice(0,24),
    title, year, type, subtype: type === 'Journal Articles' ? 'Journal Article' : 'Conference Paper',
    themes: themeTags(title), authors, venue, volumeIssuePages: detail,
    ...(type === 'Conference Proceedings' && record.publisher ? { publisher: cleanText(record.publisher) } : {}),
    doi, articleUrl: 'https://doi.org/' + doi, abstract: '',
    sources: [...new Set(evidence.map(e=>e.source))].sort(),
  }
}

export function assertSnapshot(snapshot) {
  if (snapshot?.version !== 1 || !Array.isArray(snapshot.records) ||
      !(snapshot.updatedAt === null || /^\d{4}-\d{2}-\d{2}$/.test(snapshot.updatedAt))) {
    throw new Error('Invalid publication snapshot envelope.')
  }
  const ids = new Set(), dois = new Set(), titles = new Set()
  for (const item of snapshot.records) {
    const doi = normalizeDoi(item.doi), title = normalizeTitle(item.title)
    if (!item.id?.startsWith('indexed-') || !doi || !title || ids.has(item.id) ||
        dois.has(doi) || titles.has(title) || !Object.values(TYPES).includes(item.type) ||
        !Number.isInteger(item.year) || !item.venue || !Array.isArray(item.themes) ||
        !Array.isArray(item.authors) || item.authors.filter(a=>a.self).length!==1 ||
        item.authors.some(a=>!a.name) || item.articleUrl !== 'https://doi.org/'+doi) {
      throw new Error('Invalid or duplicate generated publication: ' + (item.title || item.id))
    }
    ids.add(item.id); dois.add(doi); titles.add(title)
  }
}

export function reconcile({ curated, previous, evidence, crossrefByDoi, config, today = new Date() }) {
  assertSnapshot(previous)
  const records = structuredClone(previous.records)
  const report = { added: [], updated: [], existing: [], review: [], excluded: [], metadataNotes: [] }
  const groups = new Map()
  const approved = new Set(config.approved.map(x=>compactKey(x.doi,x.title)))
  const excluded = new Set(config.excluded.map(x=>compactKey(x.doi,x.title)))
  for (const item of evidence) {
    if (!item.title) continue
    const key = compactKey(item.doi,item.title)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(item)
  }

  for (const [key, group] of [...groups].sort(([a],[b])=>a.localeCompare(b))) {
    const { doi, title } = group[0]
    const sources = [...new Set(group.map(g=>g.source))].sort()
    const info = { title, doi: doi || null, sources }
    const review = reason => report.review.push({...info, reason})
    if (excluded.has(key)) { report.excluded.push(info); continue }
    const exact = curated.find(p=>normalizeTitle(p.title)===normalizeTitle(title))
    if (exact) {
      const publisherRecord = crossrefByDoi.get(doi)
      if (publisherRecord && normalizeTitle(crTitle(publisherRecord)) === normalizeTitle(exact.title) &&
          ((doi && doi !== normalizeDoi(exact.doi)) || publishedYear(publisherRecord,today) !== exact.year)) {
        report.metadataNotes.push({...info, existingId:exact.id,
          currentDoi:exact.doi || null, indexedYear:publishedYear(publisherRecord,today),
          reason:'Existing curated citation may have newer or missing publisher metadata; not changed.'})
      }
      report.existing.push(info); continue
    }
    const previousItem = records.find(p=>normalizeTitle(p.title)===normalizeTitle(title))
    if (previousItem && normalizeDoi(previousItem.doi)!==doi) {
      review('Same title with a different or missing DOI'); continue
    }
    if (!doi) { review('No paper-level DOI; manual citation needed'); continue }
    if ([...curated,...records].some(p=>normalizeDoi(p.doi)===doi && normalizeTitle(p.title)!==normalizeTitle(title))) {
      review('DOI already belongs to a different title (possibly a whole proceedings volume)'); continue
    }
    const record = crossrefByDoi.get(doi)
    if (!record || normalizeDoi(record.DOI)!==doi) { review('No matching Crossref record'); continue }
    if (!previousItem && evidence.some(e=>e.doi===doi && normalizeTitle(e.title)!==normalizeTitle(title))) {
      review('Sources disagree on the paper title for this DOI'); continue
    }
    if (normalizeTitle(crTitle(record))!==normalizeTitle(title)) { review('DOI title differs from the source title'); continue }
    if ([...curated,...records].some(p=>normalizeTitle(p.title)!==normalizeTitle(title) && nearTitle(p.title,title))) {
      review('Similar title already in the publication index'); continue
    }
    if (group.some(g=>g.retracted) || evidence.some(g=>g.doi===doi && g.retracted) || suspectedUpdate(record)) {
      review('Correction, version, withdrawal or retraction signal'); continue
    }
    const authors = Array.isArray(record.author) ? record.author : []
    const matching = authors.map((a,i)=>ownName(a,config)?i:-1).filter(i=>i>=0)
    if (matching.length!==1 || authors.some((a,i)=>i!==matching[0] && hasOwnOrcid(a,config))) {
      review('Cannot identify exactly one matching author in publisher metadata'); continue
    }
    const owner = authors[matching[0]]
    if (owner.ORCID && !hasOwnOrcid(owner,config)) { review('Publisher author has a different ORCID'); continue }
    const exactPublisherOrcid = hasOwnOrcid(owner,config)
    const corroborated = ['ORCID','OpenAlex'].every(source => group.some(g=>g.source===source && g.identity))
    // An explicit manual decision can resolve uncertain attribution but cannot bypass the metadata/duplicate checks.
    if (!exactPublisherOrcid && !corroborated && !approved.has(key)) {
      review('Authorship needs verification: no matching publisher ORCID or agreement between ORCID and OpenAlex'); continue
    }
    const item = toRecord(record, matching[0], today, [...group,{source:'Crossref'}])
    if (!item) { review('Missing publication date, outlet, authors, or unsupported publication type'); continue }
    if (previousItem) {
      const index = records.indexOf(previousItem)
      // Preserve existing details when a provider omits optional data on a subsequent run.
      const updated = {...previousItem,...item,
        volumeIssuePages: item.volumeIssuePages || previousItem.volumeIssuePages,
        themes: previousItem.themes.length ? previousItem.themes : item.themes,
        sources: [...new Set([...(previousItem.sources||[]),...item.sources])].sort(),
        abstract: previousItem.abstract || '',
      }
      if (JSON.stringify(updated)!==JSON.stringify(previousItem)) {
        records[index] = updated; report.updated.push(info)
      } else report.existing.push(info)
    } else { records.push(item); report.added.push(info) }
  }
  // Never remove prior generated entries on absence, outage or source disagreement.
  records.sort((a,b)=>a.id.localeCompare(b.id))
  const changed = JSON.stringify(records)!==JSON.stringify(previous.records)
  const snapshot = {version:1, updatedAt: changed ? today.toISOString().slice(0,10) : previous.updatedAt, records}
  assertSnapshot(snapshot)
  return {snapshot, report, changed, total:mergePublications(curated,records).length}
}
