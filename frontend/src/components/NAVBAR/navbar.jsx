
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "./navbar.css";

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [isLoggedIn, setIsLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  // Check login status
  useEffect(() => {
    setIsLoggedIn(!!localStorage.getItem("token"));
  }, [location]);

  // Update search from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearch(params.get("search") || "");
  }, [location.search]);

  // Close sidebar after navigation
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Prevent background scrolling
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  // Close sidebar using Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Search functionality
  const handleSearch = (e) => {
    const value = e.target.value;

    setSearch(value);

    navigate(
      value.trim()
        ? `/products?search=${encodeURIComponent(value)}`
        : "/products",
      { replace: true }
    );
  };

  const submitSearch = (e) => {
    e.preventDefault();

    navigate(
      search.trim()
        ? `/products?search=${encodeURIComponent(search)}`
        : "/products"
    );
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <>
      {/* MAIN NAVBAR */}
      <nav className="navbar">

        {/* LOGO */}
        <h3 id="logo">ShopEasy</h3>

        {/* SEARCH BAR */}
        <form className="search-box" onSubmit={submitSearch}>
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={handleSearch}
          />

          <button type="submit">
            Search
          </button>
        </form>

        {/* DESKTOP LINKS */}
        <div className="navbar-links">

          <NavLink to="/" end>HOME</NavLink>

          <NavLink to="/products">PRODUCTS</NavLink>

          <NavLink to="/category">CATEGORIES</NavLink>

          <NavLink to="/cart">CART</NavLink>

          {isLoggedIn ? (
            <>
              <NavLink to="/profile">MY PROFILE</NavLink>
              <NavLink to="/orders">MY ORDERS</NavLink>
            </>
          ) : (
            <NavLink to="/auth">LOGIN / REGISTER</NavLink>
          )}

          <NavLink to="/help">HELP</NavLink>

        </div>

        {/* HAMBURGER BUTTON */}
        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

      </nav>

      {/* SIDEBAR OVERLAY */}
      <div
        className={`sidebar-overlay ${menuOpen ? "show" : ""}`}
        onClick={closeMenu}
        aria-hidden="true"
      />

      {/* SIDEBAR */}
      <aside
        className={`nav-sidebar ${menuOpen ? "open" : ""}`}
        aria-hidden={!menuOpen}
      >

        {/* SIDEBAR HEADER */}
        <div className="sidebar-header">

          <h3>ShopEasy</h3>

          <button
            type="button"
            className="sidebar-close"
            onClick={closeMenu}
            aria-label="Close navigation menu"
          >
            ×
          </button>

        </div>

        {/* SIDEBAR LINKS */}
        <div className="sidebar-links">

          <NavLink to="/" end onClick={closeMenu}>
            HOME
          </NavLink>

          <NavLink to="/products" onClick={closeMenu}>
            PRODUCTS
          </NavLink>

          <NavLink to="/category" onClick={closeMenu}>
            CATEGORIES
          </NavLink>

          <NavLink to="/cart" onClick={closeMenu}>
            CART
          </NavLink>

          {isLoggedIn ? (
            <>
              <NavLink to="/profile" onClick={closeMenu}>
                MY PROFILE
              </NavLink>

              <NavLink to="/orders" onClick={closeMenu}>
                MY ORDERS
              </NavLink>
            </>
          ) : (
            <NavLink to="/auth" onClick={closeMenu}>
              LOGIN / REGISTER
            </NavLink>
          )}

          <NavLink to="/help" onClick={closeMenu}>
            HELP
          </NavLink>

        </div>

      </aside>
    </>
  );
}
