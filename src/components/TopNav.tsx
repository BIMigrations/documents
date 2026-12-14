import { Link, useLocation } from 'react-router-dom'
import { ThemeToggle } from './ThemeToggle'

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
          {/* The dashboard's brand mark — same three-polygon cube as the vendor
              Logo component (bimdash AppShell renders <Logo variant="mark" />),
              with the same token-driven fills so it adapts to dark mode exactly
              like the product's does. */}
          <svg className="brand-mark" width="24" height="24" viewBox="0 0 72 72" aria-hidden="true" focusable="false">
            <polygon points="36,6 64,21 36,36 8,21" fill="var(--ink)" />
            <polygon points="8,21 36,36 36,66 8,51" fill="var(--provenance-source)" />
            <polygon points="36,36 64,21 64,51 36,66" fill="var(--provenance-target)" />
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
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
