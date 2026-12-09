// Product search: text folding, ranking and typo-tolerant matching. Pure functions only, no data imports.
export const byName = new Intl.Collator('en-IN', { sensitivity: 'base' })
export const compareProducts = (a, b) => byName.compare(a.name, b.name) || byName.compare(a.slug, b.slug)

// ---------------------------------------------------------------------------
// Search
// Text is folded (lower-case, accents and apostrophes removed) so "siyarams"
// finds "Siyaram’s" and "Cafe" finds "Café".
// ---------------------------------------------------------------------------
const fold = (value) => String(value ?? '').normalize('NFD')
  .replace(/[\u0300-\u036f'’\u200c\u200d]/g, '').normalize('NFC').toLowerCase()
// Keep the vowel signs and other combining marks that form words in Hindi.
export const tokenize = (value) => fold(value).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean)

export function buildSearchIndex(product, category, translated = product, translatedCategory = category) {
  const names = [...new Set([product.name, translated.name, ...(translated.searchAliases ?? [])].map(fold))]
  const nameWords = [...new Set(names.flatMap(tokenize))]
  const tagWords = [...new Set(tokenize([
    category.name, translatedCategory.name, ...(translatedCategory.searchAliases ?? []),
    product.brand, product.code, product.sku,
    ...[product, translated].flatMap(({ material, weave, weight, colourDescription, colours }) => [
      material, weave, weight, colourDescription, ...colours.map(({ name }) => name),
    ]),
  ].filter(Boolean).join(' ')))]
  const body = [...new Set([product.description, translated.description])].map(fold).join(' ')
  const bodyWords = tokenize(body)
  return {
    names,
    nameWords,
    tagWords,
    bodyWords,
    body,
    vocabulary: Array.from(new Set([...nameWords, ...tagWords, ...bodyWords])),
  }
}

// Optimal-string-alignment distance (counts a swapped pair of letters as one edit),
// abandoned early once it is certain to exceed `max`.
function withinEdits(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return false
  let previous2 = []
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i]
    let best = i
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let value = Math.min(previous[j] + 1, row[j - 1] + 1, previous[j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) value = Math.min(value, previous2[j - 2] + 1)
      row[j] = value
      if (value < best) best = value
    }
    if (best > max) return false
    previous2 = previous
    previous = row
  }
  return previous[b.length] <= max
}

// How well one search term matches one product. Higher is better, 0 is no match.
function scoreTerm(term, index) {
  if (index.names.some((name) => name.startsWith(term))) return 100
  if (index.nameWords.some((word) => word.startsWith(term))) return 80
  if (index.tagWords.some((word) => word.startsWith(term))) return 65
  if (term.length > 1 && index.names.some((name) => name.includes(term))) return 50
  const bodyHits = index.bodyWords.filter((word) => word.startsWith(term)).length
  if (bodyHits) return 20 + Math.min(bodyHits, 5)
  if (term.length > 2 && index.body.includes(term)) return 10
  return 0
}

// Forgiving match for typos ("shrit", "oxfrod"), only used when nothing matches exactly.
function scoreTermFuzzy(term, index) {
  if (term.length < 4) return 0
  const max = term.length >= 8 ? 2 : 1
  return index.vocabulary.some((word) => withinEdits(term, word, max) || (word.length > term.length && withinEdits(term, word.slice(0, term.length), max))) ? 30 : 0
}

function rank(items, terms, phrase, fuzzy) {
  const ranked = []
  for (const product of items) {
    let score = 0
    for (const term of terms) {
      const termScore = scoreTerm(term, product.searchIndex) || (fuzzy ? scoreTermFuzzy(term, product.searchIndex) : 0)
      if (!termScore) { score = 0; break }
      score += termScore
    }
    if (!score) continue
    if (product.searchIndex.names.some((name) => name.startsWith(phrase))) score += 40
    ranked.push({ product, score })
  }
  return ranked.sort((a, b) => b.score - a.score
    || Number(b.product.featured) - Number(a.product.featured)
    || Number(b.product.available) - Number(a.product.available)
    || compareProducts(a.product, b.product)).map(({ product }) => product)
}

// Every product matching the query, best match first. Without a query the items come back unchanged.
export function searchProducts(items, query) {
  const terms = tokenize(query)
  if (!terms.length) return { matches: items, fuzzy: false }
  const phrase = terms.join(' ')
  const exact = rank(items, terms, phrase, false)
  if (exact.length) return { matches: exact, fuzzy: false }
  const close = rank(items, terms, phrase, true)
  return { matches: close, fuzzy: close.length > 0 }
}
