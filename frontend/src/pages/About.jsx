
import { Link } from "react-router-dom";

function About() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <h1>About CampusFind</h1>
        <p>
          Making campus Lost & Found simple, organized and accessible.
        </p>
      </section>

      <section className="about-content">
        <h2>What is CampusFind?</h2>
        <p>
          CampusFind is a campus-based Lost & Found portal designed
          to help students reconnect with their lost belongings.
          Students can report lost or found items, browse available
          reports and submit requests to identify and recover items.
        </p>

        <h2>Our Purpose</h2>
        <p>
          Our purpose is to provide one common platform where students
          can report missing belongings and help others return found
          items to their rightful owners.
        </p>

        <h2>How It Works</h2>
        <ol>
          <li>Register or log in to your CampusFind account.</li>
          <li>Report an item as Lost or Found.</li>
          <li>Browse reports and check item details.</li>
          <li>Submit a request when an item belongs to you.</li>
          <li>Connect through the portal to resolve the request.</li>
        </ol>

        <Link to="/items" className="about-browse-btn">
          Browse Items
        </Link>
      </section>
    </div>
  );
}

export default About;
