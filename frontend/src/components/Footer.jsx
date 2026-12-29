
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-content">

        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <img src="/campusfind-logo.png" alt="CampusFind" />
            <span>CampusFind</span>
          </Link>

          <p>
            A campus-based Lost & Found platform designed to
            help students reconnect with their lost belongings.
          </p>
        </div>

        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/items">Browse Items</Link>
          <Link to="/about">About Us</Link>
          <Link to="/login">Login</Link>
        </div>

        <div className="footer-contact">
          <h3>Our Platform</h3>
          <p>BUIT Bhopal</p>
          <p>Report lost or found belongings.</p>
          <p>Connect with the campus community.</p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} CampusFind. All rights reserved.</p>
        <span>Made for the Campus Community</span>
      </div>
    </footer>
  );
}

export default Footer;
