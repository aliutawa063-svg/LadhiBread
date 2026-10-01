
import { ShoppingCart, Bell } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getUnreadNotificationCount } from "../../services/api";
import { useCart } from "../../context/CartContext";

import "./Header.css";

function Header() {
  const { cartCount } = useCart();

  const [unreadCount, setUnreadCount] = useState(0);
  const [bellShaking, setBellShaking] = useState(false);

  useEffect(() => {
  let firstLoad = true;
  let previousUnreadCount = 0;

  const notificationSound = new Audio(
    "/sounds/notification.mp3"
  );

  async function loadUnreadCount() {
    const token = localStorage.getItem("ladhibread_token");

    if (!token) {
      setUnreadCount(0);
      return;
    }

    try {
      const data = await getUnreadNotificationCount();
      const newCount = data.unread_count;

      if (
        !firstLoad &&
        newCount > previousUnreadCount
      ) {
        setBellShaking(true);

        setTimeout(() => {
          setBellShaking(false);
        }, 800);

        const savedSettings = localStorage.getItem(
          "ladhibread_settings"
        );

        const settings = savedSettings
          ? JSON.parse(savedSettings)
          : {};

        const soundEnabled =
          settings.notificationSound ?? true;

        if (soundEnabled) {
          notificationSound.currentTime = 0;
          notificationSound.play().catch(() => {});
        }
      }

      previousUnreadCount = newCount;
      setUnreadCount(newCount);
      firstLoad = false;

    } catch (error) {
      console.error(
        "Failed to load notification count:",
        error
      );
    }
  }

  loadUnreadCount();

  const interval = setInterval(
    loadUnreadCount,
    5000
  );

  function handleNotificationUpdate() {
    loadUnreadCount();
  }

  window.addEventListener(
    "ladhibread-notifications-updated",
    handleNotificationUpdate
  );

  return () => {
    clearInterval(interval);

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
         className={`notification-button ${
          bellShaking ? "bell-shake" : ""
        }`}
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