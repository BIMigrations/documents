// src/lib/search.ts — client-side search across every documentation page.
// The index is built once from the parsed page blocks; each block is one
// entry tagged with the page and the heading it sits under, so results can
// deep-link straight to the matching section of a page.

import { PAGES, blockText, pagePath, SECTIONS, type DocPage } from './content'

export interface SearchHit {
  page: DocPage
  sectionLabel: string
  path: string
  headingId?: string
  headingText?: string
  before: string
  match: string
  after: string
  score: number
}

interface Entry {
  page: DocPage
  headingId?: string
  headingText?: string
  text: string
}

const INDEX: Entry[] = PAGES.flatMap((page) => {
  let heading: { id?: string; text?: string } = {}
  return page.blocks.flatMap((b) => {
    if (b.type === 'h2' || b.type === 'h3') heading = { id: b.id, text: b.text }
    const text = blockText(b)
    if (!text) return []
    return [{ page, headingId: heading.id, headingText: heading.text, text }]
  })
})

export function searchDocs(query: string, limit = 12): SearchHit[] {
  const trimmed = query.trim()
  if (!trimmed) return []
  const tokens = trimmed.toLowerCase().split(/\s+/).filter(Boolean)
  const hits: SearchHit[] = []
  for (const entry of INDEX) {
    const lower = entry.text.toLowerCase()
    let matched = 0
    for (const t of tokens) if (lower.includes(t)) matched++
    if (matched === 0) continue
    let score = matched * 10
    if (matched === tokens.length) score += 30
    if (lower.includes(trimmed.toLowerCase())) score += 60
    const titleLower = entry.page.title.toLowerCase()
    if (tokens.every((t) => titleLower.includes(t))) score += 25
    const firstToken = tokens.find((t) => lower.includes(t)) ?? tokens[0]
    const idx = lower.indexOf(firstToken)
    const start = Math.max(0, idx - 45)
    const end = Math.min(entry.text.length, idx + 90)
    hits.push({
      page: entry.page,
      sectionLabel: SECTIONS.find((s) => s.id === entry.page.section)?.label ?? '',
      path: pagePath(entry.page),
      headingId: entry.headingId,
      headingText: entry.headingText,
      before: (start > 0 ? '…' : '') + entry.text.slice(start, idx).trimStart(),
      match: entry.text.slice(idx, end),
      after: entry.text.slice(end, end + 45) + (end + 45 < entry.text.length ? '…' : ''),
      score,
    })
  }
  hits.sort((a, b) => b.score - a.score)
  return hits.slice(0, limit)
}
