// Product search: text folding, ranking and typo-tolerant matching. Pure functions only, no data imports.
export const byName = new Intl.Collator('en-IN', { sensitivity: 'base' })
export const compareProducts = (a, b) => byName.compare(a.name, b.name) || byName.compare(a.slug, b.slug)

// ---------------------------------------------------------------------------
// Search
// Treat Devanagari spellings with or without nukta as equivalent, while keeping
// vowel signs and other marks that change the word. Fold accents and apostrophes
// so "siyarams" finds "Siyaram’s" and "Cafe" finds "Café".
// ---------------------------------------------------------------------------
const fold = (value) => String(value ?? '').normalize('NFD')
  .replace(/[\u0300-\u036f\u093c'’\u200c\u200d]/g, '').normalize('NFC').toLowerCase()
export const tokenize = (value) => fold(value).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean)

const graphemes = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('hi', { granularity: 'grapheme' }) : null

// Map matches in folded text back to whole graphemes in the original label.
// On older browsers, mark whole words so Hindi conjuncts still stay together.
export function searchHighlightParts(label, query) {
  const terms = new Set(tokenize(query))
  if (!label || !terms.size) return [{ text: label, hit: false }]

  const segments = graphemes?.segment(label)
    ?? Array.from(label.matchAll(/\S+|\s+/gu), (match) => ({ segment: match[0], index: match.index }))
  let normalized = ''
  const offsets = []
  for (const { segment, index } of segments) {
    const folded = fold(segment)
    normalized += folded
    const range = { start: index, end: index + segment.length }
    for (let position = 0; position < folded.length; position += 1) offsets.push(range)
  }

  const marked = new Uint8Array(label.length)
  for (const term of terms) {
    // tokenize only returns letters, marks, and numbers, which are safe inside the pattern.
    const matches = Array.from(normalized.matchAll(new RegExp(`(^|[^\\p{L}\\p{M}\\p{N}])${term}`, 'gu')),
      (match) => match.index + match[1].length)
    if (!matches.length && term.length > 1) {
      for (const match of normalized.matchAll(new RegExp(term, 'gu'))) matches.push(match.index)
    }
    for (const position of matches) {
      marked.fill(1, offsets[position].start, offsets[position + term.length - 1].end)
    }
  }

  const parts = []
  let start = 0
  for (let end = 1; end <= label.length; end += 1) {
    if (end < label.length && marked[start] === marked[end]) continue
    parts.push({ text: label.slice(start, end), hit: Boolean(marked[start]) })
    start = end
  }
  return parts
}

export function buildSearchIndex(product, category, translated = product, translatedCategory = category) {
  const names = [...new Set([product.name, translated.name, ...(translated.searchAliases ?? [])].map(fold))]
  const nameWords = [...new Set(names.flatMap(tokenize))]
  const tagWords = [...new Set(tokenize([
    category.name, translatedCategory.name, ...(translatedCategory.searchAliases ?? []),
    product.brand, product.code, product.sku,
    ...[product, translated].flatMap(({ material, weave, weight, colourDescription, colours, shownColours }) => [
      material, weave, weight, colourDescription, ...colours.map(({ name }) => name), ...(shownColours ?? []),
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

// A shop name identifies this catalogue rather than a product. Drop a matching
// shop name so "Goyal Textiles shirts" ranks the same items as "shirts".
export function searchProducts(items, query, shopAliases = []) {
  const terms = tokenize(query)
  if (!terms.length) return { matches: items, fuzzy: false }
  const aliases = shopAliases.map(tokenize).filter((alias) => alias.length).sort((a, b) => b.length - a.length)
  for (const alias of aliases) {
    const start = terms.findIndex((_, index) => alias.every((word, offset) => terms[index + offset] === word))
    if (start === -1) continue
    terms.splice(start, alias.length)
    break
  }
  if (!terms.length) return { matches: items, fuzzy: false }
  const phrase = terms.join(' ')
  const exact = rank(items, terms, phrase, false)
  if (exact.length) return { matches: exact, fuzzy: false }
  const close = rank(items, terms, phrase, true)
  return { matches: close, fuzzy: close.length > 0 }
}
