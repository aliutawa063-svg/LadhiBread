
import { useEffect, useState } from "react";
import { ArrowLeft, MapPin, Save } from "lucide-react";
import { Link } from "react-router-dom";

import Header from "../../components/customer/Header";
import BottomNav from "../../components/customer/BottomNav";
import { useAuth } from "../../context/AuthContext";
import { updateAddress } from "../../services/api";

import "./SavedAddress.css";

function SavedAddress() {
  const { user, updateUser } = useAuth();

  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.address) {
      setAddress(user.address);
    }
  }, [user]);

  async function handleSave(event) {
    event.preventDefault();

    if (!address.trim()) {
      alert("Please enter your delivery address.");
      return;
    }

    try {
      setSaving(true);

      await updateAddress(address.trim());

      updateUser({
        address: address.trim(),
      });

      alert("Address saved successfully! 📍");
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="saved-address-page">
      <Header />

      <main className="saved-address-content">

        <Link
          to="/profile"
          className="saved-address-back"
        >
          <ArrowLeft size={18} />
          Back to Profile
        </Link>

        <section className="saved-address-heading">

          <div className="saved-address-icon">
            <MapPin size={25} />
          </div>

          <div>
            <p>DELIVERY</p>

            <h1>Saved Address</h1>

            <span>
              Save your main delivery address for faster checkout.
            </span>
          </div>

        </section>

        <form
          className="saved-address-form"
          onSubmit={handleSave}
        >

          <label htmlFor="address">
            Delivery Address
          </label>

          <textarea
            id="address"
            value={address}
            onChange={(event) =>
              setAddress(event.target.value)
            }
            placeholder="Enter your full delivery address..."
            rows="5"
          />

          <button
            type="submit"
            disabled={saving}
          >
            <Save size={18} />

            {saving
              ? "Saving..."
              : "Save Address"}
          </button>

        </form>

      </main>

      <BottomNav />
    </div>
  );
}

export default SavedAddress;
// import { useEffect, useState } from "react";
// import { ArrowLeft, MapPin, Save } from "lucide-react";
// import { Link } from "react-router-dom";

// import Header from "../../components/Header";
// import BottomNav from "../../components/BottomNav";
// import { useAuth } from "../../context/AuthContext";
// import { updateAddress } from "../../services/api";

// import "./SavedAddress.css";

// function SavedAddress() {
//   const { user, updateUser  } = useAuth();

//   const [address, setAddress] = useState("");
//   const [saving, setSaving] = useState(false);

//   useEffect(() => {
//     if (user?.address) {
//       setAddress(user.address);
//     }
//   }, [user]);

//  async function handleSave(event) {
//   event.preventDefault();

//   if (!address.trim()) {
//     alert("Please enter your delivery address.");
//     return;
//   }

//   try {
//     setSaving(true);

//     await updateAddress(address.trim());

//     updateUser({
//       address: address.trim(),
//     });

//     alert("Address saved successfully! 📍");
//   } catch (error) {
//     alert(error.message);
//   } finally {
//     setSaving(false);
//   }
// }

//   return (
//     <div className="saved-address-page">
//       <Header />

//       <main className="saved-address-content">

//         <Link to="/profile" className="saved-address-back">
//           <ArrowLeft size={18} />
//           Back to Profile
//         </Link>

//         <section className="saved-address-heading">
//           <div className="saved-address-icon">
//             <MapPin size={25} />
//           </div>

//           <div>
//             <p>DELIVERY</p>
//             <h1>Saved Address</h1>
//             <span>
//               Save your main delivery address for faster checkout.
//             </span>
//           </div>
//         </section>

//         <form
//           className="saved-address-form"
//           onSubmit={handleSave}
//         >
//           <label htmlFor="address">
//             Delivery Address
//           </label>

//           <textarea
//             id="address"
//             value={address}
//             onChange={(event) =>
//               setAddress(event.target.value)
//             }
//             placeholder="Enter your full delivery address..."
//             rows="5"
//           />

//           <button
//             type="submit"
//             disabled={saving}
//           >
//             <Save size={18} />

//             {saving ? "Saving..." : "Save Address"}
//           </button>
//         </form>

//       </main>

//       <BottomNav />
//     </div>
//   );
// }

// export default SavedAddress;