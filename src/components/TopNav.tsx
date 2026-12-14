import { Link, useLocation } from 'react-router-dom'

function isDocsPath(pathname: string): boolean {
  return pathname === '/' || pathname.startsWith('/get-started') || pathname.startsWith('/core-concepts')
}

export default function TopNav({
  menuOpen,
  onToggleMenu,
  onOpenSearch,
}: {
  menuOpen: boolean
  onToggleMenu: () => void
  onOpenSearch: () => void
}) {
  const { pathname } = useLocation()
  return (
    <header className="topnav">
      <div className="topnav-inner">
        <button
          className="icon-btn nav-burger"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={onToggleMenu}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>

        <Link to="/" className="brand">
          <svg className="brand-mark" width="26" height="26" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
            <rect width="32" height="32" rx="7" fill="var(--accent)" />
            <path d="M9 22v-8M16 22V9M23 22v-5" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
          </svg>
          <span className="brand-name">BI Migrations</span>
          <span className="brand-badge">Docs</span>
        </Link>

        <nav className="topnav-links" aria-label="Primary">
          <Link to="/get-started/welcome" className={`topnav-link${isDocsPath(pathname) ? ' active' : ''}`}>
            Documentation
          </Link>
        </nav>

        <div className="topnav-actions">
          <button className="search-btn" onClick={onOpenSearch} aria-label="Search documentation" data-testid="search-open">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span className="search-btn-label">Search</span>
            <kbd>/</kbd>
          </button>
        </div>
      </div>
    </header>
  )
}
