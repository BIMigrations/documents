// src/lib/md.ts — tiny zero-dependency markdown parser for the docs content.
// Supports: ##/###/#### headings, paragraphs, bullet/ordered lists, callouts
// (blockquotes with a **Note:**/**Tip:**/**Important:**/**Warning:** lead),
// fenced code blocks, pipe tables, horizontal rules, and inline **bold**,
// *emphasis*, `code` and [links](targets). Heading ids are slugified and
// unique per page so "On this page" navigation and search deep links work.

export type CalloutVariant = 'note' | 'tip' | 'important' | 'warning'

export type Block =
  | { type: 'h2' | 'h3' | 'h4'; id: string; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'callout'; variant: CalloutVariant; title: string; text: string[] }
  | { type: 'code'; lang: string; text: string }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'hr' }

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const FENCE_OPEN = /^```(\w*)\s*$/
const FENCE_CLOSE = /^```\s*$/
const HEADING = /^(#{2,4})\s+(.+?)\s*#*$/
const HR = /^-{3,}\s*$/
const UL_ITEM = /^\s*[-*]\s+/
const OL_ITEM = /^\s*\d+[.)]\s+/
const TABLE_ROW = /^\|.*\|\s*$/
const BLOCK_START = /^(#{2,4}\s|```|>|\s*[-*]\s|\s*\d+[.)]\s|\||-{3,}\s*$)/

export function parseMarkdown(src: string): Block[] {
  const lines = src.replace(/\r\n/g, '\n').split('\n')
  const blocks: Block[] = []
  const seen = new Map<string, number>()
  const uniqueId = (base: string): string => {
    const n = seen.get(base) ?? 0
    seen.set(base, n + 1)
    return n === 0 ? base : `${base}-${n + 1}`
  }
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
      continue
    }

    const fence = line.match(FENCE_OPEN)
    if (fence) {
      const lang = fence[1] || 'text'
      const buf: string[] = []
      i++
      while (i < lines.length && !FENCE_CLOSE.test(lines[i])) {
        buf.push(lines[i])
        i++
      }
      i++ // consume the closing fence
      blocks.push({ type: 'code', lang, text: buf.join('\n') })
      continue
    }

    const heading = line.match(HEADING)
    if (heading) {
      const level = heading[1].length as 2 | 3 | 4
      const text = heading[2].trim()
      const type = level === 2 ? 'h2' : level === 3 ? 'h3' : 'h4'
      blocks.push({ type, id: uniqueId(slugify(text)), text })
      i++
      continue
    }

    if (HR.test(line)) {
      blocks.push({ type: 'hr' })
      i++
      continue
    }

    if (line.startsWith('>')) {
      const buf: string[] = []
      while (i < lines.length && lines[i].startsWith('>')) {
        buf.push(lines[i].replace(/^>\s?/, ''))
        i++
      }
      const first = buf[0] ?? ''
      const known = first.match(/^\*\*(Note|Tip|Important|Warning)\s*:\*\*\s*(.*)$/)
      const generic = first.match(/^\*\*([^*]+):\*\*\s*(.*)$/)
      let variant: CalloutVariant = 'note'
      let title = ''
      let rest = buf
      if (known) {
        variant = known[1].toLowerCase() as CalloutVariant
        title = known[1]
        rest = [known[2], ...buf.slice(1)]
      } else if (generic) {
        title = generic[1]
        rest = [generic[2], ...buf.slice(1)]
      }
      // A callout is one logical paragraph: merge the hard-wrapped source
      // lines instead of rendering each as its own <p>.
      const merged = rest.map((l) => l.trim()).filter(Boolean).join(' ')
      const text = merged ? [merged] : []
      if (text.length > 0) blocks.push({ type: 'callout', variant, title, text })
      continue
    }

    if (TABLE_ROW.test(line)) {
      let head: string[] | null = null
      const rows: string[][] = []
      while (i < lines.length && TABLE_ROW.test(lines[i])) {
        const cells = lines[i]
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim())
        if (!cells.every((c) => /^:?-{3,}:?$/.test(c))) {
          if (head === null) head = cells
          else rows.push(cells)
        }
        i++
      }
      if (head) blocks.push({ type: 'table', head, rows })
      continue
    }

    if (UL_ITEM.test(line)) {
      const items: string[] = []
      while (i < lines.length && UL_ITEM.test(lines[i])) {
        items.push(lines[i].replace(UL_ITEM, '').trim())
        i++
      }
      blocks.push({ type: 'ul', items })
      continue
    }

    if (OL_ITEM.test(line)) {
      const items: string[] = []
      while (i < lines.length && OL_ITEM.test(lines[i])) {
        items.push(lines[i].replace(OL_ITEM, '').trim())
        i++
      }
      blocks.push({ type: 'ol', items })
      continue
    }

    const buf = [line.trim()]
    i++
    while (i < lines.length && lines[i].trim() && !BLOCK_START.test(lines[i])) {
      buf.push(lines[i].trim())
      i++
    }
    blocks.push({ type: 'p', text: buf.join(' ') })
  }
  return blocks
}
