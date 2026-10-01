import {useEffect, useState } from "react";
import {
  User,
  Store,
  Bell,
  Lock,
  Save,
  Eye,
  EyeOff,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  getAdminProfile,
  updateAdminProfile,
  getStoreSettings,
  updateStoreSettings,
  getAdminNotificationSettings,
  updateAdminNotificationSettings,
  changeAdminPassword,
} from "../../services/api";

import "./AdminSettings.css";

function AdminSettings() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
  name: "",
  email: "",
  phone: "",
});


  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [notifications, setNotifications] = useState({
    newOrders: true,
    lowStock: true,
    payments: true,
  });
  const [notificationSound, setNotificationSound] = useState(true);
  const [store, setStore] = useState({
    store_name: "",
    phone: "",
    address: "",
    description: "",
    delivery_fee: 500,
  });
const [passwords, setPasswords] = useState({
  current: "",
  new: "",
});
const [showCurrentPassword, setShowCurrentPassword] =
  useState(false);

const [showNewPassword, setShowNewPassword] =
  useState(false);

const [passwordMessage, setPasswordMessage] = useState("");
const [passwordError, setPasswordError] = useState("");
const [changingPassword, setChangingPassword] = useState(false);
const [storeMessage, setStoreMessage] = useState("");
const [storeError, setStoreError] = useState("");
const [savingStore, setSavingStore] = useState(false);
const [notificationMessage, setNotificationMessage] = useState("");
const [notificationError, setNotificationError] = useState("");
const [savingNotifications, setSavingNotifications] = useState(false);

useEffect(() => {
  loadAdminProfile();
  loadStoreSettings();
  loadAdminNotifications();
}, []);

async function loadAdminProfile() {
  try {
    const data = await getAdminProfile();

    setProfile({
      name: data.name || "",
      email: data.email || "",
      phone: data.phone || "",
    });
  } catch (error) {
    setProfileError(error.message);
  }
}

async function loadStoreSettings() {
  try {
    const data = await getStoreSettings();

    setStore({
      store_name: data.store_name || "",
      phone: data.phone || "",
      address: data.address || "",
      description: data.description || "",
      delivery_fee: data.delivery_fee ?? 500,
    });
  } catch (error) {
    setStoreError(error.message);
  }
}
async function loadAdminNotifications() {
  try {
    const data = await getAdminNotificationSettings();

    setNotifications({
      newOrders: data.newOrders,
      lowStock: data.lowStock,
      payments: data.payments,
    });
      const savedSound = localStorage.getItem(
    "ladhibread_admin_notification_sound"
  );

    setNotificationSound(
      savedSound !== "off"
    );
  } catch (error) {
    setNotificationError(error.message);
  }
}

  return (
    <div className="admin-settings">

      <div className="settings-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your LadhiBread admin settings.</p>
        </div>
      </div>

      {/* ADMIN PROFILE */}

      <div className="settings-card">

        <div className="settings-card-heading">
          <div className="settings-icon">
            <User size={19} />
          </div>

          <div>
            <h2>Admin Profile</h2>
            <p>Manage your administrator information.</p>
          </div>
        </div>

        <div className="settings-form-grid">

          <div className="settings-field">
            <label>Full Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    name: e.target.value,
                  })
                }
              />
          </div>

          <div className="settings-field">
            <label>Email Address</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  email: e.target.value,
                })
              }
            />
          </div>

          <div className="settings-field">
            <label>Phone Number</label>
            <input
              type="tel"
              value={profile.phone}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  phone: e.target.value,
                })
              }
            />
          </div>

        </div>

       <button
          className="settings-save-btn"
          disabled={savingProfile}
          onClick={async () => {
            try {
              setSavingProfile(true);
              setProfileMessage("");
              setProfileError("");

              await updateAdminProfile(profile);

              setProfileMessage("Profile updated successfully!");
            } catch (error) {
              setProfileError(error.message);
            } finally {
              setSavingProfile(false);
            }
          }}
        >
          <Save size={16} />
          Save Profile
        </button>
        {profileMessage && (
          <p className="settings-success">
            {profileMessage}
          </p>
        )}

        {profileError && (
          <p className="settings-error">
            {profileError}
          </p>
        )}

      </div>

      {/* STORE INFORMATION */}

      <div className="settings-card">

        <div className="settings-card-heading">
          <div className="settings-icon">
            <Store size={19} />
          </div>

          <div>
            <h2>Store Information</h2>
            <p>Update information customers see about your bakery.</p>
          </div>
        </div>

        <div className="settings-form-grid">

          <div className="settings-field">
            <label>Store Name</label>
            <input
  type="text"
  value={store.store_name}
  onChange={(e) =>
    setStore({
      ...store,
      store_name: e.target.value,
    })
  }
/>
          </div>

          <div className="settings-field">
            <label>Phone Number</label>
            <input
  type="tel"
  value={store.phone}
  onChange={(e) =>
    setStore({
      ...store,
      phone: e.target.value,
    })
  }
/>
          </div>

          <div className="settings-field full">
            <label>Store Address</label>
            <input
  type="text"
  value={store.address}
  onChange={(e) =>
    setStore({
      ...store,
      address: e.target.value,
    })
  }
/>
          </div>

          <div className="settings-field">
            <label>Home Delivery Fee (₦)</label>

            <input
              type="number"
              min="0"
              value={store.delivery_fee}
              onChange={(e) =>
                setStore({
                  ...store,
                  delivery_fee: Number(e.target.value),
                })
              }
            />
          </div>

          <div className="settings-field full">
            <label>Store Description</label>
           <textarea
  rows="4"
  value={store.description}
  onChange={(e) =>
    setStore({
      ...store,
      description: e.target.value,
    })
  }
/>
          </div>

        </div>

        <button
  className="settings-save-btn"
  disabled={savingStore}
  onClick={async () => {
    try {
      setSavingStore(true);
      setStoreMessage("");
      setStoreError("");

      await updateStoreSettings(store);

      setStoreMessage(
        "Store information updated successfully!"
      );
    } catch (error) {
      setStoreError(error.message);
    } finally {
      setSavingStore(false);
    }
  }}
>
  <Save size={16} />
  Save Store Information
</button>

{storeMessage && (
  <p className="settings-success">
    {storeMessage}
  </p>
)}

{storeError && (
  <p className="settings-error">
    {storeError}
  </p>
)}
      </div>

      {/* NOTIFICATIONS */}

      <div className="settings-card">

        <div className="settings-card-heading">
          <div className="settings-icon">
            <Bell size={19} />
          </div>

          <div>
            <h2>Notifications</h2>
            <p>Choose which notifications you want to receive.</p>
          </div>
        </div>

        <div className="notification-settings">

          <label className="notification-option">
            <div>
              <strong>New Orders</strong>
              <span>Notify me when a customer places an order.</span>
            </div>

            <input
              type="checkbox"
              checked={notifications.newOrders}
              onChange={() =>
                setNotifications((prev) => ({
                  ...prev,
                  newOrders: !prev.newOrders,
                }))
              }
            />
          </label>

          <label className="notification-option">
            <div>
              <strong>Low Stock</strong>
              <span>Notify me when a product is running low.</span>
            </div>

            <input
              type="checkbox"
              checked={notifications.lowStock}
              onChange={() =>
                setNotifications((prev) => ({
                  ...prev,
                  lowStock: !prev.lowStock,
                }))
              }
            />
          </label>

          <label className="notification-option">
            <div>
              <strong>Payments</strong>
              <span>Notify me when a payment is received.</span>
            </div>

            <input
              type="checkbox"
              checked={notifications.payments}
              onChange={() =>
                setNotifications((prev) => ({
                  ...prev,
                  payments: !prev.payments,
                }))
              }
            />
          </label>
          <label className="notification-option">
        <div>
          <strong>Notification Sound</strong>
          <span>
            Play a sound when a new admin notification arrives.
          </span>
        </div>

        <input
          type="checkbox"
          checked={notificationSound}
          onChange={() => {
            const newValue = !notificationSound;

            setNotificationSound(newValue);

            localStorage.setItem(
              "ladhibread_admin_notification_sound",
              newValue ? "on" : "off"
            );
          }}
        />
      </label>

        </div>
        <button
  className="settings-save-btn"
  disabled={savingNotifications}
  onClick={async () => {
    try {
      setSavingNotifications(true);
      setNotificationMessage("");
      setNotificationError("");

      await updateAdminNotificationSettings(
        notifications
      );

      setNotificationMessage(
        "Notification preferences saved!"
      );
    } catch (error) {
      setNotificationError(error.message);
    } finally {
      setSavingNotifications(false);
    }
  }}
>
  <Save size={16} />
  Save Notification Preferences
</button>
{notificationMessage && (
  <p className="settings-success">
    {notificationMessage}
  </p>
)}

{notificationError && (
  <p className="settings-error">
    {notificationError}
  </p>
)}

      </div>

      {/* SECURITY */}

      <div className="settings-card">

        <div className="settings-card-heading">
          <div className="settings-icon">
            <Lock size={19} />
          </div>

          <div>
            <h2>Security</h2>
            <p>Keep your administrator account secure.</p>
          </div>
        </div>

        <div className="settings-form-grid">

          <div className="settings-field">
            <label>Current Password</label>
          <div className="password-input-wrapper">
  <input
    type={showCurrentPassword ? "text" : "password"}
    placeholder="Current password"
    value={passwords.current}
    onChange={(e) =>
      setPasswords({
        ...passwords,
        current: e.target.value,
      })
    }
  />

  <button
    type="button"
    className="password-eye-btn"
    onClick={() =>
      setShowCurrentPassword(!showCurrentPassword)
    }
  >
    {showCurrentPassword ? (
      <EyeOff size={17} />
    ) : (
      <Eye size={17} />
    )}
  </button>
</div>
          </div>

          <div className="settings-field">
            <label>New Password</label>
          <div className="password-input-wrapper">
  <input
    type={showNewPassword ? "text" : "password"}
    placeholder="New password"
    value={passwords.new}
    onChange={(e) =>
      setPasswords({
        ...passwords,
        new: e.target.value,
      })
    }
  />

  <button
    type="button"
    className="password-eye-btn"
    onClick={() =>
      setShowNewPassword(!showNewPassword)
    }
  >
    {showNewPassword ? (
      <EyeOff size={17} />
    ) : (
      <Eye size={17} />
    )}
  </button>
</div>
          </div>

        </div>

        <button
  className="settings-save-btn"
  disabled={changingPassword}
  onClick={async () => {
    try {
      setChangingPassword(true);
      setPasswordMessage("");
      setPasswordError("");

      await changeAdminPassword({
        current_password: passwords.current,
        new_password: passwords.new,
      });

      setPasswordMessage(
        "Password changed successfully!"
      );

      setPasswords({
        current: "",
        new: "",
      });
    } catch (error) {
      setPasswordError(error.message);
    } finally {
      setChangingPassword(false);
    }
  }}
>
  <Lock size={16} />
  Change Password
</button>
{passwordMessage && (
  <p className="settings-success">
    {passwordMessage}
  </p>
)}

{passwordError && (
  <p className="settings-error">
    {passwordError}
  </p>
)}
<button type="button"
  className="settings-logout-btn"
  onClick={() => {
    localStorage.removeItem("ladhibread_admin_token");
    localStorage.removeItem("ladhibread_admin");

    navigate("/admin/login", { replace: true });
  }}
>
  Log Out
</button>

      </div>

    </div>
  );
}

export default AdminSettings;