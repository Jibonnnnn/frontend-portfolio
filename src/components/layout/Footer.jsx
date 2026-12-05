import { Link } from 'react-router-dom'
import Brand from './Brand'
import { site } from '../../config/site'

const year = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <Brand />
          <p className="footer-note">
            © {year} {site.name}. Built with React, ASP.NET Core and SQL Server.
          </p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <Link to="/projects">Projects</Link>
          <Link to="/contact">Contact</Link>
          {site.github && (
            <a href={site.github} target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
          )}
        </nav>
      </div>
    </footer>
  )
}
