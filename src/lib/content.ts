// src/lib/content.ts — loads every documentation page (markdown with a small
// frontmatter header) at build time via Vite's glob import, parses it into
// renderable blocks, and exposes the page registry used by the sidebar, the
// "On this page" table of contents and the search index.

import { parseMarkdown, type Block } from './md'

export type SectionId = 'get-started' | 'core-concepts'

export interface DocHeading {
  id: string
  text: string
  level: 2 | 3
}

export interface DocPage {
  section: SectionId
  slug: string
  title: string
  /** Short label for the sidebar/breadcrumb/pager (falls back to title). */
  nav: string
  description: string
  blocks: Block[]
  headings: DocHeading[]
  text: string
}

const files = import.meta.glob('../content/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

/** Minimal frontmatter parser: `key: value` lines between --- markers. */
function parseFrontmatter(raw: string): { data: Record<string, string>; body: string } {
  const src = raw.replace(/\r\n/g, '\n')
  if (!src.startsWith('---')) return { data: {}, body: src }
  const end = src.indexOf('\n---', 3)
  if (end === -1) return { data: {}, body: src }
  const head = src.slice(3, end).trim()
  const body = src.slice(end + 4).replace(/^\n/, '')
  const data: Record<string, string> = {}
  for (const line of head.split('\n')) {
    const m = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/)
    if (m) data[m[1]] = m[2].trim()
  }
  return { data, body }
}

/** Plain-text projection of one block (used for search indexing). */
export function blockText(block: Block): string {
  switch (block.type) {
    case 'p':
    case 'h2':
    case 'h3':
    case 'h4':
      return block.text
    case 'ul':
    case 'ol':
      return block.items.join(' ')
    case 'callout':
      return block.text.join(' ')
    case 'table':
      return [...block.head, ...block.rows.flat()].join(' ')
    case 'code':
      return block.text
    default:
      return ''
  }
}

/** Canonical display order of pages inside each section. */
export const SECTION_ORDER: Record<SectionId, string[]> = {
  'get-started': [
    'welcome',
    'introduction',
    'quickstart',
    'account-and-organisation',
    'understanding-journeys',
    'team-onboarding',
    'migration-workflow',
  ],
  'core-concepts': [
    'organisations-and-team',
    'multiple-journeys',
    'source-and-destination-platforms',
    'stages-and-progress',
    'estate-scanner',
    'design-and-specifications',
    'quotations',
    'nda-and-confidentiality',
    'staff-and-customer',
  ],
}

export const SECTIONS: { id: SectionId; label: string; blurb: string }[] = [
  {
    id: 'get-started',
    label: 'Get started',
    blurb: 'Set up your account, your organisation and your first migration journey.',
  },
  {
    id: 'core-concepts',
    label: 'Core concepts',
    blurb: 'How journeys, scans, quotations and responsibilities fit together.',
  },
]

function loadPages(): DocPage[] {
  const pages: DocPage[] = []
  for (const [path, raw] of Object.entries(files)) {
    const m = path.match(/^\.\.\/content\/(get-started|core-concepts)\/([a-z0-9-]+)\.md$/)
    if (!m) continue
    const { data, body } = parseFrontmatter(raw)
    const blocks = parseMarkdown(body)
    pages.push({
      section: m[1] as SectionId,
      slug: m[2],
      title: data.title ?? m[2],
      nav: data.nav ?? data.title ?? m[2],
      description: data.description ?? '',
      blocks,
      headings: blocks
        .filter((b) => b.type === 'h2' || b.type === 'h3')
        .map((b) => ({ id: (b as { id: string }).id, text: (b as { text: string }).text, level: b.type === 'h2' ? 2 : 3 })),
      text: blocks.map((b) => blockText(b)).filter(Boolean).join(' '),
    })
  }
  return pages
}

export const PAGES: DocPage[] = loadPages()

function ordered(section: SectionId): DocPage[] {
  const order = SECTION_ORDER[section]
  const pages = PAGES.filter((p) => p.section === section)
  const sorted = order
    .map((slug) => pages.find((p) => p.slug === slug))
    .filter((p): p is DocPage => Boolean(p))
  for (const p of pages) {
    if (!order.includes(p.slug)) console.warn(`content: page not in SECTION_ORDER: ${section}/${p.slug}`)
  }
  for (const slug of order) {
    if (!pages.some((p) => p.slug === slug)) console.warn(`content: SECTION_ORDER entry missing page: ${section}/${slug}`)
  }
  return sorted
}

const ORDERED: Record<SectionId, DocPage[]> = {
  'get-started': ordered('get-started'),
  'core-concepts': ordered('core-concepts'),
}

export function pagesFor(section: SectionId): DocPage[] {
  return ORDERED[section]
}

export function getPage(section: SectionId, slug: string | undefined): DocPage | undefined {
  if (!slug) return undefined
  return PAGES.find((p) => p.section === section && p.slug === slug)
}

export function pagePath(page: DocPage): string {
  return `/${page.section}/${page.slug}`
}

export function sectionLabel(section: SectionId): string {
  return SECTIONS.find((s) => s.id === section)?.label ?? section
}

/** Previous/next page across both sections in canonical order (for the pager). */
export function neighbours(page: DocPage): { prev?: DocPage; next?: DocPage } {
  const all = [...ORDERED['get-started'], ...ORDERED['core-concepts']]
  const idx = all.findIndex((p) => p.section === page.section && p.slug === page.slug)
  return {
    prev: idx > 0 ? all[idx - 1] : undefined,
    next: idx >= 0 && idx < all.length - 1 ? all[idx + 1] : undefined,
  }
}
