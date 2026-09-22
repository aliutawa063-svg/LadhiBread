
import { ShoppingCart, Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getUnreadNotificationCount } from "../../services/api";
import { useCart } from "../../context/CartContext";

import "./Header.css";

function Header() {
  const { cartCount } = useCart();

  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
  async function loadUnreadCount() {
    const token = localStorage.getItem("ladhibread_token");

    if (!token) {
      setUnreadCount(0);
      return;
    }

    try {
      const data = await getUnreadNotificationCount();
      setUnreadCount(data.unread_count);
    } catch (error) {
      console.error(
        "Failed to load notification count:",
        error
      );
    }
  }

  loadUnreadCount();

  function handleNotificationUpdate() {
    loadUnreadCount();
  }

  window.addEventListener(
    "ladhibread-notifications-updated",
    handleNotificationUpdate
  );

  return () => {
    window.removeEventListener(
      "ladhibread-notifications-updated",
      handleNotificationUpdate
    );
  };
}, []);

  return (
    <header className="header">

      <Link to="/" className="brand">
        <div className="brand-logo">
          🍞
        </div>

        <span>LadhiBread</span>
      </Link>


      <div className="header-actions">

        {/* Notification */}
        <Link
          to="/notifications"
          className="notification-button"
          aria-label="Notifications"
        >
          <Bell size={22} />

          {unreadCount > 0 && (
            <span className="notification-count">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Link>


        {/* Cart */}
        <Link
          to="/cart"
          className="cart-button"
          aria-label="Shopping cart"
        >
          <ShoppingCart size={23} />

          {cartCount > 0 && (
            <span className="cart-count">
              {cartCount > 9 ? "9+" : cartCount}
            </span>
          )}
        </Link>

      </div>

    </header>
  );
}

export default Header;