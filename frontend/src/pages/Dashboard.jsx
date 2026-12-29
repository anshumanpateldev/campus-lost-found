
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../api";

function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [receivedClaims, setReceivedClaims] = useState([]);
  const [sentClaims, setSentClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [
          profileResponse,
          itemsResponse,
          receivedResponse,
          sentResponse,
        ] = await Promise.all([
          fetch(`${API_BASE_URL}/api/auth/profile`, { headers }),
          fetch(`${API_BASE_URL}/api/items/my-items`, { headers }),
          fetch(`${API_BASE_URL}/api/claims/received`, { headers }),
          fetch(`${API_BASE_URL}/api/claims/sent`, { headers }),
        ]);

        if (
          !profileResponse.ok ||
          !itemsResponse.ok ||
          !receivedResponse.ok ||
          !sentResponse.ok
        ) {
          throw new Error("Unable to load dashboard data.");
        }

        const profileData = await profileResponse.json();
        const itemsData = await itemsResponse.json();
        const receivedData = await receivedResponse.json();
        const sentData = await sentResponse.json();

        setUser(profileData.user);
        setItems(itemsData.items || []);
        setReceivedClaims(receivedData.claims || []);
        setSentClaims(sentData.claims || []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  if (loading) {
    return <main className="dashboard-container">Loading dashboard...</main>;
  }

  if (error) {
    return (
      <main className="dashboard-container">
        <p>{error}</p>
      </main>
    );
  }

  const activeItems = items.filter(
    (item) => item.status === "Active"
  ).length;

  const lostItems = items.filter(
    (item) => item.type === "Lost"
  ).length;

  const foundItems = items.filter(
    (item) => item.type === "Found"
  ).length;

  const pendingReceived = receivedClaims.filter(
    (claim) => claim.status === "Pending"
  ).length;

  const pendingSent = sentClaims.filter(
    (claim) => claim.status === "Pending"
  ).length;

  return (
    <main className="dashboard-container">
      <section className="dashboard-welcome">
        <div>
          <h1>Welcome, {user?.fullName || "Student"}!</h1>
          <p>Manage your CampusFind activity from one place.</p>
        </div>

        <Link to="/report-item" className="dashboard-add-button">
          + Report New Item
        </Link>
      </section>

      <section className="dashboard-stats">
        <div className="dashboard-stat-card">
          <h3>Total Reports</h3>
          <p>{items.length}</p>
        </div>

        <div className="dashboard-stat-card">
          <h3>Active Reports</h3>
          <p>{activeItems}</p>
        </div>

        <div className="dashboard-stat-card">
          <h3>Lost Reports</h3>
          <p>{lostItems}</p>
        </div>

        <div className="dashboard-stat-card">
          <h3>Found Reports</h3>
          <p>{foundItems}</p>
        </div>
      </section>

      <section className="dashboard-quick-links">
        <h2>Manage Your Account</h2>
        <p>Quick access to your CampusFind activities.</p>

        <div className="dashboard-shortcut-grid">
          <Link to="/my-items" className="dashboard-shortcut-card">
            <h3>My Items</h3>
            <p>View and manage your reported items.</p>
            <span>{items.length} Reports →</span>
          </Link>

          <Link to="/my-requests" className="dashboard-shortcut-card">
            <h3>My Requests</h3>
            <p>Manage received and submitted requests.</p>
            <span>
              {pendingReceived + pendingSent} Pending → 
            </span>
          </Link>

          <Link to="/profile" className="dashboard-shortcut-card">
            <h3>My Profile</h3>
            <p>View your student account information.</p>
            <span>View Profile →</span>
          </Link>

          <Link to="/items" className="dashboard-shortcut-card">
            <h3>Browse Items</h3>
            <p>Explore lost and found reports.</p>
            <span>Browse Now →</span>
          </Link>
        </div>
      </section>

      <section className="dashboard-recent">
        <div className="dashboard-items-heading">
          <div>
            <h2>Recently Reported Items</h2>
            <p>Your latest item reports.</p>
          </div>

          <Link to="/my-items">View All →</Link>
        </div>

        {items.length === 0 ? (
          <div className="dashboard-empty">
            <h3>No reports yet</h3>
            <p>Your reported items will appear here.</p>
            <Link to="/report-item">Report an Item</Link>
          </div>
        ) : (
          <div className="dashboard-item-list">
            {[...items]
              .sort(
                (a, b) =>
                  new Date(b.createdAt || b.itemDate) -
                  new Date(a.createdAt || a.itemDate)
              )
              .slice(0, 3)
              .map((item) => (
                <article className="dashboard-item-card" key={item._id}>
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="dashboard-item-image"
                    />
                  ) : (
                    <div className="dashboard-item-image-placeholder">
                      No Image
                    </div>
                  )}

                  <div className="dashboard-item-info">
                    <span
                      className={`item-type-badge ${item.type.toLowerCase()}`}
                    >
                      {item.type}
                    </span>

                    <h3>{item.title}</h3>
                    <p>{item.category} · {item.location}</p>
                  </div>

                  <div className="dashboard-item-actions">
                    <span className="dashboard-item-status">
                      {item.status}
                    </span>

                    <Link to={`/item/${item._id}`}>
                      View Details
                    </Link>
                  </div>
                </article>
              ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default Dashboard;
