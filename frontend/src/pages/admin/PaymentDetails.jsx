import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CreditCard,
  User,
  ShoppingBag,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";

import { Link, useParams } from "react-router-dom";

import { getAdminPayment } from "../../services/api";

import "./PaymentDetails.css";

function PaymentDetails() {
  const { paymentId } = useParams();

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPayment() {
      try {
        setLoading(true);
        const data = await getAdminPayment(paymentId);
        setPayment(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadPayment();
  }, [paymentId]);

  function formatDate(dateString) {
    if (!dateString) return "";

    return new Date(dateString).toLocaleString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function getStatusIcon(status) {
    if (status === "Successful") {
      return <CheckCircle2 size={14} />;
    }

    if (status === "Pending") {
      return <Clock3 size={14} />;
    }

    return <XCircle size={14} />;
  }

  if (loading) {
    return (
      <div className="payment-details-page">
        <div className="payment-details-loading">
          Loading payment details...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="payment-details-page">
        <div className="payment-details-error">
          {error}
        </div>

        <Link to="/admin/payments" className="payment-back-link">
          <ArrowLeft size={17} />
          Back to Payments
        </Link>
      </div>
    );
  }

  if (!payment) {
    return null;
  }

  return (
    <div className="payment-details-page">
      <div className="payment-details-heading">
        <div>
          <Link
            to="/admin/payments"
            className="payment-back-link"
          >
            <ArrowLeft size={17} />
            Back to Payments
          </Link>

          <h1>Payment Details</h1>
          <p>{payment.id}</p>
        </div>

        <span
          className={`payment-detail-status ${payment.status.toLowerCase()}`}
        >
          {getStatusIcon(payment.status)}
          {payment.status}
        </span>
      </div>

      <div className="payment-details-grid">
        <div className="payment-details-main">

          {/* Payment Information */}
          <div className="payment-detail-card">
            <div className="payment-card-heading">
              <div className="payment-heading-icon">
                <CreditCard size={18} />
              </div>

              <div>
                <h2>Payment Information</h2>
                <p>Details about this transaction.</p>
              </div>
            </div>

            <div className="payment-info-grid">
              <div>
                <span>Payment ID</span>
                <strong>{payment.id}</strong>
              </div>

              <div>
                <span>Payment Method</span>
                <strong>{payment.method}</strong>
              </div>

              <div>
                <span>Amount</span>
                <strong>
                  ₦{Number(payment.amount).toLocaleString()}
                </strong>
              </div>

              <div>
                <span>Status</span>
                <strong
                  className={`payment-status-text ${payment.status.toLowerCase()}`}
                >
                  {payment.status}
                </strong>
              </div>

              <div>
                <span>Transaction Reference</span>
                <strong>
                  {payment.reference || "Not available"}
                </strong>
              </div>

              <div>
                <span>Date</span>
                <strong>{formatDate(payment.date)}</strong>
              </div>
            </div>
          </div>

          {/* Customer */}
          <div className="payment-detail-card">
            <div className="payment-card-heading">
              <div className="payment-heading-icon">
                <User size={18} />
              </div>

              <div>
                <h2>Customer</h2>
                <p>Customer who made the payment.</p>
              </div>
            </div>

            <div className="payment-customer-info">
              <div>
                <span>Name</span>
                <strong>{payment.customer}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{payment.email || "Not available"}</strong>
              </div>

              <div>
                <span>Phone</span>
                <strong>{payment.phone || "Not available"}</strong>
              </div>
            </div>
          </div>

          {/* Order Information */}
          <div className="payment-detail-card">
            <div className="payment-card-heading">
              <div className="payment-heading-icon">
                <ShoppingBag size={18} />
              </div>

              <div>
                <h2>Order Information</h2>
                <p>The order connected to this payment.</p>
              </div>
            </div>

            <div className="payment-order-info">
              <div>
                <span>Order Number</span>

                <Link
                  to={`/admin/orders/${payment.order_id}`}
                >
                  {payment.order}
                </Link>
              </div>

              <div>
                <span>Items</span>

                <div className="payment-items-list">
                 {payment.items?.length > 0 ? (
                    payment.items.map((item, index) => (
                      <strong key={`${item.product_name}-${index}`}>
                        {item.quantity} × {item.product_name}
                      </strong>
                    ))
                  ) : (
                    <strong>No items found</strong>
                  )}
                </div>
              </div>

              <div>
                <span>Order Total</span>

                <strong>
                  ₦{Number(payment.amount).toLocaleString()}
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div className="payment-details-side">

          <div className="payment-amount-card">
            <span>Amount Paid</span>

            <strong>
              ₦{Number(payment.amount).toLocaleString()}
            </strong>

            <div>
              {getStatusIcon(payment.status)}
              {payment.status}
            </div>
          </div>

          <div className="payment-detail-card">
            <h2>Transaction Summary</h2>

            <div className="transaction-summary">
              <div>
                <span>Subtotal</span>

                <strong>
                  ₦{Number(payment.amount).toLocaleString()}
                </strong>
              </div>

              <div>
                <span>Payment Fee</span>
                <strong>₦0</strong>
              </div>

              <div className="transaction-total">
                <span>Total</span>

                <strong>
                  ₦{Number(payment.amount).toLocaleString()}
                </strong>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default PaymentDetails;