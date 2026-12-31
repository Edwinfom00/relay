const SEARCH_TERMS_MAX = 8

export function searchTerms(query: string) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  return [...new Set(terms)].slice(0, SEARCH_TERMS_MAX)
}
