
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../api";

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          `${API_BASE_URL}/api/auth/profile`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load profile.");
        }

        setUser(data.user);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container">
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-container">
          <p>{error}</p>
          <Link to="/dashboard">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <h1>My Profile</h1>
            <p>View your CampusFind account information.</p>
          </div>

          <Link to="/dashboard" className="dashboard-action-btn">
            Back to Dashboard
          </Link>
        </div>

        {user && (
          <section className="profile-card">
            <div className="profile-avatar">
              {user.fullName?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div className="profile-details">
              <h2>{user.fullName}</h2>
              <p>Student Account</p>

              <div className="profile-info-grid">
                <div className="profile-info-item">
                  <span>Full Name</span>
                  <strong>{user.fullName || "Not available"}</strong>
                </div>

                <div className="profile-info-item">
                  <span>Email Address</span>
                  <strong>{user.email || "Not available"}</strong>
                </div>

                <div className="profile-info-item">
                  <span>Enrollment Number</span>
                  <strong>{user.enrollmentNumber || "Not available"}</strong>
                </div>

                <div className="profile-info-item">
                  <span>Department</span>
                  <strong>{user.department || "Not available"}</strong>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default Profile;
