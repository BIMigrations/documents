import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { pagesFor, SECTIONS } from '../lib/content'

export default function Home() {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  return (
    <div className="home">
      <section className="hero">
        <div className="eyebrow">Documentation</div>
        <h1>BI Migrations Documentation</h1>
        <p className="hero-sub">
          Everything you need to run a business-intelligence migration with BI Migrations —
          from creating your account and describing your migration, through scanning your
          estate, to reviewing your quotation and signing the agreement.
        </p>
        <div className="hero-actions">
          <Link className="btn btn-primary" to="/get-started/welcome">
            Get started
          </Link>
          <Link className="btn btn-ghost" to="/get-started/quickstart">
            Open the Quickstart
          </Link>
        </div>
      </section>

      {SECTIONS.map((s) => (
        <section className="home-section" key={s.id} aria-label={s.label}>
          <div className="home-section-head">
            <h2>{s.label}</h2>
            <p>{s.blurb}</p>
          </div>
          <ul className="home-cards">
            {pagesFor(s.id).map((p) => (
              <li key={p.slug}>
                <Link to={`/${p.section}/${p.slug}`} className="home-card">
                  <span className="home-card-title">{p.title}</span>
                  <span className="home-card-desc">{p.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
