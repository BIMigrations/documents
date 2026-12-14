import { Link, useLocation } from 'react-router-dom'
import { pagesFor, SECTIONS } from '../lib/content'

export default function Sidebar({
  menuOpen,
  onNavigate,
}: {
  menuOpen: boolean
  onNavigate: () => void
}) {
  const { pathname } = useLocation()
  return (
    <aside className={`sidebar${menuOpen ? ' open' : ''}`} aria-label="Documentation navigation">
      <nav className="sidebar-nav">
        <div className="sidebar-toplinks">
          <Link to="/get-started/welcome" className="nav-link" onClick={onNavigate}>
            Documentation
          </Link>
        </div>
        {SECTIONS.map((s) => (
          <div className="nav-group" key={s.id}>
            <div className="nav-group-title">{s.label}</div>
            <ul>
              {pagesFor(s.id).map((p) => {
                const to = `/${p.section}/${p.slug}`
                const active = pathname === to
                return (
                  <li key={p.slug}>
                    <Link
                      to={to}
                      className={`nav-link${active ? ' active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                      onClick={onNavigate}
                    >
                      {p.nav}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  )
}
