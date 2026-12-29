import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../api";

function MyRequests() {
  const [receivedClaims, setReceivedClaims] = useState([]);
  const [sentClaims, setSentClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  const [claimActionLoading, setClaimActionLoading] = useState("");
  const [actionModal, setActionModal] = useState(null);
  const [actionMessage, setActionMessage] = useState("");

  const [resolveModal, setResolveModal] = useState(null);
  const [resolveNote, setResolveNote] = useState("");
  const [resolveLoading, setResolveLoading] = useState(false);

  // FETCH REQUESTS
  useEffect(() => {
    const fetchRequests = async () => {
      const token = localStorage.getItem("token");

      try {
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [receivedResponse, sentResponse] = await Promise.all([
          fetch(`${API_BASE_URL}/api/claims/received`, { headers }),
          fetch(`${API_BASE_URL}/api/claims/sent`, { headers }),
        ]);

        if (!receivedResponse.ok || !sentResponse.ok) {
          throw new Error("Unable to load requests.");
        }

        const receivedData = await receivedResponse.json();
        const sentData = await sentResponse.json();

        setReceivedClaims(receivedData.claims || []);
        setSentClaims(sentData.claims || []);
      } catch (error) {
        alert(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  // OPEN ACCEPT / REJECT MODAL
  const openActionModal = (claimId, status) => {
    setActionModal({ claimId, status });
    setActionMessage("");
  };

  // CLOSE ACCEPT / REJECT MODAL
  const closeActionModal = () => {
    if (claimActionLoading) return;

    setActionModal(null);
    setActionMessage("");
  };

  // ACCEPT OR REJECT REQUEST
  const handleClaimAction = async () => {
    if (!actionModal || !actionMessage.trim()) {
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

      const updateClaim = (claim) =>
        claim._id === claimId
          ? {
              ...claim,
              status,
              responseMessage: actionMessage.trim(),
            }
          : claim;

      setReceivedClaims((previous) => previous.map(updateClaim));
      setSentClaims((previous) => previous.map(updateClaim));

      setActionModal(null);
      setActionMessage("");

      alert(`Request ${status.toLowerCase()} successfully!`);
    } catch (error) {
      alert(error.message);
    } finally {
      setClaimActionLoading("");
    }
  };

  // OPEN RESOLVE MODAL
  const openResolveModal = (claim) => {
    setResolveModal(claim);
    setResolveNote("Item successfully handed over.");
  };

  // CLOSE RESOLVE MODAL
  const closeResolveModal = () => {
    if (resolveLoading) return;

    setResolveModal(null);
    setResolveNote("");
  };

  // MARK ITEM AS RESOLVED
  const handleResolveItem = async () => {
    if (!resolveModal) return;

    const token = localStorage.getItem("token");

    setResolveLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/items/${resolveModal.item._id}/resolve`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            requestId: resolveModal._id,
            note: resolveNote.trim(),
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to resolve item.");
      }

      const updateResolvedClaim = (claim) =>
        claim.item?._id === resolveModal.item._id
          ? {
              ...claim,
              item: {
                ...claim.item,
                status: "Resolved",
              },
            }
          : claim;

      setReceivedClaims((previous) => previous.map(updateResolvedClaim));

      setSentClaims((previous) => previous.map(updateResolvedClaim));

      setResolveModal(null);
      setResolveNote("");

      alert("Item successfully marked as Resolved!");
    } catch (error) {
      alert(error.message);
    } finally {
      setResolveLoading(false);
    }
  };

  // LOADING STATE
  if (loading) {
    return (
      <div className="dashboard-page">
        <main className="dashboard-container">
          <p className="items-message">Loading requests...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <main className="dashboard-container">
        {/* RECEIVED REQUESTS */}
        <section className="dashboard-claims">
          <div className="dashboard-claims-heading">
            <div>
              <h1>Received Requests</h1>
              <p>Manage requests received for your reported items.</p>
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
                        <strong>Your Response:</strong> {claim.responseMessage}
                      </p>
                    )}
                  </div>

                  {claim.status === "Pending" && (
                    <div className="dashboard-claim-actions">
                      <button
                        type="button"
                        className="claim-accept-button"
                        disabled={claimActionLoading === claim._id}
                        onClick={() => openActionModal(claim._id, "Accepted")}
                      >
                        Accept
                      </button>

                      <button
                        type="button"
                        className="claim-reject-button"
                        disabled={claimActionLoading === claim._id}
                        onClick={() => openActionModal(claim._id, "Rejected")}
                      >
                        Reject
                      </button>
                    </div>
                  )}

                  {claim.status === "Accepted" &&
                    claim.item?.status === "Active" && (
                      <div className="dashboard-claim-actions">
                        <button
                          className="claim-accept-button"
                          onClick={() => openResolveModal(claim)}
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

        {/* SENT REQUESTS */}
        <section className="dashboard-claims">
          <div className="dashboard-claims-heading">
            <div>
              <h2>My Sent Requests</h2>
              <p>Track requests you have sent to other students.</p>
            </div>

            <span className="claim-count">{sentClaims.length} Requests</span>
          </div>

          {sentClaims.length === 0 ? (
            <div className="dashboard-empty">
              <h3>No requests sent</h3>
              <p>Your submitted requests will appear here.</p>

              <Link to="/items?type=Found">Browse Found Items</Link>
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
                      <p>
                        <strong>Item:</strong> Successfully Resolved
                      </p>
                    )}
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

      {/* ACCEPT / REJECT MODAL */}
      {actionModal && (
        <div className="request-modal-overlay" onClick={closeActionModal}>
          <div
            className="request-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <h2>
              {actionModal.status === "Accepted"
                ? "Accept Request"
                : "Reject Request"}
            </h2>

            <p>
              Write a message for the student. This message will also be sent to
              their registered email.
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
            />

            <p className="request-character-count">
              {actionMessage.length}/500
            </p>

            <div className="request-modal-actions">
              <button
                type="button"
                onClick={closeActionModal}
                disabled={!!claimActionLoading}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleClaimAction}
                disabled={!!claimActionLoading || !actionMessage.trim()}
                className={
                  actionModal.status === "Accepted"
                    ? "claim-accept-button"
                    : "claim-reject-button"
                }
              >
                {claimActionLoading
                  ? "Please wait..."
                  : `Confirm ${actionModal.status}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESOLVE ITEM MODAL */}
      {resolveModal && (
        <div className="request-modal-overlay" onClick={closeResolveModal}>
          <div
            className="request-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <h2>Mark Item as Resolved</h2>

            <p>Confirm that the item has been successfully handed over.</p>

            <label>Handover Details (Optional)</label>

            <textarea
              value={resolveNote}
              onChange={(event) => setResolveNote(event.target.value)}
              placeholder="Enter handover details..."
              maxLength={500}
              rows={5}
            />

            <p className="request-character-count">{resolveNote.length}/500</p>

            <div className="request-modal-actions">
              <button
                type="button"
                onClick={closeResolveModal}
                disabled={resolveLoading}
              >
                Cancel
              </button>

              <button
                type="button"
                className="claim-accept-button"
                onClick={handleResolveItem}
                disabled={resolveLoading}
              >
                {resolveLoading ? "Please wait..." : "Confirm Resolved"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyRequests;
