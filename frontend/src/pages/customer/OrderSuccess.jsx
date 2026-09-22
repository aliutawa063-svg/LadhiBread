import {
  Check,
  Package,
  ShoppingBag,
  ArrowRight
} from "lucide-react";

import {
  Link,
  useLocation
} from "react-router-dom";

import Header from "../../components/customer/Header";
import BottomNav from "../../components/customer/BottomNav";

import "./OrderSuccess.css";


function OrderSuccess() {

  const location = useLocation();

  const orderId =
    location.state?.orderId;


  const orderNumber = orderId
    ? `LB-${String(orderId).padStart(6, "0")}`
    : "Order confirmed";


  return (
    <div className="order-success-page">

      <Header />

      <main className="order-success-content">

        <section className="success-card">

          <div className="success-icon">
            <Check
              size={38}
              strokeWidth={3}
            />
          </div>


          <p className="success-label">
            ORDER CONFIRMED
          </p>


          <h1>
            Your order is on its way! 🍞
          </h1>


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
  );

}


export default OrderSuccess;