import { useEffect, useState } from "react";
import {
  Bell,
  Send,
  Users,
  Megaphone,
  Trash2,
  ShoppingCart,
  CreditCard,
  Package
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { sendPromotionNotification, getPromotionRecipientCount,
   getAdminNotifications, markAdminNotificationRead, deleteAdminNotification
} from "../../services/api";

import "./AdminNotifications.css";
const notificationSound = new Audio(
  "/sounds/notification.mp3"
);

function AdminNotifications() {

  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [recipientCount, setRecipientCount] = useState(0);
  const [showAllNotifications, setShowAllNotifications] = useState(false);

    useEffect(() => {
  async function loadAdminNotifications() {
    try {
     const data = await getAdminNotifications();

      setNotifications((current) => {
        const oldUnread = current.filter(
          (item) => !item.is_read
        ).length;

        const newUnread = data.filter(
          (item) => !item.is_read
        ).length;

        const soundEnabled =
          localStorage.getItem(
            "ladhibread_admin_notification_sound"
          ) !== "off";

        if (newUnread > oldUnread && soundEnabled) {
          notificationSound.currentTime = 0;
          notificationSound.play().catch(() => {});
        }

        return data;
      });
    } catch (error) {
      console.error(
        "Failed to load admin notifications:",
        error
      );
    } finally {
      setNotificationsLoading(false);
    }
  }

  loadAdminNotifications();

  const interval = setInterval(
    loadAdminNotifications,
    5000
  );

  return () => clearInterval(interval);
}, []);

    useEffect(() => {
    async function loadRecipientCount() {
        try {
            const data = await getPromotionRecipientCount();
            setRecipientCount(data.recipients);
        } catch (error) {
            console.error(
            "Failed to load recipient count:",
            error
        );
        }
    }

    loadRecipientCount();
    }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!title.trim() || !message.trim()) {
      setError("Please fill in both fields.");
      setSuccess("");
      return;
    }

    try {
      setSending(true);
      setSuccess("");
      setError("");

      const data = await sendPromotionNotification(
        title.trim(),
        message.trim()
      );

      setSuccess(
        `Notification sent successfully to ${data.recipients} customer${
          data.recipients === 1 ? "" : "s"
        }.`
      );

      setTitle("");
      setMessage("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

 async function handleNotificationClick(notification) {
  try {
    // Mark unread notification as read
    if (!notification.is_read) {
      await markAdminNotificationRead(notification.id);

      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id
            ? { ...item, is_read: true }
            : item
        )
      );

      window.dispatchEvent(
        new Event("adminNotificationsChanged")
      );
    }

    // Navigate based on notification type
    if (notification.notification_type === "new_order") {
      navigate(`/admin/orders/${notification.reference_id}`);
    } else if (
      notification.notification_type === "payment"
    ) {
      navigate(`/admin/payments/${notification.reference_id}`);
    } else if (
      notification.notification_type === "low_stock"
    ) {
      navigate(
        `/admin/products/edit/${notification.reference_id}`
      );
    }
  } catch (error) {
    console.error(
      "Failed to mark notification as read:",
      error
    );
  }
}

async function handleMarkAsRead(notificationId) {
  try {
    await markAdminNotificationRead(notificationId);

    setNotifications((current) =>
      current.map((notification) =>
        notification.id === notificationId
          ? { ...notification, is_read: true }
          : notification
      )
    );
    window.dispatchEvent(
  new Event("adminNotificationsChanged")
);
  } catch (error) {
    console.error(
      "Failed to mark notification as read:",
      error
    );
  }
}

async function handleDeleteNotification(notificationId) {
  try {
    await deleteAdminNotification(notificationId);

    setNotifications((current) =>
      current.filter(
        (notification) =>
          notification.id !== notificationId
      )
    );
    window.dispatchEvent(
  new Event("adminNotificationsChanged")
);
  } catch (error) {
    console.error(
      "Failed to delete notification:",
      error
    );
  }
}

  return (
    <div className="admin-notifications-page">

      <main className="admin-notifications-content">

        <section className="admin-notifications-heading">
          <div className="admin-notifications-icon">
            <Bell size={25} />
          </div>
          

          <div>
            <p>COMMUNICATION</p>
            <h1>Notifications</h1>
            <span>
  Monitor store alerts and send announcements to your customers.
</span>
          </div>
        </section>
        <section className="admin-notification-card">
  <div className="admin-notification-card-header">
    <div>
      <h2>Received Notifications</h2>
      <p>
        Alerts about orders, payments, and store activity.
      </p>
    </div>

    <div className="admin-notification-card-icon">
      <Bell size={21} />
    </div>
  </div>

  {notificationsLoading ? (
    <p>Loading notifications...</p>
  ) : notifications.length === 0 ? (
    <p>No notifications yet.</p>
  ) : (
   <div className="admin-received-notifications">
  {(showAllNotifications
  ? notifications
  : notifications.slice(0, 3)
).map((notification) => (
    <div
      key={notification.id}
      className={`admin-received-notification ${
  notification.is_read ? "read" : "unread"
} ${notification.notification_type}`}
 onClick={() => handleNotificationClick(notification)}
    >
     <div className="admin-received-notification-icon">
  {notification.notification_type === "new_order" ? (
    <ShoppingCart size={18} />
  ) : notification.notification_type === "payment" ? (
    <CreditCard size={18} />
  ) : notification.notification_type === "low_stock" ? (
    <Package size={18} />
  ) : (
    <Bell size={18} />
  )}
</div>

      <div className="admin-received-notification-content">
        {!notification.is_read && (
  <span className="admin-unread-label">
    NEW
  </span>
)}
        <strong>{notification.title}</strong>

        <p>{notification.message}</p>

        <span>
          {new Date(
            notification.created_at
          ).toLocaleString()}
        </span>

        <div className="admin-notification-actions">
          {!notification.is_read && (
            <button
              type="button"
              className="admin-mark-read-button"
              onClick={(event) => {
  event.stopPropagation();
  handleMarkAsRead(notification.id);
}}
            >
              Mark as read
            </button>
          )}

          <button
            type="button"
            className="admin-delete-notification-button"
            onClick={(event) => {
  event.stopPropagation();
  handleDeleteNotification(notification.id);
}}
          >
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      </div>
      </div>
   ))}
   </div>
  )}
  {notifications.length > 3 && (
  <button
    type="button"
    className="admin-view-more-button"
    onClick={() =>
      setShowAllNotifications((current) => !current)
    }
  >
    {showAllNotifications
      ? "Show Less"
      : `View More (${notifications.length - 3})`}
  </button>
)}
</section>


        <section className="admin-notification-card">

          <div className="admin-notification-card-header">
            <div>
              <h2>Send Promotion</h2>

              <p>
                Customers with promotional notifications enabled
                will receive this message.
              </p>
            </div>

            <div className="admin-notification-card-icon">
              <Megaphone size={21} />
            </div>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="admin-form-group">
              <label htmlFor="notification-title">
                Notification Title
              </label>

              <input
                id="notification-title"
                type="text"
                placeholder="e.g. Fresh Bread Alert 🍞"
                value={title}
                onChange={(event) =>
                  setTitle(event.target.value)
                }
                maxLength={100}
              />
            </div>

            <div className="admin-form-group">
              <label htmlFor="notification-message">
                Message
              </label>

              <textarea
                id="notification-message"
                placeholder="Write your announcement here..."
                value={message}
                onChange={(event) =>
                  setMessage(event.target.value)
                }
                rows={5}
                maxLength={500}
              />
            </div>

            <div className="admin-notification-info">
              <Users size={17} />

             <span>
                This notification will be sent to{" "}
                <strong>{recipientCount}</strong>{" "}
                active customer
                {recipientCount === 1 ? "" : "s"} with promotional
                notifications enabled.
                </span>
            </div>

            {error && (
              <div className="admin-notification-error">
                {error}
              </div>
            )}

            {success && (
              <div className="admin-notification-success">
                {success}
              </div>
            )}

            <button
              type="submit"
              className="admin-send-notification-button"
              disabled={sending}
            >
              <Send size={17} />

              {sending
                ? "Sending..."
                : "Send Notification"}
            </button>

          </form>
        </section>
        
      </main>

    </div>
  );
}

export default AdminNotifications;