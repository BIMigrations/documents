import { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import TopNav from './components/TopNav'
import Sidebar from './components/Sidebar'
import SearchDialog from './components/SearchDialog'
import Home from './pages/Home'
import DocPage from './pages/DocPage'
import NotFound from './pages/NotFound'

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const location = useLocation()

  // Close the mobile drawer whenever the route changes.
  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  // Global shortcuts: "/" or Ctrl/Cmd+K opens search (unless already typing).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      if (typing) return
      if (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="app">
      <TopNav menuOpen={menuOpen} onToggleMenu={() => setMenuOpen((v) => !v)} onOpenSearch={() => setSearchOpen(true)} />
      <div className="shell">
        <Sidebar menuOpen={menuOpen} onNavigate={() => setMenuOpen(false)} />
        {menuOpen && (
          <div className="drawer-backdrop" onClick={() => setMenuOpen(false)} aria-hidden="true" />
        )}
        <main className="main" id="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/get-started/:slug" element={<DocPage section="get-started" />} />
            <Route path="/core-concepts/:slug" element={<DocPage section="core-concepts" />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
      <footer className="site-footer">
        <div className="site-footer-inner">
          <span>© 2026 BI Migrations LLC</span>
          <span className="site-footer-sep" aria-hidden="true">
            ·
          </span>
          <a href="https://bimigrations.com" target="_blank" rel="noreferrer">
            bimigrations.com
          </a>
        </div>
      </footer>
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}
