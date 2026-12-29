
import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../api";

function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [requestMessage, setRequestMessage] = useState("");
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestFeedback, setRequestFeedback] = useState("");

  // Fetch item details
  useEffect(() => {
    const fetchItem = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/items/${id}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Item not found.");
        }

        setItem(data.item);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id]);

  // Login and owner check
  const token = localStorage.getItem("token");
  const isLoggedIn = Boolean(token);

  let loggedInUser = null;

  try {
    loggedInUser = JSON.parse(
      localStorage.getItem("user") || "null"
    );
  } catch {
    loggedInUser = null;
  }

  const isOwner =
    loggedInUser &&
    item &&
    String(loggedInUser._id || loggedInUser.id) ===
      String(item.reportedBy?._id || item.reportedBy);

  // Submit claim or found response
  const handleRequestSubmit = async (e) => {
    e.preventDefault();

    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    if (!requestMessage.trim()) {
      setRequestFeedback("Please enter a message.");
      return;
    }

    const requestType =
      item.type === "Found" ? "Claim" : "FoundResponse";

    setRequestLoading(true);
    setRequestFeedback("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/claims`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            itemId: item._id,
            message: requestMessage.trim(),
            requestType,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Request failed.");
      }

      setRequestFeedback(
        item.type === "Found"
          ? "Claim request sent successfully!"
          : "Found response sent successfully!"
      );

      setRequestMessage("");
    } catch (error) {
      setRequestFeedback(error.message);
    } finally {
      setRequestLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="item-details-page">
        <main className="item-details-container">
          <p className="items-message">Loading item details...</p>
        </main>
      </div>
    );
  }

  // Error state
  if (message || !item) {
    return (
      <div className="item-details-page">
        <main className="item-details-container">
          <div className="auth-card">
            <h2>{message || "Item not found."}</h2>
            <Link to="/items">Back to Items</Link>
          </div>
        </main>
      </div>
    );
  }

  // Request form content
  const isFoundItem = item.type === "Found";

  const requestHeading = isFoundItem
    ? "Is this your lost item?"
    : "Do you have this item?";

  const requestDescription = isFoundItem
    ? "Send a claim request to the student who reported finding this item."
    : "If you have found this lost item, inform the student who reported it.";

  const requestButtonText = isFoundItem
    ? "Claim This Item"
    : "I Found This Item";

  const requestPlaceholder = isFoundItem
    ? "Describe the item or provide details to verify your ownership..."
    : "Tell the owner where and how you found this item...";

  return (
    <div className="item-details-page">
      <main className="item-details-container">

        <Link to="/items" className="item-back-link">
          ← Back to All Items
        </Link>

        <div className="item-details-card">

          {/* Item Image */}
          <div className="item-details-image-wrapper">
            {item.image ? (
              <img
                src={item.image}
                alt={item.title}
                className="item-details-image"
              />
            ) : (
              <div className="item-details-placeholder">
                No Image Available
              </div>
            )}
          </div>

          {/* Item Information */}
          <div className="item-details-content">

            <span className={`item-type-badge ${item.type.toLowerCase()}`}>
              {item.type}
            </span>

            <h1>{item.title}</h1>

            <p className="item-details-description">
              {item.description}
            </p>

            <div className="item-information">
              <p>
                <strong>Category:</strong> {item.category}
              </p>

              <p>
                <strong>Location:</strong> {item.location}
              </p>

              <p>
                <strong>Date:</strong>{" "}
                {new Date(item.itemDate).toLocaleDateString("en-IN")}
              </p>

              <p>
                <strong>Status:</strong> {item.status}
              </p>
            </div>

            {/* Reporter Details */}
            <div className="item-reporter-section">
              <h2>Reported By</h2>

              <div className="item-reporter-details">
                <div className="reporter-avatar">
                  {item.reportedBy?.fullName?.charAt(0).toUpperCase() || "S"}
                </div>

                <div>
                  <h3>{item.reportedBy?.fullName || "Student"}</h3>

                  <p>
                    {item.reportedBy?.department ||
                      "Department not available"}
                  </p>
                </div>
              </div>
            </div>

            {/* Resolution Details */}
            {item.status === "Resolved" && item.resolutionDetails && (
              <div className="item-resolution-section">

                <div className="resolution-heading">
                  <h2>Item Successfully Returned</h2>
                  <span className="claim-status accepted">
                    Resolved
                  </span>
                </div>

                <div className="resolution-person">
                  <strong>Found By</strong>
                  <p>
                    {item.resolutionDetails.foundBy?.fullName ||
                      "Not available"}
                  </p>
                  <small>
                    {item.resolutionDetails.foundBy?.department || ""}
                  </small>
                </div>

                <div className="resolution-person">
                  <strong>Returned To</strong>
                  <p>
                    {item.resolutionDetails.returnedTo?.fullName ||
                      "Not available"}
                  </p>
                  <small>
                    {item.resolutionDetails.returnedTo?.department || ""}
                  </small>
                </div>

                <div className="resolution-person">
                  <strong>Handover Date</strong>
                  <p>
                    {item.resolutionDetails.resolvedAt
                      ? new Date(
                          item.resolutionDetails.resolvedAt
                        ).toLocaleDateString("en-IN")
                      : "Not available"}
                  </p>
                </div>

                {item.resolutionDetails.note && (
                  <div className="resolution-person">
                    <strong>Handover Note</strong>
                    <p>{item.resolutionDetails.note}</p>
                  </div>
                )}

              </div>
            )}

            {/* Claim or Found Response */}
            {item.status === "Active" && !isOwner && (
              <div className="claim-form-section">

                {isLoggedIn ? (
                  <>
                    <h2>{requestHeading}</h2>
                    <p>{requestDescription}</p>

                    <form onSubmit={handleRequestSubmit}>
                      <textarea
                        value={requestMessage}
                        onChange={(e) =>
                          setRequestMessage(e.target.value)
                        }
                        placeholder={requestPlaceholder}
                        rows="4"
                        maxLength="500"
                        required
                      />

                      <button
                        type="submit"
                        disabled={requestLoading}
                      >
                        {requestLoading
                          ? "Sending..."
                          : requestButtonText}
                      </button>
                    </form>
                  </>
                ) : (
                  <>
                    <h2>{requestHeading}</h2>

                    <p>
                      Please login to contact the student who reported this item.
                    </p>

                    <button
                      type="button"
                      onClick={() => navigate("/login")}
                    >
                      Login to Continue
                    </button>
                  </>
                )}

                {requestFeedback && (
                  <p className="claim-feedback">
                    {requestFeedback}
                  </p>
                )}

              </div>
            )}

            {/* Owner Message */}
            {isOwner && (
              <p className="claim-owner-message">
                This item was reported by your account.
              </p>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}

export default ItemDetails;
