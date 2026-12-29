
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

function StudentHeader() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    closeMenu();
    navigate("/login");
  };

  return (
    <header className="site-header student-header">
      <div className="navbar">
        <Link to="/dashboard" className="navbar-brand" onClick={closeMenu}>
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
            <NavLink to="/dashboard" onClick={closeMenu}>Dashboard</NavLink>
            <NavLink to="/items" onClick={closeMenu}>Browse</NavLink>
            <NavLink to="/report-item" onClick={closeMenu}>Report Item</NavLink>
            <NavLink to="/my-items" onClick={closeMenu}>My Items</NavLink>
            <NavLink to="/my-requests" onClick={closeMenu}>My Requests</NavLink>
            <NavLink to="/profile" onClick={closeMenu}>Profile</NavLink>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default StudentHeader;
