import { useEffect, useState } from "react";
import { ArrowLeft, Bell, Megaphone, Moon } from "lucide-react";
import { Link } from "react-router-dom";

import Header from "../../components/customer/Header";
import BottomNav from "../../components/customer/BottomNav";
import { updateNotificationSettings } from "../../services/api";

import "./AppSettings.css";

function AppSettings() {
  const [orderNotifications, setOrderNotifications] = useState(true);
  const [promoNotifications, setPromoNotifications] = useState(true);
  const [notificationSound, setNotificationSound] = useState(true);

  useEffect(() => {
    const savedSettings = localStorage.getItem(
      "ladhibread_settings"
    );

    if (savedSettings) {
      const settings = JSON.parse(savedSettings);

      setOrderNotifications(
        settings.orderNotifications ?? true
      );

      setPromoNotifications(
        settings.promoNotifications ?? true
      );

      setNotificationSound(
        settings.notificationSound ?? true
      );
    }
  }, []);

 async function saveSettings(order, promo, sound = notificationSound) {
  try {
    await updateNotificationSettings(
      order,
      promo
    );

    localStorage.setItem(
      "ladhibread_settings",
      JSON.stringify({
        orderNotifications: order,
        promoNotifications: promo,
         notificationSound: sound,
      })
    );
  } catch (error) {
    console.error(
      "Failed to update notification settings:",
      error
    );

    alert(error.message);
  }
}

  function handleOrderNotifications() {
    const newValue = !orderNotifications;

    setOrderNotifications(newValue);

    saveSettings(
      newValue,
      promoNotifications,
      notificationSound
    );
  }

  function handlePromoNotifications() {
    const newValue = !promoNotifications;

    setPromoNotifications(newValue);

    saveSettings(
      orderNotifications,
      newValue,
      notificationSound
    );
  }

  function handleNotificationSound() {
    const newValue = !notificationSound;

    setNotificationSound(newValue);

    localStorage.setItem(
      "ladhibread_settings",
      JSON.stringify({
        orderNotifications,
        promoNotifications,
        notificationSound: newValue,
      })
    );
  }

  return (
    <div className="app-settings-page">
      <Header />

      <main className="app-settings-content">

        <Link
          to="/profile"
          className="app-settings-back"
        >
          <ArrowLeft size={18} />
          Back to Profile
        </Link>

        <section className="app-settings-heading">

          <div className="app-settings-icon">
            <Bell size={25} />
          </div>

          <div>
            <p>PREFERENCES</p>

            <h1>App Settings</h1>

            <span>
              Manage your notification preferences.
            </span>
          </div>

        </section>

        <section className="settings-card">

          <div className="settings-item">

            <div className="settings-item-icon">
              <Bell size={19} />
            </div>

            <div className="settings-item-text">
              <strong>Order Notifications</strong>

              <span>
                Get updates about your orders and deliveries.
              </span>
            </div>

            <button
              className={`settings-toggle ${
                orderNotifications ? "active" : ""
              }`}
              onClick={handleOrderNotifications}
              aria-label="Toggle order notifications"
            >
              <span></span>
            </button>

          </div>

          <div className="settings-divider"></div>

          <div className="settings-item">

            <div className="settings-item-icon">
              <Megaphone size={19} />
            </div>

            <div className="settings-item-text">
              <strong>Promotional Notifications</strong>

              <span>
                Receive updates about offers and new breads.
              </span>
            </div>

            <button
              className={`settings-toggle ${
                promoNotifications ? "active" : ""
              }`}
              onClick={handlePromoNotifications}
              aria-label="Toggle promotional notifications"
            >
              <span></span>
            </button>

          </div>

            <div className="settings-divider"></div>

              <div className="settings-item">

                <div className="settings-item-icon">
                  <Bell size={19} />
                </div>

                <div className="settings-item-text">
                  <strong>Notification Sound</strong>

                  <span>
                    Play a sound when you receive a new notification.
                  </span>
                </div>

                <button
                  className={`settings-toggle ${
                    notificationSound ? "active" : ""
                  }`}
                  onClick={handleNotificationSound}
                  aria-label="Toggle notification sound"
                >
                  <span></span>
                </button>

              </div>

        </section>

      </main>

      <BottomNav />

    </div>
  );
}

export default AppSettings;