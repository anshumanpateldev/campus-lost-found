
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

function PublicHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="navbar">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <img src="/campusfind-logo.png" alt="CampusFind Logo" />
          <span>CampusFind</span>
        </Link>

        <button
          type="button"
          className="mobile-menu-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <div className={`nav-menu ${menuOpen ? "nav-menu-open" : ""}`}>
          <nav className="nav-links">
            <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
            <NavLink to="/items" onClick={closeMenu}>Browse</NavLink>
            <NavLink to="/about" onClick={closeMenu}>About</NavLink>
          </nav>

          <div className="nav-actions">
            <Link to="/login" className="login-link" onClick={closeMenu}>
              Login
            </Link>
            <Link to="/register" className="register-btn" onClick={closeMenu}>
              Get Started
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

export default PublicHeader;
