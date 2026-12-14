import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { getPage, neighbours, sectionLabel, type SectionId } from '../lib/content'
import MarkdownView from '../components/MarkdownView'
import OnThisPage from '../components/OnThisPage'
import NotFound from './NotFound'

export default function DocPage({ section }: { section: SectionId }) {
  const { slug } = useParams()
  const page = getPage(section, slug)
  const location = useLocation()

  useEffect(() => {
    if (!page) return
    const h = new URLSearchParams(location.search).get('h')
    if (h) {
      const t = setTimeout(() => document.getElementById(h)?.scrollIntoView({ block: 'start' }), 0)
      return () => clearTimeout(t)
    }
    window.scrollTo(0, 0)
  }, [page, location.search])

  if (!page) return <NotFound />

  const { prev, next } = neighbours(page)
  return (
    <div className="doc">
      <article className="doc-article">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Documentation</Link>
          <span aria-hidden="true">/</span>
          <span>{sectionLabel(section)}</span>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{page.nav}</span>
        </nav>
        <h1 className="doc-title">{page.title}</h1>
        {page.description && <p className="doc-lede">{page.description}</p>}
        <MarkdownView blocks={page.blocks} />
        <div className="pager">
          {prev ? (
            <Link className="pager-card prev" to={`/${prev.section}/${prev.slug}`}>
              <span className="pager-dir">Previous</span>
              <strong>{prev.nav}</strong>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link className="pager-card next" to={`/${next.section}/${next.slug}`}>
              <span className="pager-dir">Next</span>
              <strong>{next.nav}</strong>
            </Link>
          ) : (
            <span />
          )}
        </div>
      </article>
      <OnThisPage headings={page.headings} />
    </div>
  )
}
