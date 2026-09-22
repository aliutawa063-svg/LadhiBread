import {
  ArrowLeft,
  User,
  MapPin,
  Phone,
  CreditCard,
  Package,
  CheckCircle2,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getAdminOrder, updateAdminOrderStatus } from "../../services/api";

import "./OrderDetails.css";

function OrderDetails() {
  const { orderId } = useParams();

  const [order, setOrder] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

useEffect(() => {
  async function loadOrder() {
    try {
      const data = await getAdminOrder(orderId);
      setOrder(data);
      setSelectedStatus(data.status);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  loadOrder();
}, [orderId]);

async function handleStatusUpdate() {
  try {
    setUpdatingStatus(true);

    const data = await updateAdminOrderStatus(
      orderId,
      selectedStatus
    );

    setOrder((prev) => ({
      ...prev,
      status: data.status,
    }));

    alert("Order status updated successfully!");
  } catch (error) {
    alert(error.message);
  } finally {
    setUpdatingStatus(false);
  }
}

if (loading) {
  return <div className="order-details">Loading order...</div>;
}

if (error) {
  return <div className="order-details">{error}</div>;
}

  return (
    <div className="order-details">

      {/* HEADER */}

      <div className="order-details-heading">

        <div>
          <Link
            to="/admin/orders"
            className="order-back-link"
          >
            <ArrowLeft size={17} />
            Back to Orders
          </Link>

          <h1>
  Order #LB{String(order.id).padStart(6, "0")}
</h1>

         <p>
  Placed on {new Date(order.created_at).toLocaleString()}
</p>
        </div>

        <span className="details-status">
  {order.status}
</span>

      </div>

      <div className="order-details-grid">

        {/* LEFT */}

        <div className="order-details-main">

          {/* ORDER ITEMS */}

          <div className="details-card">

            <div className="details-card-heading">
              <div className="details-heading-icon">
                <Package size={18} />
              </div>

              <div>
                <h2>Order Items</h2>
                <p>Products included in this order.</p>
              </div>
            </div>

            <div className="order-items">

              {order.items.map((item) => (
                <div
                  className="order-item"
                  key={item.id}
                >

                  <div className="order-item-image">
                    🍞
                  </div>

                  <div className="order-item-info">
                    <strong>{item.product_name}</strong>
                    <span>
                     ₦{Number(item.price).toLocaleString()} × {item.quantity}
                    </span>
                  </div>

                  <strong>
                    ₦{Number(item.subtotal).toLocaleString()}
                    {/* ₦{(item.price * item.quantity).toLocaleString()} */}
                  </strong>

                </div>
              ))}

            </div>

            <div className="order-total-section">

              <div>
                <span>Subtotal</span>
                <strong>
                  ₦{Number(order.subtotal).toLocaleString()}
                </strong>
              </div>

              {/* <div>
                <span>Delivery Fee</span>
                <strong>
                  ₦{order.deliveryFee.toLocaleString()}
                </strong>
              </div> */}

              <div className="grand-total">
                <span>Total</span>
                <strong>
                  ₦{Number(order.total_amount).toLocaleString()}
                </strong>
              </div>

            </div>

          </div>

          {/* CUSTOMER */}

          <div className="details-card">

            <div className="details-card-heading">
              <div className="details-heading-icon">
                <User size={18} />
              </div>

              <div>
                <h2>Customer Information</h2>
                <p>Details about the customer.</p>
              </div>
            </div>

            <div className="customer-details">

              <div>
                <span>Name</span>
                <strong>{order.customer.name}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{order.customer.email}</strong>
              </div>

              <div>
                <span>Phone</span>
                <strong>{order.customer.phone}</strong>
              </div>

            </div>

          </div>

          {/* DELIVERY */}

          <div className="details-card">

            <div className="details-card-heading">
              <div className="details-heading-icon">
                <MapPin size={18} />
              </div>

              <div>
                <h2>Delivery Information</h2>
                <p>Where this order should be delivered.</p>
              </div>
            </div>

            <div className="delivery-info">

              <div>
                <span>Delivery Method</span>
                <strong>{order.delivery_method}</strong>
              </div>

              <div>
                <span>Delivery Address</span>
                <strong>{order.delivery_address}</strong>
              </div>

              <div>
                <span>Phone</span>
                <strong>{order.customer.phone}</strong>
              </div>

            </div>

          </div>

        </div>

        {/* RIGHT */}

        <div className="order-details-side">

          {/* PAYMENT */}

          <div className="details-card">

            <div className="details-card-heading">
              <div className="details-heading-icon">
                <CreditCard size={18} />
              </div>

              <div>
                <h2>Payment</h2>
                <p>Payment information.</p>
              </div>
            </div>

            <div className="payment-details">

              <div>
                <span>Method</span>
                <strong>Paystack</strong>
              </div>

              <div>
                <span>Status</span>

                <span className={`paid-badge ${order.payment_status.toLowerCase()}`}>
  <CheckCircle2 size={13} />
  {order.payment_status}
</span>
</div>

              <div>
                <span>Amount</span>
                <strong>
                  ₦{Number(order.total_amount).toLocaleString()}
                </strong>
              </div>

            </div>

          </div>

          {/* UPDATE STATUS */}

          <div className="details-card">

            <div className="details-card-heading">
              <div className="details-heading-icon">
                <Package size={18} />
              </div>

              <div>
                <h2>Order Status</h2>
                <p>Update the order progress.</p>
              </div>
            </div>

            <select
              className="order-status-select"
              value={selectedStatus}
              disabled={
                order.status === "Delivered" ||
                order.status === "Cancelled"
              }
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option>Pending</option>
              <option>Preparing</option>
              <option>Out for Delivery</option>
              <option>Delivered</option>
              <option>Cancelled</option>
            </select>

            <button
              className="update-status-btn"
              onClick={handleStatusUpdate}
              disabled={
                updatingStatus ||
                order.status === "Delivered" ||
                order.status === "Cancelled"
              }
            >
              {updatingStatus
                ? "Updating..."
                : order.status === "Delivered" || order.status === "Cancelled"
                ? "Status Locked"
                : "Update Status"}
            </button>

          </div>

          {/* CONTACT */}

          <div className="contact-customer">

            <Phone size={18} />

            <div>
              <strong>Need to contact the customer?</strong>
              <span>{order.customer.phone}</span>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default OrderDetails;