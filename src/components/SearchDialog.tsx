import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchDocs, type SearchHit } from '../lib/search'

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Wrap every query-token occurrence in the snippet with <mark>. */
function highlight(text: string, tokens: string[]): ReactNode[] {
  if (tokens.length === 0) return [text]
  const re = new RegExp(`(${tokens.map(escapeRegExp).join('|')})`, 'ig')
  const parts = text.split(re)
  return parts.map((part, i) =>
    tokens.some((t) => part.toLowerCase() === t.toLowerCase()) ? <mark key={i}>{part}</mark> : part,
  )
}

export default function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const hits = useMemo(() => searchDocs(query), [query])
  const tokens = useMemo(
    () => query.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [query],
  )

  useEffect(() => {
    if (open) {
      setActiveIdx(0)
      const t = setTimeout(() => inputRef.current?.focus(), 0)
      return () => clearTimeout(t)
    }
  }, [open])

  useEffect(() => {
    setActiveIdx(0)
  }, [query])

  useEffect(() => {
    listRef.current?.querySelector('.search-hit.active')?.scrollIntoView({ block: 'nearest' })
  }, [activeIdx])

  if (!open) return null

  const go = (hit: SearchHit) => {
    onClose()
    navigate(hit.headingId ? `${hit.path}?h=${hit.headingId}` : hit.path)
  }

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIdx((i) => Math.min(i + 1, Math.max(hits.length - 1, 0)))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIdx((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter' && hits[activeIdx]) {
      e.preventDefault()
      go(hits[activeIdx])
    }
  }

  return (
    <div
      className="search-overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="search-dialog" role="dialog" aria-modal="true" aria-label="Search documentation" data-testid="search-dialog">
        <div className="search-input-row">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKey}
            placeholder="Search the documentation…"
            aria-label="Search the documentation"
            data-testid="search-input"
          />
          <button className="search-esc" onClick={onClose} aria-label="Close search">
            Esc
          </button>
        </div>
        <div className="search-results" ref={listRef} data-testid="search-results">
          {query.trim() === '' ? (
            <div className="search-empty">Type to search across all documentation pages.</div>
          ) : hits.length === 0 ? (
            <div className="search-empty" data-testid="search-no-results">
              No results for “{query}”.
            </div>
          ) : (
            hits.map((hit, i) => (
              <button
                key={`${hit.path}#${hit.headingId ?? 'top'}-${i}`}
                className={`search-hit${i === activeIdx ? ' active' : ''}`}
                onMouseEnter={() => setActiveIdx(i)}
                onClick={() => go(hit)}
                data-testid="search-hit"
              >
                <div className="search-hit-page">
                  <span className="search-hit-section">{hit.sectionLabel}</span>
                  <span className="search-hit-title">{hit.page.title}</span>
                </div>
                {hit.headingText && <div className="search-hit-heading">{hit.headingText}</div>}
                <div className="search-hit-snippet">{highlight(hit.before + hit.match + hit.after, tokens)}</div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
