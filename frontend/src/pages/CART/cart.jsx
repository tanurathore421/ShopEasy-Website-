import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./cart.css";

function Cart() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // GET USER ID FROM LOGIN TOKEN
  const getUserIdFromToken = () => {
    const token = localStorage.getItem("token");

    if (!token) return null;

    try {
      const payload = JSON.parse(
        atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
      );

      return payload.userId || null;
    } catch (error) {
      console.error("Unable to read user ID:", error);
      return null;
    }
  };

  // GET CURRENT USER'S CART KEY
  const getCartKey = () => {
    const userId = getUserIdFromToken();

    if (!userId) return null;

    return `cart_${userId}`;
  };

  // LOAD CURRENT USER'S CART
  useEffect(() => {
    try {
      const cartKey = getCartKey();

      if (!cartKey) {
        setCart([]);
        return;
      }

      const savedCart = JSON.parse(localStorage.getItem(cartKey) || "[]");

      setCart(Array.isArray(savedCart) ? savedCart : []);
    } catch (error) {
      console.error("Cart loading error:", error);
      setCart([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // SAVE CART TO LOCAL STORAGE
  const saveCart = (updatedCart) => {
    const cartKey = getCartKey();

    if (!cartKey) {
      alert("Please login before updating your cart.");
      navigate("/auth");
      return;
    }

    try {
      localStorage.setItem(cartKey, JSON.stringify(updatedCart));

      setCart(updatedCart);
    } catch (error) {
      console.error("Cart saving error:", error);
      alert("Unable to save your cart.");
    }
  };

  // INCREASE QUANTITY
  const increaseQuantity = (id) => {
    const updatedCart = cart.map((item) => {
      if (item._id === id) {
        return {
          ...item,
          quantity: Number(item.quantity || 1) + 1,
        };
      }

      return item;
    });

    saveCart(updatedCart);
  };

  // DECREASE QUANTITY
  const decreaseQuantity = (id) => {
    const updatedCart = cart
      .map((item) => {
        if (item._id === id) {
          return {
            ...item,
            quantity: Number(item.quantity || 1) - 1,
          };
        }

        return item;
      })
      .filter((item) => Number(item.quantity || 0) > 0);

    saveCart(updatedCart);
  };

  // REMOVE PRODUCT
  const removeFromCart = (id) => {
    const updatedCart = cart.filter((item) => item._id !== id);

    saveCart(updatedCart);
  };

  // BUY SINGLE PRODUCT
  const handleBuySingleProduct = (item) => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login before checkout.");
      navigate("/auth");
      return;
    }

    const userId = getUserIdFromToken();

    if (!userId) {
      alert("Invalid login session. Please login again.");
      navigate("/auth");
      return;
    }

    const singleProduct = [
      {
        ...item,
        quantity: Number(item.quantity || 1),
      },
    ];

    try {
      localStorage.setItem(`buynow_${userId}`, JSON.stringify(singleProduct));

      navigate("/checkout", {
        state: { mode: "buyNow" },
      });
    } catch (error) {
      console.error("Buy Now error:", error);
      alert("Unable to start checkout.");
    }
  };

  // TOTAL PRICE
  const totalPrice = cart.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 1),
    0,
  );

  // NORMAL CART CHECKOUT
  const handleCheckout = () => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login before checkout.");
      navigate("/auth");
      return;
    }

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    // Clear any previous Buy Now navigation state
    navigate("/checkout", {
      state: { mode: "cart" },
    });
  };

  // LOADING
  if (loading) {
    return (
      <div className="cart-page">
        <h2>Loading cart...</h2>
      </div>
    );
  }

  // CART UI
  return (
    <div className="cart-page">
      <h1>Product Cart</h1>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <h2>Cart is Empty</h2>

          <p>Please add some products.</p>

          <button onClick={() => navigate("/products")}>
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="cart-container">
          <div className="cart-products">
            {cart.map((item) => (
              <div className="cart-card" key={item._id}>
                <img src={item.image} alt={item.name} className="cart-image" />

               
<div className="cart-info">
  <h2>{item.name}</h2>

  <p className="cart-unit-price">
    Price: ₹{Number(item.price || 0).toFixed(2)}
  </p>

  <p className="cart-quantity-display">
    Quantity: {Number(item.quantity || 1)}
  </p>

  <p className="cart-subtotal">
    Subtotal: ₹
    {(
      Number(item.price || 0) *
      Number(item.quantity || 1)
    ).toFixed(2)}
  </p>

  <div className="quantity">
    <button
      onClick={() => decreaseQuantity(item._id)}
      disabled={Number(item.quantity || 1) <= 1}
      aria-label={`Decrease ${item.name} quantity`}
    >
      −
    </button>

    <span>{Number(item.quantity || 1)}</span>

    <button
      onClick={() => increaseQuantity(item._id)}
      aria-label={`Increase ${item.name} quantity`}
    >
      +
    </button>
  </div>

  <div className="cart-item-actions">
    <button
      className="buy-single-button"
      onClick={() => handleBuySingleProduct(item)}
    >
      Buy Now
    </button>

    <button
      className="remove-button"
      onClick={() => removeFromCart(item._id)}
    >
      Remove
    </button>
  </div>
</div>

              </div>
            ))}
          </div>

          <div className="cart-total">
            <h2>Order Summary</h2>

            <p>Total: ₹{totalPrice.toFixed(2)}</p>

            <button className="checkout-button" onClick={handleCheckout}>
              Proceed to Checkout
            </button>

            <button onClick={() => navigate("/products")}>
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;
