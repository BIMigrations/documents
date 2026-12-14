import { useEffect } from 'react'
import { Link } from 'react-router-dom'

export default function NotFound() {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  return (
    <div className="placeholder">
      <div className="eyebrow">404</div>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist or may have moved.</p>
      <div className="hero-actions">
        <Link className="btn btn-primary" to="/get-started/welcome">
          Go to the documentation
        </Link>
        <Link className="btn btn-ghost" to="/">
          Documentation home
        </Link>
      </div>
    </div>
  )
}
