
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../api";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [receivedClaims, setReceivedClaims] = useState([]);
  const [sentClaims, setSentClaims] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [claimActionLoading, setClaimActionLoading] = useState("");
  const [actionModal, setActionModal] = useState(null);
  const [actionMessage, setActionMessage] = useState("");

  const navigate = useNavigate();

  // FETCH DASHBOARD DATA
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

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // OPEN ACCEPT / REJECT MESSAGE MODAL
  const openActionModal = (claimId, status) => {
    setActionModal({ claimId, status });
    setActionMessage("");
  };

  // CLOSE MODAL
  const closeActionModal = () => {
    if (claimActionLoading) return;

    setActionModal(null);
    setActionMessage("");
  };

  // SUBMIT ACCEPT / REJECT WITH MESSAGE
  const handleClaimAction = async () => {
    if (!actionModal) return;

    if (!actionMessage.trim()) {
      alert("Please enter your message.");
      return;
    }

    const { claimId, status } = actionModal;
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
          body: JSON.stringify({
            status,
            responseMessage: actionMessage.trim(),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update request.");
      }

      setReceivedClaims((previousClaims) =>
        previousClaims.map((claim) =>
          claim._id === claimId
            ? {
                ...claim,
                status,
                responseMessage: actionMessage.trim(),
              }
            : claim,
        ),
      );

      setSentClaims((previousClaims) =>
        previousClaims.map((claim) =>
          claim._id === claimId
            ? {
                ...claim,
                status,
                responseMessage: actionMessage.trim(),
              }
            : claim,
        ),
      );

      setActionModal(null);
      setActionMessage("");

      alert(`Request ${status.toLowerCase()} successfully!`);
    } catch (error) {
      alert(error.message);
    } finally {
      setClaimActionLoading("");
    }
  };

  // MARK ITEM AS RESOLVED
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
          item._id === claim.item._id
            ? { ...item, status: "Resolved" }
            : item,
        ),
      );

      setReceivedClaims((previousClaims) =>
        previousClaims.map((previousClaim) =>
          previousClaim.item?._id === claim.item._id
            ? {
                ...previousClaim,
                item: {
                  ...previousClaim.item,
                  status: "Resolved",
                },
              }
            : previousClaim,
        ),
      );

      alert("Item successfully marked as Resolved!");
    } catch (error) {
      alert(error.message);
    }
  };

  // DASHBOARD STATISTICS
  const activeItems = items.filter(
    (item) => item.status === "Active",
  ).length;

  const lostItems = items.filter(
    (item) => item.type === "Lost",
  ).length;

  const foundItems = items.filter(
    (item) => item.type === "Found",
  ).length;

  // FILTER ITEMS
  const filteredItems = items.filter((item) => {
    return filter === "All" || item.type === filter;
  });

  if (loading) {
    return <div className="auth-page">Loading Dashboard...</div>;
  }

  return (
    <div className="dashboard-page">

      {/* DASHBOARD HEADER */}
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

        {/* WELCOME SECTION */}
        <section className="dashboard-welcome">
          <div>
            <h1>Welcome, {user?.fullName}!</h1>
            <p>Manage your lost and found reports here.</p>
          </div>

          <Link to="/report-item" className="dashboard-add-button">
            + Report New Item
          </Link>
        </section>

        {/* STUDENT PROFILE */}
        <section className="dashboard-profile">
          <h2>Student Information</h2>

          <div className="dashboard-profile-details">
            <p><strong>Name:</strong> {user?.fullName}</p>
            <p><strong>Enrollment:</strong> {user?.enrollmentNumber}</p>
            <p><strong>Department:</strong> {user?.department}</p>
            <p><strong>Email:</strong> {user?.email}</p>
          </div>
        </section>

        {/* REPORT STATISTICS */}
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

        {/* MY REPORTED ITEMS */}
        <section className="dashboard-items">
          <div className="dashboard-items-heading">
            <div>
              <h2>My Reported Items</h2>
              <p>Items reported by your account.</p>
            </div>

            <Link to="/items">Browse All Items →</Link>
          </div>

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

          {filteredItems.length === 0 ? (
            <div className="dashboard-empty">
              <h3>No items found</h3>
              <p>
                You have not reported any{" "}
                {filter === "All"
                  ? "items"
                  : filter.toLowerCase() + " items"}.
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

        {/* RECEIVED REQUESTS */}
        <section className="dashboard-claims">
          <div className="dashboard-claims-heading">
            <div>
              <h2>Received Requests</h2>
              <p>Students who have responded to your reported items.</p>
            </div>

            <span className="claim-count">
              {receivedClaims.length} Requests
            </span>
          </div>

          {receivedClaims.length === 0 ? (
            <div className="dashboard-empty">
              <h3>No requests yet</h3>
              <p>Requests received for your items will appear here.</p>
            </div>
          ) : (
            <div className="dashboard-claim-list">
              {receivedClaims.map((claim) => (
                <article className="dashboard-claim-card" key={claim._id}>
                  <div className="dashboard-claim-info">
                    <h3>{claim.item?.title || "Item"}</h3>

                    <p>
                      <strong>Request Type:</strong> {claim.requestType}
                    </p>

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
                      <strong>Student's Message:</strong> {claim.message}
                    </p>

                    <span
                      className={`claim-status ${claim.status.toLowerCase()}`}
                    >
                      {claim.status}
                    </span>

                    {claim.responseMessage && (
                      <p>
                        <strong>Your Response:</strong>{" "}
                        {claim.responseMessage}
                      </p>
                    )}
                  </div>

                  {/* ACCEPT AND REJECT */}
                  {claim.status === "Pending" && (
                    <div className="dashboard-claim-actions">
                      <button
                        className="claim-accept-button"
                        disabled={claimActionLoading === claim._id}
                        onClick={() =>
                          openActionModal(claim._id, "Accepted")
                        }
                      >
                        Accept
                      </button>

                      <button
                        className="claim-reject-button"
                        disabled={claimActionLoading === claim._id}
                        onClick={() =>
                          openActionModal(claim._id, "Rejected")
                        }
                      >
                        Reject
                      </button>
                    </div>
                  )}

                  {/* RESOLVE ACCEPTED ITEM */}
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
                    to={claim.item?._id
                      ? `/item/${claim.item._id}`
                      : "/items"}
                    className="claim-view-link"
                  >
                    View Item
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* MY SENT REQUESTS */}
        <section className="dashboard-claims">
          <div className="dashboard-claims-heading">
            <div>
              <h2>My Requests</h2>
              <p>Track the requests you have sent to other students.</p>
            </div>

            <span className="claim-count">
              {sentClaims.length} Requests
            </span>
          </div>

          {sentClaims.length === 0 ? (
            <div className="dashboard-empty">
              <h3>No requests sent</h3>
              <p>Your submitted requests will appear here.</p>

              <Link to="/items?type=Found">
                Browse Found Items
              </Link>
            </div>
          ) : (
            <div className="dashboard-claim-list">
              {sentClaims.map((claim) => (
                <article className="dashboard-claim-card" key={claim._id}>
                  <div className="dashboard-claim-info">
                    <h3>{claim.item?.title || "Item"}</h3>

                    <p>
                      <strong>Request Type:</strong> {claim.requestType}
                    </p>

                    <p>
                      <strong>Item Owner:</strong>{" "}
                      {claim.itemOwner?.fullName || "Student"}
                    </p>

                    <p>
                      <strong>Your Message:</strong> {claim.message}
                    </p>

                    <span
                      className={`claim-status ${claim.status.toLowerCase()}`}
                    >
                      {claim.status}
                    </span>

                    {claim.responseMessage && (
                      <p>
                        <strong>Owner's Response:</strong>{" "}
                        {claim.responseMessage}
                      </p>
                    )}

                    {claim.item?.status === "Resolved" && (
                      <p><strong>Item:</strong> Successfully Resolved</p>
                    )}
                  </div>

                  <Link
                    to={claim.item?._id
                      ? `/item/${claim.item._id}`
                      : "/items"}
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

      {/* ACCEPT / REJECT MESSAGE MODAL */}
      {actionModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            zIndex: 1000,
          }}
          onClick={closeActionModal}
        >
          <div
            style={{
              background: "#ffffff",
              width: "100%",
              maxWidth: "480px",
              padding: "25px",
              borderRadius: "12px",
              boxShadow: "0 10px 35px rgba(0,0,0,0.2)",
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <h2 style={{ marginTop: 0 }}>
              {actionModal.status === "Accepted"
                ? "Accept Request"
                : "Reject Request"}
            </h2>

            <p style={{ color: "#666" }}>
              Write a message for the student. This message will also be
              sent to their registered email.
            </p>

            <textarea
              value={actionMessage}
              onChange={(event) => setActionMessage(event.target.value)}
              placeholder={
                actionModal.status === "Accepted"
                  ? "Example: Your claim is accepted. Please contact me."
                  : "Write the reason for rejecting this request..."
              }
              maxLength={500}
              rows={5}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "12px",
                border: "1px solid #d0d5dd",
                borderRadius: "8px",
                resize: "vertical",
                fontFamily: "inherit",
                fontSize: "14px",
                marginTop: "10px",
              }}
            />

            <p style={{ textAlign: "right", fontSize: "12px", color: "#777" }}>
              {actionMessage.length}/500
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
                marginTop: "15px",
              }}
            >
              <button
                type="button"
                onClick={closeActionModal}
                disabled={!!claimActionLoading}
                style={{
                  padding: "10px 18px",
                  border: "1px solid #ddd",
                  borderRadius: "7px",
                  background: "#fff",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleClaimAction}
                disabled={
                  !!claimActionLoading || !actionMessage.trim()
                }
                className={
                  actionModal.status === "Accepted"
                    ? "claim-accept-button"
                    : "claim-reject-button"
                }
                style={{
                  padding: "10px 18px",
                  border: "none",
                  borderRadius: "7px",
                  cursor: "pointer",
                }}
              >
                {claimActionLoading
                  ? "Please wait..."
                  : `Confirm ${actionModal.status}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
