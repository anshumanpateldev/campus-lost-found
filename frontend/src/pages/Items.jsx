
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { API_BASE_URL } from "../api";

function Items() {
  // 1. MANAGE ITEMS AND FILTER STATE
  const [items, setItems] = useState([]);

  const [searchParams] = useSearchParams();
  const initialFilter = searchParams.get("type");

  const [filter, setFilter] = useState(
    ["Lost", "Found"].includes(initialFilter) ? initialFilter : "All"
  );

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // 2. FETCH ITEMS FROM BACKEND
  useEffect(() => {
    const fetchItems = async () => {
      setLoading(true);
      setMessage("");

      try {
        const query = filter === "All" ? "" : `?type=${filter}`;

        const response = await fetch(
          `${API_BASE_URL}/api/items${query}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch items.");
        }

        setItems(data.items || []);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, [filter]);

  // 3. ITEMS PAGE UI
  return (
    <div className="items-page">
      <header className="items-header">
        <Link to="/" className="auth-logo">
          <span>LF</span>
          Campus Lost & Found
        </Link>

        <Link to="/dashboard" className="items-dashboard-link">
          My Dashboard
        </Link>
      </header>

      <main className="items-container">
        <section className="items-heading">
          <h1>Lost & Found Items</h1>
          <p>Browse items reported by students of BUIT Bhopal.</p>
        </section>

        {/* 4. LOST AND FOUND FILTERS */}
        <div className="items-filters">
          {["All", "Lost", "Found"].map((type) => (
            <button
              key={type}
              className={filter === type ? "active-filter" : ""}
              onClick={() => setFilter(type)}
            >
              {type}
            </button>
          ))}
        </div>

        {/* 5. DISPLAY ITEMS */}
        {loading ? (
          <p className="items-message">Loading items...</p>
        ) : message ? (
          <p className="items-message">{message}</p>
        ) : items.length === 0 ? (
          <p className="items-message">No items found.</p>
        ) : (
          <div className="items-grid">
            {items.map((item) => (
              <article className="public-item-card" key={item._id}>
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="public-item-image"
                  />
                ) : (
                  <div className="public-item-placeholder">
                    No Image Available
                  </div>
                )}

                <div className="public-item-content">
                  <span
                    className={`item-type-badge ${item.type.toLowerCase()}`}
                  >
                    {item.type}
                  </span>

                  <h3>{item.title}</h3>

                  <p>{item.category}</p>
                  <p>Location: {item.location}</p>

                  <Link
                    to={`/item/${item._id}`}
                    className="item-details-link"
                  >
                    View Details →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Items;
