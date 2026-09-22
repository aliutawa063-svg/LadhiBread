import { useEffect, useState } from "react";
import { ArrowLeft, Phone, Save } from "lucide-react";
import { Link } from "react-router-dom";

import Header from "../../components/customer/Header";
import BottomNav from "../../components/customer/BottomNav";
import { useAuth } from "../../context/AuthContext";
import { updatePhone } from "../../services/api";

import "./ContactInformation.css";

function ContactInformation() {
  const { user, updateUser } = useAuth();

  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.phone) {
      setPhone(user.phone);
    }
  }, [user]);

  async function handleSave(event) {
    event.preventDefault();

    if (!phone.trim()) {
      alert("Please enter your phone number.");
      return;
    }

    try {
      setSaving(true);

      await updatePhone(phone.trim());

      updateUser({
        phone: phone.trim(),
      });

      alert("Phone number updated successfully! 📞");

    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="contact-information-page">
      <Header />

      <main className="contact-information-content">

        <Link
          to="/profile"
          className="contact-information-back"
        >
          <ArrowLeft size={18} />
          Back to Profile
        </Link>

        <section className="contact-information-heading">

          <div className="contact-information-icon">
            <Phone size={25} />
          </div>

          <div>
            <p>ACCOUNT</p>

            <h1>Contact Information</h1>

            <span>
              Keep your phone number up to date for delivery.
            </span>
          </div>

        </section>

        <form
          className="contact-information-form"
          onSubmit={handleSave}
        >

          <label htmlFor="phone">
            Phone Number
          </label>

          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(event) =>
              setPhone(event.target.value)
            }
            placeholder="Enter your phone number"
          />

          <button
            type="submit"
            disabled={saving}
          >
            <Save size={18} />

            {saving
              ? "Saving..."
              : "Save Phone Number"}
          </button>

        </form>

      </main>

      <BottomNav />

    </div>
  );
}

export default ContactInformation;