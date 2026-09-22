import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  ShoppingBag,
  Wallet,
  CalendarDays,
  MapPin,
} from "lucide-react";

import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import { getAdminCustomer, updateCustomerStatus, updateCustomerAddress} from "../../services/api";

import "./CustomerDetails.css";

function CustomerDetails() {
  const { customerId } = useParams();

  const [customer, setCustomer] = useState(null);
  const [editingAddress, setEditingAddress] = useState(false);
  const [addressInput, setAddressInput] = useState("");
  const [savingAddress, setSavingAddress] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

useEffect(() => {
  async function loadCustomer() {
    try {
      const data = await getAdminCustomer(customerId);
      setCustomer(data);
      setAddressInput(data.address || "");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  loadCustomer();
}, [customerId]);

if (loading) {
  return (
    <div className="customer-details-page">
      Loading customer...
    </div>
  );
}

if (error) {
  return (
    <div className="customer-details-page">
      {error}
    </div>
  );
}

async function handleCustomerStatus() {
  try {
    const newStatus = customer.status === "Active"
      ? false
      : true;

    await updateCustomerStatus(
      customer.id,
      newStatus
    );

    setCustomer((prev) => ({
      ...prev,
      status: newStatus ? "Active" : "Inactive",
    }));
  } catch (error) {
    alert(error.message);
  }
}

async function handleAddressSave() {
  try {
    setSavingAddress(true);

    const data = await updateCustomerAddress(
      customer.id,
      addressInput
    );

    setCustomer((prev) => ({
      ...prev,
      address: data.address,
    }));

    setEditingAddress(false);
  } catch (error) {
    alert(error.message);
  } finally {
    setSavingAddress(false);
  }
}

  return (
    <div className="customer-details-page">

      {/* HEADER */}

      <div className="customer-details-heading">

        <div>
          <Link
            to="/admin/customers"
            className="customer-back-link"
          >
            <ArrowLeft size={17} />
            Back to Customers
          </Link>

          <h1>{customer.name}</h1>

          <p>
  Customer since{" "}
  {new Date(customer.joined).toLocaleDateString()}
</p>
        </div>

        <span
          className={`customer-detail-status ${
  customer.status?.toLowerCase() || ""
}`}
        >
          {customer.status}
        </span>

      </div>

      {/* TOP CARDS */}

      <div className="customer-stat-cards">

        <div className="customer-stat-card">
          <div className="customer-stat-icon">
            <ShoppingBag size={19} />
          </div>

          <div>
            <span>Total Orders</span>
            <strong>{customer.total_orders}</strong>
          </div>
        </div>

        <div className="customer-stat-card">
          <div className="customer-stat-icon">
            <Wallet size={19} />
          </div>

          <div>
            <span>Total Spent</span>
            <strong>
              ₦{Number(customer.total_spent || 0).toLocaleString()}
            </strong>
          </div>
        </div>

        <div className="customer-stat-card">
          <div className="customer-stat-icon">
            <CalendarDays size={19} />
          </div>

          <div>
            <span>Customer Since</span>
            <strong>
  {new Date(customer.joined).toLocaleDateString(
    "en-US",
    {
      month: "short",
      year: "numeric",
    }
  )}
</strong>
          </div>
        </div>

      </div>

      <div className="customer-details-grid">

        {/* LEFT */}

        <div className="customer-details-main">

          {/* PROFILE */}

          <div className="customer-detail-card">

            <div className="customer-card-heading">
              <div className="customer-heading-icon">
                <User size={18} />
              </div>

              <div>
                <h2>Customer Information</h2>
                <p>Personal information and contact details.</p>
              </div>
            </div>

            <div className="customer-info-grid">

              <div>
                <span>Full Name</span>
                <strong>{customer.name}</strong>
              </div>

              <div>
                <span>Email Address</span>
                <strong>{customer.email}</strong>
              </div>

              <div>
                <span>Phone Number</span>
                <strong>{customer.phone}</strong>
              </div>

              <div>
                <span>Account Status</span>
                <strong className="active-text">
                  {customer.status}
                </strong>
              </div>

            </div>

          </div>

          {/* ORDER HISTORY */}

          <div className="customer-detail-card">

            <div className="customer-card-heading">
              <div className="customer-heading-icon">
                <ShoppingBag size={18} />
              </div>

              <div>
                <h2>Order History</h2>
                <p>Recent orders placed by this customer.</p>
              </div>
            </div>

            <div className="customer-orders">

              {customer.orders.length === 0 ? (
                  <p className="customer-empty-orders">
                    No orders yet.
                  </p>
                ) : (
                      customer.orders.map((order) => (
                <div
                  className="customer-order-row"
                  key={order.id}
                >

                  <div className="customer-order-main">
                    <strong>
  #LB{String(order.id).padStart(6, "0")}
</strong>
                   <span>
  {new Date(order.date).toLocaleDateString()}
</span>
                  </div>

                 <div className="customer-order-items">
  {order.items?.map((item, index) => (
    <div key={index}>
      {item.quantity} × {item.product_name}
    </div>
  ))}
</div>

                  <strong>
                    ₦{Number(order.total).toLocaleString()}
                  </strong>

                  <span
                   className={`customer-order-status ${
  order.status?.toLowerCase() || ""
}`} >
                    {order.status}
                  </span>

                </div>
              ))
            )}

            </div>

          </div>

        </div>

        {/* RIGHT */}

        <div className="customer-details-side">

          {/* CONTACT */}

          <div className="customer-detail-card">

            <div className="customer-card-heading">
              <div className="customer-heading-icon">
                <Phone size={18} />
              </div>

              <div>
                <h2>Contact</h2>
                <p>Customer contact information.</p>
              </div>
            </div>

            <div className="contact-details">

              <div>
                <Mail size={15} />
                <span>{customer.email}</span>
              </div>

              <div>
                <Phone size={15} />
                <span>{customer.phone}</span>
              </div>

            </div>

          </div>

          {/* ADDRESS */}

          <div className="customer-detail-card">

            <div className="customer-card-heading">
              <div className="customer-heading-icon">
                <MapPin size={18} />
              </div>

              <div>
                <h2>Delivery Address</h2>
                <p>Customer's saved address.</p>
              </div>
            </div>

           {editingAddress ? (
  <div>
    <textarea
      value={addressInput}
      onChange={(e) =>
        setAddressInput(e.target.value)
      }
      placeholder="Enter customer's delivery address"
      rows={4}
    />

    <button
      className="customer-action-btn"
      onClick={handleAddressSave}
      disabled={savingAddress}
    >
      {savingAddress ? "Saving..." : "Save Address"}
    </button>
  </div>
) : (
  <>
    <p className="customer-address">
      {customer.address || "No saved address"}
    </p>

    <button
      className="customer-action-btn"
      onClick={() => setEditingAddress(true)}
    >
      Edit Address
    </button>
  </>
)}

          </div>

          {/* ACCOUNT */}

          <div className="customer-detail-card">

            <div className="customer-card-heading">
              <div className="customer-heading-icon">
                <User size={18} />
              </div>

              <div>
                <h2>Account</h2>
                <p>Customer account actions.</p>
              </div>
            </div>

           <button
  className="customer-action-btn"
  onClick={handleCustomerStatus}
>
  {customer.status === "Active"
    ? "Deactivate Customer"
    : "Activate Customer"}
</button>

          </div>

        </div>

      </div>

    </div>
  );
}

export default CustomerDetails;