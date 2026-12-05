import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./WholesalerDashboard.css";

const API = "https://shopeasy-website-2qdz.onrender.com/api/wholesaler";

const initialForm = {
  name: "",
  image: "",
  category: "",
  supplyPrice: "",
  stock: "",
  lowStockThreshold: "5",
};

function WholesalerDashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [section, setSection] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
  });

  const [products, setProducts] = useState([]);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: "",
    businessName: "",
    email: "",
    phone: "",
    address: "",
    gstNumber: "",
  });

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const loadDashboard = async () => {
    try {
      const response = await fetch(`${API}/dashboard`, { headers });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Dashboard error");
      }

      setStats(data.stats);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadProducts = async () => {
    try {
      const response = await fetch(`${API}/products`, { headers });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Products error");
      }

      setProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadProfile = async () => {
    try {
      const response = await fetch(`${API}/profile`, { headers });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile error");
      }

      setProfile(data.profile);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    loadDashboard();
    loadProducts();
    loadProfile();
  }, []);

  const changeSection = (value) => {
    setSection(value);
    setMenuOpen(false);
    setMessage("");
    setError("");
  };

  const handleEditProfile = () => {
    setProfileForm({
      name: profile?.name || "",
      businessName: profile?.businessName || "",
      email: profile?.email || "",
      phone: profile?.phone || "",
      address: profile?.address || "",
      gstNumber: profile?.gstNumber || "",
    });

    setIsEditingProfile(true);
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API}/profile`, {
        method: "PUT",
        headers,
        body: JSON.stringify(profileForm),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed");
      }

      setProfile(data.profile || profileForm);
      setIsEditingProfile(false);
      setMessage(data.message || "Profile updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/products`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          ...form,
          supplyPrice: Number(form.supplyPrice),
          stock: Number(form.stock),
          lowStockThreshold: Number(form.lowStockThreshold),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Product submission failed");
      }

      setMessage(data.message || "Product submitted successfully!");
      setForm(initialForm);

      await loadProducts();
      await loadDashboard();

      setSection("products");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    window.dispatchEvent(new Event("login"));
    navigate("/login");
  };

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: "📊" },
    { id: "add", label: "Add Product", icon: "➕" },
    { id: "products", label: "My Products", icon: "📦" },
    { id: "profile", label: "My Profile", icon: "👤" },
  ];

  const headings = {
    dashboard: "Dashboard",
    add: "Submit New Product",
    products: "My Products",
    profile: "My Profile",
  };

  return (
    <div className="wholesaler-layout">

      {/* SIDEBAR */}
      <aside
        className={`wholesaler-sidebar ${
          menuOpen ? "menu-open" : ""
        }`}
      >
        <div className="wholesaler-brand">
          <h2>ShopEasy</h2>
          <p>Supplier Portal</p>
        </div>

        {/* MOBILE CLOSE BUTTON */}
        <button
          type="button"
          className="sidebar-close-btn"
          onClick={() => setMenuOpen(false)}
          aria-label="Close sidebar"
        >
          ×
        </button>

        <nav>
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={section === item.id ? "active" : ""}
              onClick={() => changeSection(item.id)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <button className="wholesaler-logout" onClick={logout}>
          🚪 Logout
        </button>
      </aside>

      {/* OVERLAY */}
      {menuOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation menu"
        />
      )}

      {/* MAIN CONTENT */}
      <main className="wholesaler-main">

        {/* HEADER */}
        <header className="wholesaler-header">
          <div className="header-left">

            <button
              type="button"
              className="hamburger-btn"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? "✕" : "☰"}
            </button>

            <div>
              <h1>{headings[section]}</h1>
              <p>Manage your product supply to ShopEasy</p>
            </div>
          </div>

          <span className="supplier-badge">WHOLESALER</span>
        </header>

        {message && (
          <div className="supplier-success">{message}</div>
        )}

        {error && (
          <div className="supplier-error">{error}</div>
        )}

        {/* DASHBOARD */}
        {section === "dashboard" && (
          <section>
            <div className="supplier-stat-grid">
              <div className="supplier-stat">
                <span>Total Products</span>
                <strong>{stats.total}</strong>
              </div>

              <div className="supplier-stat">
                <span>Pending Approval</span>
                <strong>{stats.pending}</strong>
              </div>

              <div className="supplier-stat">
                <span>Approved Products</span>
                <strong>{stats.approved}</strong>
              </div>

              <div className="supplier-stat">
                <span>Rejected Products</span>
                <strong>{stats.rejected}</strong>
              </div>
            </div>

            <div className="supplier-welcome">
              <h2>Welcome, {profile?.name || "Wholesaler"}!</h2>

              <p>
                Submit your products for admin review. Once approved,
                they can be published in the customer store.
              </p>

              <button onClick={() => changeSection("add")}>
                + Submit Product
              </button>
            </div>
          </section>
        )}

        {/* ADD PRODUCT */}
        {section === "add" && (
          <section className="supplier-panel">
            <h2>Product Information</h2>

            <form onSubmit={handleSubmit} className="supplier-form">
              <label>Product Name</label>
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Enter product name"
              />

              <label>Product Image URL</label>
              <input
                required
                type="url"
                value={form.image}
                onChange={(e) =>
                  setForm({ ...form, image: e.target.value })
                }
                placeholder="https://example.com/image.jpg"
              />

              <label>Category</label>
              <input
                required
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                placeholder="Enter category"
              />

              <label>Supply Price (₹)</label>
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={form.supplyPrice}
                onChange={(e) =>
                  setForm({ ...form, supplyPrice: e.target.value })
                }
                placeholder="Your supply price"
              />

              <label>Available Stock</label>
              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(e) =>
                  setForm({ ...form, stock: e.target.value })
                }
                placeholder="Available quantity"
              />

              <label>Low Stock Alert Quantity</label>
              <input
                type="number"
                min="0"
                step="1"
                value={form.lowStockThreshold}
                onChange={(e) =>
                  setForm({
                    ...form,
                    lowStockThreshold: e.target.value,
                  })
                }
              />

              <button type="submit" disabled={loading}>
                {loading ? "Submitting..." : "Submit for Approval"}
              </button>
            </form>
          </section>
        )}

        {/* MY PRODUCTS */}
        {section === "products" && (
          <section className="supplier-panel">
            <h2>Submitted Products</h2>

            {products.length === 0 ? (
              <p>You have not submitted any products yet.</p>
            ) : (
              <div className="supplier-product-list">
                {products.map((product) => (
                  <article
                    className="supplier-product"
                    key={product._id}
                  >
                    <img src={product.image} alt={product.name} />

                    <div className="supplier-product-info">
                      <h3>{product.name}</h3>
                      <p>Category: {product.category}</p>
                      <p>Supply Price: ₹{product.supplyPrice}</p>
                      <p>Stock: {product.stock}</p>

                      <span
                        className={`supplier-status ${product.approvalStatus}`}
                      >
                        {product.approvalStatus}
                      </span>

                      {product.rejectionReason && (
                        <p>Reason: {product.rejectionReason}</p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* MY PROFILE */}
        {section === "profile" && (
          <section className="supplier-panel">
            <div className="profile-heading">
              <h2>Business Profile</h2>

              {!isEditingProfile && profile && (
                <button
                  className="edit-profile-btn"
                  onClick={handleEditProfile}
                >
                  ✎ Edit Profile
                </button>
              )}
            </div>

            {profile ? (
              isEditingProfile ? (
                <form
                  className="supplier-form profile-edit-form"
                  onSubmit={handleProfileSubmit}
                >
                  <label>Full Name</label>
                  <input
                    required
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        name: e.target.value,
                      })
                    }
                  />

                  <label>Business Name</label>
                  <input
                    value={profileForm.businessName}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        businessName: e.target.value,
                      })
                    }
                  />

                  <label>Email</label>
                  <input
                    type="email"
                    required
                    value={profileForm.email}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        email: e.target.value,
                      })
                    }
                  />

                  <label>Phone</label>
                  <input
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        phone: e.target.value,
                      })
                    }
                  />

                  <label>Address</label>
                  <textarea
                    value={profileForm.address}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        address: e.target.value,
                      })
                    }
                  />

                  <label>GST Number</label>
                  <input
                    value={profileForm.gstNumber}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        gstNumber: e.target.value,
                      })
                    }
                  />

                  <div className="profile-action-buttons">
                    <button type="submit" disabled={loading}>
                      {loading ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      className="cancel-profile-btn"
                      onClick={() => setIsEditingProfile(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="supplier-profile">
                  <p>
                    <strong>Name:</strong> {profile.name}
                  </p>

                  <p>
                    <strong>Business:</strong>{" "}
                    {profile.businessName || "Not provided"}
                  </p>

                  <p>
                    <strong>Email:</strong> {profile.email}
                  </p>

                  <p>
                    <strong>Phone:</strong> {profile.phone}
                  </p>

                  <p>
                    <strong>Address:</strong> {profile.address}
                  </p>

                  <p>
                    <strong>GST:</strong>{" "}
                    {profile.gstNumber || "Not provided"}
                  </p>
                </div>
              )
            ) : (
              <p>Loading profile...</p>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default WholesalerDashboard;