
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../api';

function ReportItem() {
  // 1. MANAGE REPORT FORM DATA
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    location: '',
    itemDate: '',
    type: 'Lost'
  });

  // 2. MANAGE IMAGE AND FORM STATUS
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // 3. HANDLE FORM INPUT CHANGES
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // 4. HANDLE IMAGE SELECTION
  const handleImageChange = (e) => {
    setImage(e.target.files[0] || null);
  };

  // 5. SUBMIT LOST OR FOUND ITEM
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage('');

    const token = localStorage.getItem('token');

    if (!token) {
      navigate('/login');
      return;
    }

    setLoading(true);

    try {
      let imageUrl = '';

      // 6. UPLOAD IMAGE TO CLOUDINARY
      if (image) {
        const imageData = new FormData();
        imageData.append('image', image);

        const uploadResponse = await fetch(
          `${API_BASE_URL}/api/upload`,
          {
            method: 'POST',
            body: imageData
          }
        );

        const uploadResult = await uploadResponse.json();

        if (!uploadResponse.ok) {
          throw new Error(uploadResult.message || 'Image upload failed.');
        }

        imageUrl = uploadResult.imageUrl;
      }

      // 7. SAVE ITEM DETAILS IN MONGODB
      const response = await fetch(
        `${API_BASE_URL}/api/items`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            ...formData,
            image: imageUrl
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Item report failed.');
      }

      alert('Item reported successfully!');
      navigate('/dashboard');

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // 8. REPORT ITEM PAGE UI
  return (
    <div className="auth-page">
      <div className="auth-card report-card">

        <Link to="/dashboard" className="back-home">
          ← Back to Dashboard
        </Link>

        <div className="auth-heading">
          <h1>Report an Item</h1>
          <p>Provide details about your lost or found item.</p>
        </div>

        {message && (
          <div className="auth-message">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <div className="auth-field">
            <label>Report Type</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
            >
              <option value="Lost">Lost Item</option>
              <option value="Found">Found Item</option>
            </select>
          </div>

          <div className="auth-field">
            <label>Item Name</label>
            <input
              type="text"
              name="title"
              placeholder="Example: Black Backpack"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label>Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select Category</option>
              <option value="Bags">Bags</option>
              <option value="Electronics">Electronics</option>
              <option value="Documents">Documents / ID Cards</option>
              <option value="Accessories">Accessories</option>
              <option value="Books">Books / Stationery</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="auth-field">
            <label>Description</label>
            <textarea
              name="description"
              placeholder="Describe the item..."
              value={formData.description}
              onChange={handleChange}
              rows="4"
              required
            />
          </div>

          <div className="auth-field">
            <label>Location</label>
            <input
              type="text"
              name="location"
              placeholder="Where was it lost or found?"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label>Date</label>
            <input
              type="date"
              name="itemDate"
              value={formData.itemDate}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
              required
            />
          </div>

          <div className="auth-field">
            <label>Item Photo (Optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Submit Report'}
          </button>

        </form>
      </div>
    </div>
  );
}

export default ReportItem;
