import { useState } from "react";
import { ArrowLeft, Mail, Send } from "lucide-react";
import { Link } from "react-router-dom";

import { forgotPassword } from "../../services/api";

import "./ForgotPassword.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const data = await forgotPassword(email);

      setMessage(data.message);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="forgot-page">
      <main className="forgot-content">

        <Link to="/" className="forgot-brand">
          <div className="forgot-brand-logo">
            🍞
          </div>

          <span>LadhiBread</span>
        </Link>

        <Link to="/login" className="forgot-back">
          <ArrowLeft size={17} />
          Back to Login
        </Link>

        <section className="forgot-card">

          <div className="forgot-icon">
            <Mail size={28} />
          </div>

          <div className="forgot-heading">
            <p>RESET PASSWORD</p>

            <h1>
              Forgot your password?
            </h1>

            <span>
              Enter your email address and we'll
              send you a link to reset your password.
            </span>
          </div>

          <form
            className="forgot-form"
            onSubmit={handleSubmit}
          >
            <div className="forgot-form-group">
              <label htmlFor="email">
                Email Address
              </label>

              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                required
              />
            </div>

            <button
              type="submit"
              className="forgot-submit"
              disabled={loading}
            >
              <Send size={18} />

              {loading
                ? "Sending..."
                : "Send Reset Link"}
            </button>
          </form>

          {message && (
            <div className="forgot-message">
              {message}
            </div>
          )}

          <div className="forgot-login">
            Remember your password?

            <Link to="/login">
              Sign in
            </Link>
          </div>

        </section>

        <p className="forgot-footer">
          Freshly baked with love 🍞
        </p>

      </main>
    </div>
  );
}

export default ForgotPassword;