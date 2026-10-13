import {
  User,
  Package,
  Heart,
  MapPin,
  Phone,
  Settings,
  LogOut,
  ChevronRight,
  Edit3,
} from "lucide-react";

import { Link } from "react-router-dom";

import Header from "../../components/customer/Header";
import BottomNav from "../../components/customer/BottomNav";
import { useAuth } from "../../context/AuthContext";

import "./Profile.css";

function Profile() {
        const {
        user,
        isLoggedIn,
        logout,
      } = useAuth();
  const profilePictureUrl = user?.profile_picture
    ? user.profile_picture.startsWith("http")
      ? user.profile_picture
      : `${import.meta.env.VITE_API_URL}${user.profile_picture}`
    : null;

  return (
    <div className="profile-page">

      <Header />

      <main className="profile-content">

        {/* PROFILE HEADER */}

        <section className="profile-header">

          <div className="profile-avatar">
            {isLoggedIn && profilePictureUrl ? (
              <img
                src={profilePictureUrl}
                alt="Profile"
              />
            ) : (
              <User size={34} />
            )}
          </div>

          <div className="profile-user-info">

            <p>WELCOME BACK</p>

                <h1>
        {isLoggedIn
          ? user.name
          : "Guest User"}
      </h1>

      <span>
        {isLoggedIn
          ? user.email
          : "Sign in to manage your account"}
      </span>
          </div>

          {isLoggedIn && (
            <Link
              to="/profile/edit"
              className="edit-profile-button"
            >
              <Edit3 size={17} />
            </Link>
          )}

        </section>

        {/* LOGIN */}

       {!isLoggedIn && (
  <section className="profile-login-card">

    <div>
      <strong>
        Already have an account?
      </strong>

      <span>
        Sign in to access your orders and saved details.
      </span>
    </div>

    <Link
      to="/login"
      className="login-link"
    >
      Sign In
      <ChevronRight size={16} />
    </Link>

  </section>
)}

        {/* QUICK LINKS */}

        <section className="profile-section">

          <h2>My Activity</h2>

          <div className="profile-menu">

            <Link
              to="/orders"
              className="profile-menu-item"
            >

              <div className="menu-icon">
                <Package size={19} />
              </div>

              <div className="menu-text">
                <strong>My Orders</strong>
                <span>
                  View and track your orders
                </span>
              </div>

              <ChevronRight size={17} />

            </Link>

            <Link
              to="/wishlist"
              className="profile-menu-item"
            >

              <div className="menu-icon">
                <Heart size={19} />
              </div>

              <div className="menu-text">
                <strong>Wishlist</strong>
                <span>
                  Your favourite breads
                </span>
              </div>

              <ChevronRight size={17} />

            </Link>

          </div>

        </section>

        {/* DELIVERY INFO */}

        <section className="profile-section">

          <h2>Delivery Information</h2>

          <div className="profile-menu">

           <Link
              to="/profile/address"
              className="profile-menu-item"
            >
              <div className="menu-icon">
                <MapPin size={19} />
              </div>

              <div className="menu-text">
                <strong>Saved Addresses</strong>

                <span>
                  {user?.address
                    ? user.address
                    : "No delivery address saved yet"}
                </span>
              </div>

              <ChevronRight size={17} />

            </Link>

           <Link  to="/profile/contact" className="profile-menu-item"
>

              <div className="menu-icon">
                <Phone size={19} />
              </div>

              <div className="menu-text">
                <strong>Contact Information</strong>
                <span>
                  {user?.phone
                    ? user.phone
                    : "No phone number saved"}
                </span>
              </div>

              <ChevronRight size={17} />

            </Link>

          </div>

        </section>

        {/* SETTINGS */}

        <section className="profile-section">

          <h2>Settings</h2>

          <div className="profile-menu">

            <Link
  to="/profile/settings"
  className="profile-menu-item"
>

              <div className="menu-icon">
                <Settings size={19} />
              </div>

              <div className="menu-text">
                <strong>App Settings</strong>
                <span>
                  Manage your preferences
                </span>
              </div>

              <ChevronRight size={17} />

            </Link>

           <button
  className="profile-menu-item logout-item"
  onClick={() => {
    logout();
  }}
>
                <div className="menu-icon">
                <LogOut size={19} />
              </div>

              <div className="menu-text">
                <strong>Log Out</strong>
                <span>
                  Sign out of your account
                </span>
              </div>

              <ChevronRight size={17} />

            </button>

          </div>

        </section>

      </main>

      <BottomNav />

    </div>
  );
}

export default Profile;
