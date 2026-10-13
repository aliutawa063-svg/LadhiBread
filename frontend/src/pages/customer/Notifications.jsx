import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Bell,
  CheckCheck,
  Package,
  CreditCard,
  Truck,
  Megaphone,
  Trash2,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import Header from "../../components/customer/Header";
import BottomNav from "../../components/customer/BottomNav";

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "../../services/api";

import "./Notifications.css";

function Notifications() {
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);


  async function loadNotifications() {
    try {
      setLoading(true);

      const data = await getNotifications();
        setNotifications(data);

    } catch (error) {
      console.error(
        "Failed to load notifications:",
        error
      );
    } finally {
      setLoading(false);
    }
  }


  useEffect(() => {
      loadNotifications();

      const interval = setInterval(() => {
        loadNotifications();
      }, 10000
    );

      return () => clearInterval(interval);
    }, []);

  async function handleMarkAsRead(notification) {
  try {
    if (!notification.is_read) {
      await markNotificationAsRead(notification.id);

      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id
            ? { ...item, is_read: true }
            : item
        )
      );

      window.dispatchEvent(
        new Event("ladhibread-notifications-updated")
      );
    }

    // Order notifications → order tracking
    if (
      notification.notification_type === "order" ||
      notification.notification_type === "order_status"
    ) {
      const match = notification.message.match(/order #(\d+)/i);

      if (match) {
        navigate(`/orders/${match[1]}`);
      }
    }
  } catch (error) {
    console.error(
      "Failed to mark notification as read:",
      error
    );
  }
}


  async function handleMarkAllAsRead() {
    try {
      await markAllNotificationsAsRead();

      setNotifications((current) =>
        current.map((item) => ({
          ...item,
          is_read: true,
        }))
      );
       window.dispatchEvent(
        new Event("ladhibread-notifications-updated")
        );

    } catch (error) {
      console.error(
        "Failed to mark all notifications as read:",
        error
      );
    }
  }


async function handleDelete(notificationId) {
  try {
    await deleteNotification(notificationId);

    setNotifications((current) =>
      current.filter(
        (notification) =>
          notification.id !== notificationId
      )
    );
     window.dispatchEvent(
        new Event("ladhibread-notifications-updated")
        );

  } catch (error) {
    console.error(
      "Failed to delete notification:",
      error
    );
  }
}

  function getNotificationIcon(type) {

    if (type === "payment") {
      return <CreditCard size={19} />;
    }

    if (type === "order_status") {
      return <Truck size={19} />;
    }

    if (type === "order") {
      return <Package size={19} />;
    }

    if (type === "promotion") {
      return <Megaphone size={19} />;
    }

    return <Bell size={19} />;
  }


  function formatDate(dateString) {
    const date = new Date(dateString);

    return date.toLocaleDateString(
      "en-NG",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  }


  const unreadCount = notifications.filter(
    (notification) => !notification.is_read
  ).length;


  return (
    <div className="notifications-page">

      <Header />


      <main className="notifications-content">

        <div className="notifications-top">

          <Link
            to="/home"
            className="notifications-back"
          >
            <ArrowLeft size={18} />
            Back
          </Link>


          {unreadCount > 0 && (
            <button
              className="mark-all-button"
              onClick={handleMarkAllAsRead}
            >
              <CheckCheck size={16} />
              Mark all as read
            </button>
          )}

        </div>


        <section className="notifications-heading">

          <div className="notifications-heading-icon">
            <Bell size={23} />
          </div>

          <div>
            <p>STAY UPDATED</p>

            <h1>Notifications</h1>

            <span>
              {unreadCount > 0
                ? `You have ${unreadCount} unread ${
                    unreadCount === 1
                      ? "notification"
                      : "notifications"
                  }.`
                : "You're all caught up! 🍞"}
            </span>
          </div>

        </section>


        {loading ? (

          <div className="notifications-message">
            <Bell size={24} />
            <p>Loading notifications...</p>
          </div>

        ) : notifications.length === 0 ? (

          <div className="notifications-empty">

            <div className="empty-bell">
              <Bell size={30} />
            </div>

            <h2>No notifications yet</h2>

            <p>
              We'll let you know when something
              important happens with your orders.
            </p>

            <Link to="/shop">
              Browse Fresh Bread
            </Link>

          </div>

        ) : (

          <section className="notifications-list">

            {notifications.map((notification) => (

              <div
                key={notification.id}
                className={
                  notification.is_read
                    ? "notification-card read"
                    : "notification-card unread"
                }
                onClick={() =>
                  handleMarkAsRead(notification)
                }
              >

                <div className="notification-icon">
                  {getNotificationIcon(
                    notification.notification_type
                  )}
                </div>


                <div className="notification-content">

                  <div className="notification-title-row">

                    <h3>
                      {notification.title}
                    </h3>

                    {!notification.is_read && (
                      <span className="unread-dot"></span>
                    )}

                  </div>


                  <p>
                    {notification.message}
                  </p>


                  <span className="notification-date">
                    {formatDate(
                      notification.created_at
                    )}
                  </span>

                </div>


               <button
  className="notification-delete-button"
  onClick={(event) => {
    event.stopPropagation();
    handleDelete(notification.id);
  }}
  aria-label="Delete notification"
>
  <Trash2 size={17} />
</button>

              </div>

            ))}

          </section>

        )}

      </main>


      <BottomNav />

    </div>
  );
}


export default Notifications;
