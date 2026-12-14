import type { MouseEvent, ReactNode } from 'react'
import type { Block } from '../lib/md'

/** Render inline markdown (**bold**, *em*, `code`, [links](targets) to nodes. */
export function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = []
  const re = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g
  let last = 0
  let key = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index))
    const tok = m[0]
    if (tok.startsWith('**')) {
      nodes.push(<strong key={key++}>{tok.slice(2, -2)}</strong>)
    } else if (tok.startsWith('`')) {
      nodes.push(<code key={key++}>{tok.slice(1, -1)}</code>)
    } else if (tok.startsWith('[')) {
      const lm = tok.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
      if (lm) {
        const label = lm[1]
        const target = lm[2]
        const external = /^https?:\/\//i.test(target)
        nodes.push(
          external ? (
            <a key={key++} href={target} target="_blank" rel="noreferrer">
              {label}
            </a>
          ) : (
            <a key={key++} href={target}>
              {label}
            </a>
          ),
        )
      } else {
        nodes.push(tok)
      }
    } else {
      nodes.push(<em key={key++}>{tok.slice(1, -1)}</em>)
    }
    last = m.index + tok.length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}

const CALLOUT_DEFAULT: Record<string, string> = {
  note: 'Note',
  tip: 'Tip',
  important: 'Important',
  warning: 'Warning',
}

function CalloutIcon({ variant }: { variant: string }) {
  if (variant === 'warning' || variant === 'important') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v5M12 16.5v.01" />
      </svg>
    )
  }
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8v.01" />
    </svg>
  )
}

export default function MarkdownView({ blocks }: { blocks: Block[] }) {
  const jump = (id: string) => (e: MouseEvent) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return (
    <div className="md">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'h2':
            return (
              <h2 key={i} id={b.id}>
                <a className="anchor" href={`#${b.id}`} onClick={jump(b.id)} aria-label={`Link to “${b.text}”`}>
                  #
                </a>
                {b.text}
              </h2>
            )
          case 'h3':
            return (
              <h3 key={i} id={b.id}>
                <a className="anchor" href={`#${b.id}`} onClick={jump(b.id)} aria-label={`Link to “${b.text}”`}>
                  #
                </a>
                {b.text}
              </h3>
            )
          case 'h4':
            return (
              <h4 key={i} id={b.id}>
                {b.text}
              </h4>
            )
          case 'p':
            return <p key={i}>{renderInline(b.text)}</p>
          case 'ul':
            return (
              <ul key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{renderInline(it)}</li>
                ))}
              </ul>
            )
          case 'ol':
            return (
              <ol key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{renderInline(it)}</li>
                ))}
              </ol>
            )
          case 'callout':
            return (
              <aside key={i} className={`callout callout-${b.variant}`} role="note">
                <div className="callout-head">
                  <span className="callout-icon" aria-hidden="true">
                    <CalloutIcon variant={b.variant} />
                  </span>
                  <strong>{b.title || CALLOUT_DEFAULT[b.variant]}</strong>
                </div>
                {b.text.map((t, j) => (
                  <p key={j}>{renderInline(t)}</p>
                ))}
              </aside>
            )
          case 'code':
            return (
              <pre key={i} className="md-code" data-lang={b.lang}>
                <code>{b.text}</code>
              </pre>
            )
          case 'table':
            return (
              <div key={i} className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {b.head.map((c, j) => (
                        <th key={j}>{renderInline(c)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j}>
                        {r.map((c, k) => (
                          <td key={k}>{renderInline(c)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          case 'hr':
            return <hr key={i} />
          default:
            return null
        }
      })}
    </div>
  )
}
