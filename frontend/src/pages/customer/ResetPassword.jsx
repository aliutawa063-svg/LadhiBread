import { useState } from "react";
import { Eye, EyeOff, Lock, CheckCircle } from "lucide-react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";

import { resetPassword } from "../../services/api";

import "./ResetPassword.css";

function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!token) {
      setMessage("This password reset link is invalid.");
      return;
    }

    if (password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      await resetPassword(token, password);

      setSuccess(true);
      setMessage("Your password has been reset successfully!");

      setTimeout(() => {
        navigate("/login");
      }, 2000);

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="reset-page">
        <main className="reset-content">

          <div className="reset-success">
            <CheckCircle size={50} />

            <h1>Password Reset!</h1>

            <p>
              Your password has been successfully updated.
            </p>

            <span>
              Redirecting you to login...
            </span>
          </div>

        </main>
      </div>
    );
  }

  return (
    <div className="reset-page">
      <main className="reset-content">

        <Link to="/" className="reset-brand">
          <div className="reset-brand-logo">
            🍞
          </div>

          <span>LadhiBread</span>
        </Link>

        <section className="reset-card">

          <div className="reset-icon">
            <Lock size={28} />
          </div>

          <div className="reset-heading">
            <p>NEW PASSWORD</p>

            <h1>
              Create a new password
            </h1>

            <span>
              Choose a strong password for your
              LadhiBread account.
            </span>
          </div>

          <form
            className="reset-form"
            onSubmit={handleSubmit}
          >

            <div className="reset-form-group">
              <label htmlFor="password">
                New Password
              </label>

              <div className="reset-password-input">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter new password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      (current) => !current
                    )
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <div className="reset-form-group">
              <label htmlFor="confirmPassword">
                Confirm Password
              </label>

              <div className="reset-password-input">
                <input
                  id="confirmPassword"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(
                      event.target.value
                    )
                  }
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(
                      (current) => !current
                    )
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="reset-submit"
              disabled={loading}
            >
              {loading
                ? "Updating..."
                : "Reset Password"}
            </button>

          </form>

          {message && (
            <div className="reset-message">
              {message}
            </div>
          )}

          <div className="reset-login">
            Remember your password?

            <Link to="/login">
              Sign in
            </Link>
          </div>

        </section>

      </main>
    </div>
  );
}

export default ResetPassword;