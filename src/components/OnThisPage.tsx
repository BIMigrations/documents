import { useEffect, useState, type MouseEvent } from 'react'
import type { DocHeading } from '../lib/content'

/**
 * Right-hand "On this page" table of contents. Clicking an entry smooth-scrolls
 * to the heading; the active entry follows the scroll position.
 */
export default function OnThisPage({ headings }: { headings: DocHeading[] }) {
  const [active, setActive] = useState('')

  useEffect(() => {
    if (headings.length === 0) return
    const onScroll = () => {
      let current = ''
      for (const h of headings) {
        const el = document.getElementById(h.id)
        if (el && el.getBoundingClientRect().top <= 100) current = h.id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [headings])

  if (headings.length === 0) return null

  const jump = (id: string) => (e: MouseEvent) => {
    e.preventDefault()
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setActive(id)
    }
  }

  return (
    <nav className="on-this-page" aria-label="On this page" data-testid="on-this-page">
      <div className="otp-title">On this page</div>
      <ul>
        {headings.map((h) => (
          <li key={h.id} className={h.level === 3 ? 'lvl3' : undefined}>
            <a
              href={`#${h.id}`}
              onClick={jump(h.id)}
              className={active === h.id ? 'active' : undefined}
              aria-current={active === h.id ? 'true' : undefined}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
