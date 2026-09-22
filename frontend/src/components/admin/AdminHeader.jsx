import {
  Search,
  Bell,
  UserCircle,
} from "lucide-react";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  getAdminUnreadNotificationCount
} from "../../services/api";

import "./AdminHeader.css";

function AdminHeader() {
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
  async function loadUnreadCount() {
    try {
      const count =
        await getAdminUnreadNotificationCount();

      setUnreadCount(count);
    } catch (error) {
      console.error(
        "Failed to load unread notifications:",
        error
      );
    }
  }

  loadUnreadCount();

  const interval = setInterval(
    loadUnreadCount,
    15000
  );

  window.addEventListener(
    "adminNotificationsChanged",
    loadUnreadCount
  );

  return () => {
    clearInterval(interval);

    window.removeEventListener(
      "adminNotificationsChanged",
      loadUnreadCount
    );
  };
}, []);

function handleSearch(event) {
  event.preventDefault();

  const query = search.trim();

  if (!query) return;

  navigate(`/admin/products?search=${encodeURIComponent(query)}`);
}

  return (
    <header className="admin-header">

      {/* SEARCH */}
      <form
        className="admin-search"
        onSubmit={handleSearch}
      >
        <Search size={18} />

        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
        />
      </form>


      <div className="admin-header-right">

        {/* NOTIFICATIONS */}
        <button
            className="notification-btn"
            onClick={() => navigate("/admin/notifications")}
            title="Notifications"
          >
            <Bell size={20} />

            {unreadCount > 0 && (
              <span className="notification-badge">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>


        {/* ADMIN PROFILE */}
        <button
          className="admin-profile"
          onClick={() => navigate("/admin/settings")}
          title="Admin Settings"
        >
          <UserCircle size={36} />

          <div>
            <strong>Admin</strong>
            <span>Administrator</span>
          </div>
        </button>

      </div>

    </header>
  );
}

export default AdminHeader;