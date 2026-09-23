import { useState } from "react";
import { ArrowLeft, Camera, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import Header from "../../components/customer/Header";
import BottomNav from "../../components/customer/BottomNav";
import { useAuth } from "../../context/AuthContext";
import { updateProfile } from "../../services/api";

import "./EditProfile.css";

function EditProfile() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || "");
  const [profilePicture, setProfilePicture] = useState(null);
  const [preview, setPreview] = useState(
    user?.profile_picture || null
  );
  const [saving, setSaving] = useState(false);

  function handleImageChange(e) {
    const file = e.target.files[0];

    if (!file) return;

    setProfilePicture(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setSaving(true);

      const updatedUser = await updateProfile(
        name,
        profilePicture
        );

      updateUser(updatedUser);

      alert("Profile updated successfully!");
        navigate("/profile");
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="edit-profile-page">
      <Header />

      <main className="edit-profile-content">
        <div className="edit-profile-top">
          <Link to="/profile">
            <ArrowLeft size={20} />
          </Link>

          <h1>Edit Profile</h1>
        </div>

        <form
          className="edit-profile-form"
          onSubmit={handleSubmit}
        >
          <div className="profile-picture-section">
            <div className="edit-profile-avatar">
              {preview ? (
                <img
                  src={preview}
                  alt="Profile"
                />
              ) : (
                <User size={40} />
              )}
            </div>

            <label className="change-photo-button">
              <Camera size={16} />
              Change Photo

              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                hidden
              />
            </label>
          </div>

          <div className="edit-profile-field">
            <label>Name</label>

            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="edit-profile-field">
            <label>Email</label>

            <input
              type="email"
              value={user?.email || ""}
              readOnly
              disabled
            />

            <span>
              Email cannot be changed here.
            </span>
          </div>

          <button
            type="submit"
            className="save-profile-button"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </main>

      <BottomNav />
    </div>
  );
}

export default EditProfile;