import { useState } from "react";
import {
  Eye,
  EyeOff,
  ArrowLeft,
  UserPlus,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../../services/api";

import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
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

  if (
    formData.password !==
    formData.confirmPassword
  ) {
    alert("Passwords do not match.");
    return;
  }

  try {
    const data = await registerUser({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
    });

    console.log("Registration successful:", data);

    alert("Account created successfully!");

    navigate("/login");

  } catch (error) {
    console.error("Registration error:", error);

    alert(error.message);
  }
}
  return (
    <div className="register-page">

      <main className="register-content">

        {/* BRAND */}

        <Link
          to="/"
          className="register-brand"
        >

          <div className="register-brand-logo">
            🍞
          </div>

          <span>LadhiBread</span>

        </Link>

        {/* BACK */}

        <Link
          to="/login"
          className="register-back"
        >
          <ArrowLeft size={17} />
          Back to Login
        </Link>

        {/* REGISTER CARD */}

        <section className="register-card">

          <div className="register-heading">

            <p>JOIN LADHIBREAD</p>

            <h1>
              Let's get you started!
            </h1>

            <span>
              Create an account and enjoy fresh
              bread delivered right to your door.
            </span>

          </div>

          <form
            className="register-form"
            onSubmit={handleSubmit}
          >

            {/* NAME */}

            <div className="register-form-group">

              <label htmlFor="name">
                Full Name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
              />

            </div>

            {/* EMAIL */}

            <div className="register-form-group">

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

            {/* PHONE */}

            <div className="register-form-group">

              <label htmlFor="phone">
                Phone Number
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="08012345678"
                value={formData.phone}
                onChange={handleChange}
                required
              />

            </div>

            {/* PASSWORD */}

            <div className="register-form-group">

              <label htmlFor="password">
                Password
              </label>

              <div className="register-password">

                <input
                  id="password"
                  name="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  minLength={6}
                />

                <button
                  type="button"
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

            {/* CONFIRM PASSWORD */}

            <div className="register-form-group">

              <label htmlFor="confirmPassword">
                Confirm Password
              </label>

              <div className="register-password">

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Enter your password again"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  minLength={6}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(
                      (current) => !current
                    )
                  }
                  aria-label={
                    showConfirmPassword
                      ? "Hide password"
                      : "Show password"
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

            {/* SUBMIT */}

            <button
              type="submit"
              className="register-submit"
            >

              <UserPlus size={18} />

              Create Account

            </button>

          </form>

          {/* LOGIN */}

          <div className="register-login">

            <span>
              Already have an account?
            </span>

            <Link to="/login">
              Sign In
            </Link>

          </div>

        </section>

        <p className="register-footer">
          Freshly baked with love 🍞
        </p>

      </main>

    </div>
  );
}

export default Register;