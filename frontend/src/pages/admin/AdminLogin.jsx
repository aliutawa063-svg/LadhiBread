import { useState } from "react";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { adminLogin } from "../../services/api";

import "./AdminLogin.css";

function AdminLogin() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
  e.preventDefault();

  setLoading(true);
  setError("");

  try {
    const data = await adminLogin(
      formData.email,
      formData.password
    );

    localStorage.setItem(
      "ladhibread_admin_token",
      data.access_token
    );

    localStorage.setItem(
      "ladhibread_admin",
      JSON.stringify(data.user)
    );

    navigate("/admin");
  } catch (error) {
    setError(error.message);
  } finally {
    setLoading(false);
  }
}

  return (
    <div className="admin-login-page">

      <div className="admin-login-card">

        <div className="admin-login-logo">
          <div className="admin-login-bread">🍞</div>

          <h1>LadhiBread</h1>
          <span>Admin Panel</span>
        </div>

        <div className="admin-login-heading">
          <h2>Welcome Back 👋</h2>
          <p>
            Sign in to manage your LadhiBread store.
          </p>
        </div>

        {error && (
            <p className="admin-login-error">
                {error}
            </p>
            )}
        <form onSubmit={handleSubmit}>

          <div className="admin-login-field">
            <label>Email Address</label>

            <div className="admin-login-input">
              <Mail size={17} />

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="admin@ladhibread.com"
                required
              />
            </div>
          </div>

          <div className="admin-login-field">
            <label>Password</label>

            <div className="admin-login-input password-input">
              <Lock size={17} />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword((prev) => !prev)
                }
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={17} />
                ) : (
                  <Eye size={17} />
                )}
              </button>
            </div>
          </div>

         <button
  type="submit"
  className="admin-login-btn"
  disabled={loading}
>
  {loading ? "Signing In..." : "Sign In"}
</button>

        </form>

        <p className="admin-login-footer">
          LadhiBread Admin Portal
        </p>

      </div>

    </div>
  );
}

export default AdminLogin;