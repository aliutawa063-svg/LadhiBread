import { useState } from "react";
import { Eye, EyeOff, ArrowLeft, LogIn } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
  event.preventDefault();

  try {
    const data = await loginUser(
      formData.email,
      formData.password
    );

    login(
      data.user,
      data.access_token
    );

    navigate("/home");

  } catch (error) {
    console.error(
      "Login error:",
      error
    );

    alert(error.message);
  }
}

  return (
    <div className="login-page">

      <main className="login-content">

        {/* BRAND */}

        <Link to="/" className="login-brand">

          <div className="login-brand-logo">
            🍞
          </div>

          <span>LadhiBread</span>

        </Link>

        {/* BACK */}

        <Link
          to="/"
          className="login-back"
        >
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        {/* LOGIN CARD */}

        <section className="login-card">

          <div className="login-heading">

            <p>WELCOME BACK</p>

            <h1>
              Good to see you again!
            </h1>

            <span>
              Sign in to continue ordering your
              favourite fresh breads.
            </span>

          </div>

          <form
            className="login-form"
            onSubmit={handleSubmit}
          >

            {/* EMAIL */}

            <div className="login-form-group">

              <label htmlFor="email">
                Email Address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />

            </div>

            {/* PASSWORD */}

            <div className="login-form-group">

              <div className="password-label">

                <label htmlFor="password">
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="forgot-password"
                >
                  Forgot password?
                </Link>

              </div>

              <div className="password-input">

                <input
                  id="password"
                  name="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(
                      (current) => !current
                    )
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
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

            {/* SUBMIT */}

            <button
              type="submit"
              className="login-submit"
            >

              <LogIn size={18} />

              Sign In

            </button>

          </form>

          {/* REGISTER */}

          <div className="login-register">

            <span>
              Don't have an account?
            </span>

            <Link to="/register">
              Create one
            </Link>

          </div>

        </section>

        <p className="login-footer">
          Freshly baked with love 🍞
        </p>

      </main>

    </div>
  );
}

export default Login;
