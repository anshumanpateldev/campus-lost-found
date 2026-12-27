import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../api";

function Dashboard() {
  // 1. MANAGE DASHBOARD DATA
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [receivedClaims, setReceivedClaims] = useState([]);
  const [sentClaims, setSentClaims] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [claimActionLoading, setClaimActionLoading] = useState("");

  const navigate = useNavigate();

  // 2. FETCH STUDENT PROFILE, ITEMS AND CLAIM REQUESTS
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

        const [profileResponse, itemsResponse, receivedResponse, sentResponse] =
          await Promise.all([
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
          throw new Error("Unable to load dashboard.");
        }

        const profileData = await profileResponse.json();
        const itemsData = await itemsResponse.json();
        const receivedData = await receivedResponse.json();
        const sentData = await sentResponse.json();

        setUser(profileData.user);
        setItems(itemsData.items || []);
        setReceivedClaims(receivedData.claims || []);
        setSentClaims(sentData.claims || []);
      } catch (error) {
        console.error("Dashboard Error:", error);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [navigate]);

  // 3. HANDLE STUDENT LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // 4. MARK ITEM AS RESOLVED
  const handleResolveItem = async (claim) => {
    const token = localStorage.getItem("token");

    const note = window.prompt(
      "Enter handover details (optional):",
      "Item successfully handed over.",
    );

    if (note === null) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/items/${claim.item._id}/resolve`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            requestId: claim._id,
            note,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to resolve item.");
      }

      setItems((previousItems) =>
        previousItems.map((item) =>
          item._id === claim.item._id ? { ...item, status: "Resolved" } : item,
        ),
      );

      alert("Item successfully marked as Resolved!");
    } catch (error) {
      alert(error.message);
    }
  };

  // 5. ACCEPT OR REJECT CLAIM REQUEST
  const handleClaimAction = async (claimId, status) => {
    const token = localStorage.getItem("token");

    setClaimActionLoading(claimId);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/claims/${claimId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update claim.");
      }

      setReceivedClaims((previousClaims) =>
        previousClaims.map((claim) =>
          claim._id === claimId ? { ...claim, status } : claim,
        ),
      );

      alert(`Claim request ${status.toLowerCase()} successfully!`);
    } catch (error) {
      alert(error.message);
    } finally {
      setClaimActionLoading("");
    }
  };

  // 6. CALCULATE DASHBOARD STATISTICS
  const activeItems = items.filter((item) => item.status === "Active").length;

  const lostItems = items.filter((item) => item.type === "Lost").length;

  const foundItems = items.filter((item) => item.type === "Found").length;

  // 7. FILTER STUDENT ITEMS
  const filteredItems = items.filter((item) => {
    return filter === "All" || item.type === filter;
  });

  // 8. HANDLE LOADING
  if (loading) {
    return <div className="auth-page">Loading Dashboard...</div>;
  }

  // 9. STUDENT DASHBOARD UI
  return (
    <div className="dashboard-page">
      {/* 10. DASHBOARD HEADER */}
      <header className="dashboard-header">
        <Link to="/" className="auth-logo">
          <span>LF</span>
          CampusFind
        </Link>

        <button onClick={handleLogout} className="dashboard-logout">
          Logout
        </button>
      </header>

      <main className="dashboard-container">
        {/* 11. WELCOME SECTION */}
        <section className="dashboard-welcome">
          <div>
            <h1>Welcome, {user?.fullName}!</h1>
            <p>Manage your lost and found reports here.</p>
          </div>

          <Link to="/report-item" className="dashboard-add-button">
            + Report New Item
          </Link>
        </section>

        {/* 12. STUDENT PROFILE */}
        <section className="dashboard-profile">
          <h2>Student Information</h2>

          <div className="dashboard-profile-details">
            <p>
              <strong>Name:</strong> {user?.fullName}
            </p>
            <p>
              <strong>Enrollment:</strong> {user?.enrollmentNumber}
            </p>
            <p>
              <strong>Department:</strong> {user?.department}
            </p>
            <p>
              <strong>Email:</strong> {user?.email}
            </p>
          </div>
        </section>

        {/* 13. REPORT STATISTICS */}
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

        {/* 14. MY REPORTED ITEMS */}
        <section className="dashboard-items">
          <div className="dashboard-items-heading">
            <div>
              <h2>My Reported Items</h2>
              <p>Items reported by your account.</p>
            </div>

            <Link to="/items">Browse All Items →</Link>
          </div>

          {/* 15. ITEM TYPE FILTER */}
          <div className="dashboard-filters">
            {["All", "Lost", "Found"].map((type) => (
              <button
                key={type}
                onClick={() => setFilter(type)}
                className={filter === type ? "active-filter" : ""}
              >
                {type}
              </button>
            ))}
          </div>

          {/* 16. DISPLAY REPORTED ITEMS */}
          {filteredItems.length === 0 ? (
            <div className="dashboard-empty">
              <h3>No items found</h3>
              <p>
                You have not reported any{" "}
                {filter === "All" ? "items" : filter.toLowerCase() + " items"}.
              </p>

              <Link to="/report-item">Report an Item</Link>
            </div>
          ) : (
            <div className="dashboard-item-list">
              {filteredItems.map((item) => (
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
                    <p>
                      {item.category} · {item.location}
                    </p>
                  </div>

                  <div className="dashboard-item-actions">
                    <span className="dashboard-item-status">{item.status}</span>

                    <Link to={`/item/${item._id}`}>View Details</Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 17. RECEIVED CLAIM REQUESTS */}
        <section className="dashboard-claims">
          <div className="dashboard-claims-heading">
            <div>
              <h2>Received Claim Requests</h2>
              <p>Students who have claimed your found items.</p>
            </div>

            <span className="claim-count">
              {receivedClaims.length} Requests
            </span>
          </div>

          {receivedClaims.length === 0 ? (
            <div className="dashboard-empty">
              <h3>No claim requests yet</h3>
              <p>Requests received for your found items will appear here.</p>
            </div>
          ) : (
            <div className="dashboard-claim-list">
              {receivedClaims.map((claim) => (
                <article className="dashboard-claim-card" key={claim._id}>
                  <div className="dashboard-claim-info">
                    <h3>{claim.item?.title || "Item"}</h3>

                    <p>
                      <strong>Requested by:</strong>{" "}
                      {claim.requestedBy?.fullName || "Student"}
                    </p>

                    <p>
                      <strong>Enrollment:</strong>{" "}
                      {claim.requestedBy?.enrollmentNumber || "Not available"}
                    </p>

                    <p>
                      <strong>Email:</strong>{" "}
                      {claim.requestedBy?.email || "Not available"}
                    </p>

                    <p>
                      <strong>Message:</strong> {claim.message}
                    </p>

                    <span
                      className={`claim-status ${claim.status.toLowerCase()}`}
                    >
                      {claim.status}
                    </span>
                  </div>

                  {/* 18. ACCEPT AND REJECT PENDING REQUESTS */}
                  {claim.status === "Pending" && (
                    <div className="dashboard-claim-actions">
                      <button
                        className="claim-accept-button"
                        disabled={claimActionLoading === claim._id}
                        onClick={() => handleClaimAction(claim._id, "Accepted")}
                      >
                        {claimActionLoading === claim._id
                          ? "Please wait..."
                          : "Accept"}
                      </button>

                      <button
                        className="claim-reject-button"
                        disabled={claimActionLoading === claim._id}
                        onClick={() => handleClaimAction(claim._id, "Rejected")}
                      >
                        Reject
                      </button>
                    </div>
                  )}

                  {/* 19. MARK ACCEPTED ITEM AS RESOLVED */}
                  {claim.status === "Accepted" &&
                    claim.item?.status === "Active" && (
                      <div className="dashboard-claim-actions">
                        <button
                          className="claim-accept-button"
                          onClick={() => handleResolveItem(claim)}
                        >
                          Mark as Resolved
                        </button>
                      </div>
                    )}

                  <Link
                    to={claim.item?._id ? `/item/${claim.item._id}` : "/items"}
                    className="claim-view-link"
                  >
                    View Item
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 20. MY SENT CLAIM REQUESTS */}
        <section className="dashboard-claims">
          <div className="dashboard-claims-heading">
            <div>
              <h2>My Claim Requests</h2>
              <p>Track the requests you have sent to other students.</p>
            </div>

            <span className="claim-count">{sentClaims.length} Requests</span>
          </div>

          {sentClaims.length === 0 ? (
            <div className="dashboard-empty">
              <h3>No claims sent</h3>
              <p>Your submitted claim requests will appear here.</p>

              <Link to="/items?type=Found">Browse Found Items</Link>
            </div>
          ) : (
            <div className="dashboard-claim-list">
              {sentClaims.map((claim) => (
                <article className="dashboard-claim-card" key={claim._id}>
                  <div className="dashboard-claim-info">
                    <h3>{claim.item?.title || "Item"}</h3>

                    <p>
                      <strong>Item Owner:</strong>{" "}
                      {claim.itemOwner?.fullName || "Student"}
                    </p>

                    <p>
                      <strong>Message:</strong> {claim.message}
                    </p>

                    <span
                      className={`claim-status ${claim.status.toLowerCase()}`}
                    >
                      {claim.status}
                    </span>
                  </div>

                  <Link
                    to={claim.item?._id ? `/item/${claim.item._id}` : "/items"}
                    className="claim-view-link"
                  >
                    View Item
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
