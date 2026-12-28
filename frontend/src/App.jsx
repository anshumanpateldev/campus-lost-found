import { useState } from "react";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import "./App.css";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ReportItem from "./pages/ReportItem";
import Items from "./pages/Items";
import ItemDetails from "./pages/ItemDetails";
import ForgotPassword from "./pages/ForgotPassword";

// ==================================================
// 1. HOMEPAGE SAMPLE ITEMS
// Temporary data for homepage preview
// ==================================================

const items = [
  {
    id: 1,
    name: "Black Backpack",
    category: "Bags",
    location: "Central Library",
    date: "26 Dec 2026",
    type: "Lost",
    icon: "🎒",
  },
  {
    id: 2,
    name: "Student ID Card",
    category: "Documents",
    location: "Computer Lab",
    date: "25 Dec 2026",
    type: "Found",
    icon: "🪪",
  },
  {
    id: 3,
    name: "Wireless Earbuds",
    category: "Electronics",
    location: "College Canteen",
    date: "24 Dec 2026",
    type: "Lost",
    icon: "🎧",
  },
];

// ==================================================
// 2. HOMEPAGE COMPONENT
// ==================================================

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  // Close mobile navigation after selecting a link
  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <div className="app">
      {/* 3. RESPONSIVE NAVIGATION BAR */}
      <nav className="navbar">
        {/* BRAND LOGO */}

        <Link to="/" className="logo" onClick={closeMenu}>
          <img
            src="/campusfind-logo.png"
            alt="CampusFind"
            className="navbar-logo-image"
          />
          <span className="navbar-brand-name">CampusFind</span>
        </Link>

        {/* MOBILE MENU BUTTON */}
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        {/* NAVIGATION LINKS */}
        <div className={`nav-menu ${menuOpen ? "nav-menu-open" : ""}`}>
          <div className="nav-links">
            <Link to="/" onClick={closeMenu}>
              Home
            </Link>

            <Link to="/items?type=Lost" onClick={closeMenu}>
              Lost Items
            </Link>

            <Link to="/items?type=Found" onClick={closeMenu}>
              Found Items
            </Link>

            <Link to="/items" onClick={closeMenu}>
              Browse All
            </Link>

            <a href="#how" onClick={closeMenu}>
              How It Works
            </a>
          </div>

          {/* NAVIGATION ACTIONS */}
          <div className="nav-actions">
            <Link to="/login" className="login-btn" onClick={closeMenu}>
              Login
            </Link>

            <Link to="/register" className="nav-register" onClick={closeMenu}>
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* 4. HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">BUIT BHOPAL • CAMPUS COMMUNITY</span>

          <h1>
            Lost Something?
            <br />
            <span>Let's Find It.</span>
          </h1>

          <p>
            A smarter way to report lost belongings and discover found items
            within your college campus.
          </p>

          <div className="hero-buttons">
            <Link to="/items" className="primary-btn">
              Browse Items →
            </Link>

            <Link to="/report-item" className="secondary-btn">
              Report an Item
            </Link>
          </div>

          <div className="hero-note">
            A simple platform connecting lost items with their owners.
          </div>
        </div>

        {/* HERO VISUAL */}
        <div className="hero-visual">
          <div className="visual-card">
            <div className="visual-icon">🎒</div>

            <h3>Lost & Found</h3>

            <p>Everything in one place.</p>

            <div className="visual-status">
              <span></span>
              Campus Community
            </div>
          </div>

          <div className="floating-icon icon-one">🔑</div>
          <div className="floating-icon icon-two">📱</div>
        </div>
      </section>

      {/* 5. CATEGORIES SECTION */}
      <section className="categories" id="items">
        <div className="section-heading">
          <div>
            <span className="small-heading">EXPLORE</span>
            <h2>Find What You're Looking For</h2>
          </div>

          <p>Browse campus item reports.</p>
        </div>

        <div className="category-grid">
          {/* LOST CATEGORY */}
          <div className="category-card lost-card">
            <div className="category-icon">🔍</div>

            <h3>Lost Something?</h3>

            <p>Check items reported missing by students.</p>

            <Link to="/items?type=Lost">Explore Lost Items →</Link>
          </div>

          {/* FOUND CATEGORY */}
          <div className="category-card found-card">
            <div className="category-icon">🤝</div>

            <h3>Found Something?</h3>

            <p>Discover belongings reported as found.</p>

            <Link to="/items?type=Found">Explore Found Items →</Link>
          </div>
        </div>
      </section>

      {/* 6. RECENT ITEMS SECTION */}
      <section className="recent-section" id="recent">
        <div className="section-heading">
          <div>
            <span className="small-heading">LATEST UPDATES</span>
            <h2>Recent Item Reports</h2>
          </div>

          <Link to="/items" className="view-all">
            View All →
          </Link>
        </div>

        <div className="items-grid">
          {items.map((item) => (
            <div className="item-card" key={item.id}>
              <div className="item-image">
                <span>{item.icon}</span>

                <span className={`item-badge ${item.type.toLowerCase()}`}>
                  {item.type}
                </span>
              </div>

              <div className="item-info">
                <span className="item-category">{item.category}</span>

                <h3>{item.name}</h3>

                <p>📍 {item.location}</p>

                <div className="item-footer">
                  <span>{item.date}</span>

                  <Link
                    to={`/items?type=${item.type}`}
                    className="details-link"
                  >
                    Details →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. HOW IT WORKS SECTION */}
      <section className="how-section" id="how">
        <span className="small-heading">SIMPLE PROCESS</span>

        <h2>How It Works</h2>

        <div className="steps-grid">
          <div className="step">
            <span>01</span>
            <h3>Report an Item</h3>
            <p>Submit details about your lost or found item.</p>
          </div>

          <div className="step">
            <span>02</span>
            <h3>Browse Reports</h3>
            <p>Explore reports and identify matching belongings.</p>
          </div>

          <div className="step">
            <span>03</span>
            <h3>Recover Your Item</h3>
            <p>Connect with the relevant person to recover it.</p>
          </div>
        </div>
      </section>

      {/* 8. FOOTER */}
      <footer>
        <div className="footer-logo">CampusFind</div>
        <p>Making campus lost and found simple.</p>

        <span>© 2026 Campus Lost & Found Portal | BUIT Bhopal</span>

        <p className="developer-credit">
          Developed by <strong>ANSHUMAN PATEL</strong>
        </p>
      </footer>
    </div>
  );
}

// ==================================================
// 9. MAIN APPLICATION ROUTING
// ==================================================

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/report-item" element={<ReportItem />} />

        <Route path="/items" element={<Items />} />

        <Route path="/item/:id" element={<ItemDetails />} />
        
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
