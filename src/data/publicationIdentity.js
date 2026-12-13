// Shared by the static publication index and the synchronization pipeline.
export function normalizeTitle(value = '') {
  return String(value).normalize('NFKD').toLowerCase()
    .replace(/\p{M}/gu, '').replace(/&/g, 'and')
    .replace(/[^\p{L}\p{N}]/gu, '')
}

export function normalizeDoi(value = '') {
  const doi = String(value || '').trim()
    .replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '')
    .toLowerCase()
  return /^10\.\d{4,9}\/[^\s<>"?#]+$/u.test(doi) ? doi : ''
}

export function mergePublications(curated, automatic) {
  // Curated records take precedence. A proceedings volume DOI can be shared.
  // Preserve each curated record, including different papers sharing a DOI.
  const result = [...curated]
  for (const item of automatic) {
    if (!result.some(existing =>
      existing.id === item.id ||
      normalizeTitle(existing.title) === normalizeTitle(item.title) ||
      (normalizeDoi(item.doi) && normalizeDoi(existing.doi) === normalizeDoi(item.doi)))) {
      result.push(item)
    }
  }
  return result
}
