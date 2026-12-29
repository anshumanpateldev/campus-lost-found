
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import "./App.css";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ReportItem from "./pages/ReportItem";
import Items from "./pages/Items";
import ItemDetails from "./pages/ItemDetails";
import ForgotPassword from "./pages/ForgotPassword";
import About from "./pages/About";
import MyItems from "./pages/MyItems";
import MyRequests from "./pages/MyRequests";
import Profile from "./pages/Profile";

import PublicLayout from "./layouts/PublicLayout";
import StudentLayout from "./layouts/StudentLayout";
import AppLayout from "./layouts/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";


// ==================================================
// HOMEPAGE SAMPLE ITEMS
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
// HOMEPAGE
// ==================================================

function Home() {
  return (
    <div className="app">

      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-tag">
            BUIT BHOPAL • CAMPUS COMMUNITY
          </span>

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

      {/* CATEGORIES SECTION */}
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
            <Link to="/items?type=Lost">
              Explore Lost Items →
            </Link>
          </div>

          <div className="category-card found-card">
            <div className="category-icon">🤝</div>
            <h3>Found Something?</h3>
            <p>Discover belongings reported as found.</p>
            <Link to="/items?type=Found">
              Explore Found Items →
            </Link>
          </div>
        </div>
      </section>

      {/* RECENT ITEMS SECTION */}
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

      {/* HOW IT WORKS SECTION */}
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

    </div>
  );
}

// ==================================================
// MAIN APPLICATION ROUTING
// ==================================================

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* PUBLIC PAGES */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>

        {/* PUBLIC + LOGGED-IN PAGES */}
        <Route element={<AppLayout />}>
          <Route path="/items" element={<Items />} />
          <Route path="/item/:id" element={<ItemDetails />} />
        </Route>

        {/* PROTECTED STUDENT PAGES */}
        <Route element={<ProtectedRoute />}>
          <Route element={<StudentLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/report-item" element={<ReportItem />} />
            <Route path="/my-items" element={<MyItems />} />
            <Route path="/my-requests" element={<MyRequests />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
