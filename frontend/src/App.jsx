
import './App.css'

const items = [
  {
    id: 1,
    name: 'Black Backpack',
    category: 'Bags',
    location: 'Central Library',
    date: '26 Dec 2026',
    type: 'Lost',
    icon: '🎒',
  },
  {
    id: 2,
    name: 'Student ID Card',
    category: 'Documents',
    location: 'Computer Lab',
    date: '25 Dec 2026',
    type: 'Found',
    icon: '🪪',
  },
  {
    id: 3,
    name: 'Wireless Earbuds',
    category: 'Electronics',
    location: 'College Canteen',
    date: '24 Dec 2026',
    type: 'Lost',
    icon: '🎧',
  },
]

function App() {
  return (
    <div className="app">

      {/* Navbar */}
      <nav className="navbar">
        <a href="#" className="logo">
          <span>LF</span> CampusFind
        </a>

        <div className="nav-links">
          <a href="#">Home</a>
          <a href="#items">Lost Items</a>
          <a href="#items">Found Items</a>
          <a href="#how">How It Works</a>
        </div>

        <div className="nav-actions">
          <button className="login-btn">Login</button>
          <button className="nav-register">Register</button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">BUIT BHOPAL • CAMPUS COMMUNITY</span>

          <h1>
            Lost Something?
            <br />
            <span>Let's Find It.</span>
          </h1>

          <p>
            A smarter way to report lost belongings and discover
            found items within your college campus.
          </p>

          <div className="hero-buttons">
            <a href="#items" className="primary-btn">
              Browse Items →
            </a>
            <a href="#items" className="secondary-btn">
              Report an Item
            </a>
          </div>

          <div className="hero-note">
            A simple platform connecting lost items with their owners.
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-card">
            <div className="visual-icon">🎒</div>
            <h3>Lost & Found</h3>
            <p>Everything in one place.</p>
            <div className="visual-status">
              <span></span> Campus Community
            </div>
          </div>
          <div className="floating-icon icon-one">🔑</div>
          <div className="floating-icon icon-two">📱</div>
        </div>
      </section>

      {/* Categories */}
      <section className="categories" id="items">
        <div className="section-heading">
          <div>
            <span className="small-heading">EXPLORE</span>
            <h2>Find What You're Looking For</h2>
          </div>
          <p>Browse campus item reports.</p>
        </div>

        <div className="category-grid">
          <div className="category-card lost-card">
            <div className="category-icon">🔍</div>
            <h3>Lost Something?</h3>
            <p>Check items reported missing by students.</p>
            <a href="#recent">Explore Lost Items →</a>
          </div>

          <div className="category-card found-card">
            <div className="category-icon">🤝</div>
            <h3>Found Something?</h3>
            <p>Discover belongings reported as found.</p>
            <a href="#recent">Explore Found Items →</a>
          </div>
        </div>
      </section>

      {/* Recent Items */}
      <section className="recent-section" id="recent">
        <div className="section-heading">
          <div>
            <span className="small-heading">LATEST UPDATES</span>
            <h2>Recent Item Reports</h2>
          </div>
          <a href="#items" className="view-all">View All →</a>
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
                  <span className="details-link">Details →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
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

      {/* Footer */}
      <footer>
        <div className="footer-logo">CampusFind</div>
        <p>Making campus lost and found simple.</p>
        <span>© 2026 Campus Lost & Found Portal | BUIT Bhopal</span>
      </footer>

    </div>
  )
}

export default App
