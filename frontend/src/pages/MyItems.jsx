import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../api";

function MyItems() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMyItems = async () => {
      const token = localStorage.getItem("token");

      try {
        const response = await fetch(`${API_BASE_URL}/api/items/my-items`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load your items.");
        }

        setItems(data.items || []);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMyItems();
  }, []);

  const filteredItems = items.filter((item) => {
    return filter === "All" || item.type === filter;
  });

  if (loading) {
    return (
      <div className="dashboard-page">
        <main className="dashboard-container">
          <p className="items-message">Loading your items...</p>
        </main>
      </div>
    );
  }
  return (
    <div className="dashboard-page">
      <main className="dashboard-container">
        <section className="dashboard-welcome">
          <div>
            <h1>My Items</h1>
            <p>Manage all the Lost and Found items reported by you.</p>
          </div>

          <Link to="/report-item" className="dashboard-add-button">
            + Report New Item
          </Link>
        </section>

        <section className="dashboard-items">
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

          {error ? (
            <div className="dashboard-empty">
              <h3>Unable to load items</h3>
              <p>{error}</p>
            </div>
          ) : filteredItems.length === 0 ? (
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
      </main>
    </div>
  );
}

export default MyItems;
