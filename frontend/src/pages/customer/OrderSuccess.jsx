
import {
  Check,
  Package,
  ShoppingBag,
  ArrowRight,
  Receipt,
} from "lucide-react";

import {
  Link,
  useLocation,
} from "react-router-dom";

import { useEffect, useState } from "react";

import Header from "../../components/customer/Header";
import BottomNav from "../../components/customer/BottomNav";
import ReceiptComponent from "../../components/customer/Receipt";

import { getOrder } from "../../services/api";

import "./OrderSuccess.css";

function OrderSuccess() {
  const location = useLocation();

  const orderId = location.state?.orderId;
  const orderCount = location.state?.orderCount;

  const [order, setOrder] = useState(null);

  const orderNumber = orderId
    ? `LB-${String(orderId).padStart(6, "0")}`
    : "Order confirmed";

useEffect(() => {
  if (!orderId) return;

  async function loadOrder() {
    try {
      const data = await getOrder(orderId);
      setOrder(data);
    } catch (error) {
      console.error("Failed to load receipt:", error);
    }
  }

  loadOrder();
}, [orderId]);

  function getOrdinal(number) {
    const remainder100 = number % 100;

    if (remainder100 >= 11 && remainder100 <= 13) {
      return `${number}th`;
    }

    switch (number % 10) {
      case 1:
        return `${number}st`;
      case 2:
        return `${number}nd`;
      case 3:
        return `${number}rd`;
      default:
        return `${number}th`;
    }
  }

  return (
    <div className="order-success-page">

      {/* Printable receipt */}
      {order && (
        <div className="print-receipt">
          <ReceiptComponent order={order} />
        </div>
      )}

      <div className="screen-success">
        <Header />

        <main className="order-success-content">
          <section className="success-card">

            <div className="success-icon">
              <Check size={38} strokeWidth={3} />
            </div>

            <p className="success-label">
              ORDER CONFIRMED
            </p>

            <h1>
              Your order is on its way! 🍞
            </h1>

            {orderCount && (
              <div className="order-milestone">
                <span className="milestone-icon">
                  🎉
                </span>

                <div>
                  <strong>
                    {orderCount === 1
                      ? "Welcome to LadhiBread!"
                      : "Welcome back!"}
                  </strong>

                  <p>
                    {orderCount === 1
                      ? "This is your first LadhiBread order."
                      : `This is your ${getOrdinal(orderCount)} LadhiBread order!`}
                  </p>
                </div>
              </div>
            )}

            <p className="success-message">
              Thank you for choosing LadhiBread.
              We've received your order and will
              start preparing your fresh bread soon.
            </p>

            <div className="order-number">
              <span>
                Order Number
              </span>

              <strong>
                {orderNumber}
              </strong>
            </div>

            <div className="success-divider"></div>

            <div className="order-status">
              <div className="status-icon">
                <Package size={20} />
              </div>

              <div>
                <strong>
                  Order received
                </strong>

                <span>
                  We're getting everything ready
                  for you.
                </span>
              </div>
            </div>

            <Link
              to="/orders"
              className="track-order-button"
            >
              <Package size={18} />

              Track My Order

              <ArrowRight size={17} />
            </Link>

            <button
              className="download-receipt-button"
              onClick={() => window.print()}
              disabled={!order}
            >
              <Receipt size={18} />

              Print / Save Receipt
            </button>

            <Link
              to="/shop"
              className="continue-shopping-button"
            >
              <ShoppingBag size={17} />

              Continue Shopping
            </Link>

          </section>
        </main>

        <BottomNav />
      </div>
    </div>
  );
}

export default OrderSuccess;