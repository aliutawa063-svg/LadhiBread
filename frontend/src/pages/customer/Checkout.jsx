import { useEffect, useState } from "react";
import { ArrowLeft, MapPin, Truck, Store } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import Header from "../../components/customer/Header";
import BottomNav from "../../components/customer/BottomNav";
import { useCart } from "../../context/CartContext";
import { createOrder, initializePayment, getStoreSettings, } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import "./Checkout.css";

const API_URL = import.meta.env.VITE_API_URL;

function Checkout() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const {
    cartItems,
    cartTotal,
  } = useCart();

  const [deliveryMethod, setDeliveryMethod] =
    useState("delivery");

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    notes: "",
  });
  const [deliveryFeeAmount, setDeliveryFeeAmount] = useState(500);
  const deliveryFee =
  deliveryMethod === "delivery" ? deliveryFeeAmount : 0;

  const grandTotal = cartTotal + deliveryFee;

  useEffect(() => {
    async function loadDeliveryFee() {
      try {
        const data = await getStoreSettings();
        setDeliveryFeeAmount(data.delivery_fee ?? 500);
      } catch (error) {
        console.error("Failed to load delivery fee:", error);
      }
    }

    loadDeliveryFee();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  }

const hasInvalidStock = cartItems.some((item) => {
  const stock = item.stock ?? 0;

  return (
    !item.is_available ||
    stock === 0 ||
    item.quantity > stock
  );
});

async function handleSubmit(event) {
  event.preventDefault();

  if (!user) {
    alert("Please login to place your order.");
    return;
  }

  if (hasInvalidStock) {
    alert(
      "Some items in your cart are no longer available in the requested quantity. Please return to your cart and update it."
    );
    return;
  }

  const deliveryAddress =
    deliveryMethod === "delivery"
      ? `${formData.address}, ${formData.city}`
      : null;

  try {
    const orderData = await createOrder(
      deliveryMethod,
      deliveryAddress
    );

    const order = orderData.order;

    console.log("Order created:", order);

    const paymentData = await initializePayment(
      order.id
    );

    console.log(
      "Payment initialized:",
      paymentData
    );

    window.location.href =
      paymentData.authorization_url;

  } catch (error) {
    alert(error.message);
  }
}
  // function handleSubmit(event) {
  //   event.preventDefault();

  //   console.log({
  //     customer: formData,
  //     deliveryMethod,
  //     items: cartItems,
  //     subtotal: cartTotal,
  //     deliveryFee,
  //     total: grandTotal,
  //   });

  //   navigate("/order-success");
  // }

  if (cartItems.length === 0) {
    return (
      <div className="checkout-page">
        <Header />

        <main className="checkout-content">

          <section className="empty-checkout">

            <div className="empty-checkout-icon">
              🛒
            </div>

            <h1>Your cart is empty</h1>

            <p>
              Add some fresh bread before
              checking out.
            </p>

            <Link
              to="/shop"
              className="checkout-shop-button"
            >
              Browse Breads
            </Link>

          </section>

        </main>

        <BottomNav />
      </div>
    );
  }

  return (
    <div className="checkout-page">

      <Header />

      <main className="checkout-content">

        <Link
          to="/cart"
          className="checkout-back"
        >
          <ArrowLeft size={18} />
          Back to Cart
        </Link>

        <div className="checkout-heading">

          <p>ALMOST THERE</p>

          <h1>Checkout</h1>

          <span>
            Complete your details to place
            your order.
          </span>

        </div>

        <form
          className="checkout-layout"
          onSubmit={handleSubmit}
        >

          {/* CUSTOMER DETAILS */}

          <div className="checkout-main">

            <section className="checkout-section">

              <div className="checkout-section-heading">
                <div className="section-icon">
                  👤
                </div>

                <div>
                  <h2>Contact Information</h2>

                  <p>
                    How can we reach you?
                  </p>
                </div>
              </div>

              <div className="form-group">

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

              <div className="form-group">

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

            </section>

            {/* DELIVERY METHOD */}

            <section className="checkout-section">

              <div className="checkout-section-heading">

                <div className="section-icon">
                  🚚
                </div>

                <div>
                  <h2>Delivery Method</h2>

                  <p>
                    How would you like to receive
                    your bread?
                  </p>
                </div>

              </div>

              <div className="delivery-options">

                <button
                  type="button"
                  className={
                    deliveryMethod === "delivery"
                      ? "delivery-option active"
                      : "delivery-option"
                  }
                  onClick={() =>
                    setDeliveryMethod("delivery")
                  }
                >

                  <Truck size={22} />

                  <div>
                    <strong>
                      Home Delivery
                    </strong>

                    <span>
                      Delivered to your address
                    </span>
                  </div>

                  <b>
                    ₦{deliveryFeeAmount.toLocaleString()}
                  </b>

                </button>

                <button
                  type="button"
                  className={
                    deliveryMethod === "pickup"
                      ? "delivery-option active"
                      : "delivery-option"
                  }
                  onClick={() =>
                    setDeliveryMethod("pickup")
                  }
                >

                  <Store size={22} />

                  <div>
                    <strong>
                      Pickup
                    </strong>

                    <span>
                      Collect from our bakery
                    </span>
                  </div>

                  <b>
                    Free
                  </b>

                </button>

              </div>

            </section>

            {/* ADDRESS */}

            {deliveryMethod === "delivery" && (
              <section className="checkout-section">

                <div className="checkout-section-heading">

                  <div className="section-icon">
                    <MapPin size={20} />
                  </div>

                  <div>
                    <h2>Delivery Address</h2>

                    <p>
                      Where should we deliver?
                    </p>
                  </div>

                </div>

                <div className="form-group">

                  <label htmlFor="address">
                    Street Address
                  </label>

                  <input
                    id="address"
                    name="address"
                    type="text"
                    placeholder="House number, street name"
                    value={formData.address}
                    onChange={handleChange}
                    required
                  />

                </div>

                <div className="form-group">

                  <label htmlFor="city">
                    City / Area
                  </label>

                  <input
                    id="city"
                    name="city"
                    type="text"
                    placeholder="Enter your city or area"
                    value={formData.city}
                    onChange={handleChange}
                    required
                  />

                </div>

              </section>
            )}

            {/* NOTES */}

            <section className="checkout-section">

              <div className="form-group">

                <label htmlFor="notes">
                  Order Notes
                  <span className="optional">
                    Optional
                  </span>
                </label>

                <textarea
                  id="notes"
                  name="notes"
                  placeholder="Any special instructions?"
                  value={formData.notes}
                  onChange={handleChange}
                  rows="4"
                />

              </div>

            </section>

          </div>

          {/* SUMMARY */}

          <aside className="checkout-summary">

            <h2>Order Summary</h2>

            <div className="checkout-items">

              {cartItems.map((item) => (

                <div
                  className="checkout-item"
                  key={item.id}
                >

               <img
                src={
                  item.image
                    ? item.image.startsWith("http")
                      ? item.image
                      : `${API_URL}${item.image}`
                    : "/images/bread-placeholder.png"
                }
                alt={item.name}
              />

                  <div>

                    <strong>
                      {item.name}
                    </strong>

                    <span>
                      {item.quantity} × ₦
                      {item.price.toLocaleString()}
                    </span>
                    {item.stock === 0 && (
                      <small className="checkout-stock out-of-stock">
                        Out of stock
                      </small>
                    )}

                    {item.stock > 0 && item.quantity > item.stock && (
                      <small className="checkout-stock out-of-stock">
                        Only {item.stock} available
                      </small>
                    )}

                  </div>

                  <b>
                    ₦
                    {(
                      item.price *
                      item.quantity
                    ).toLocaleString()}
                  </b>

                </div>

              ))}

            </div>

            <div className="checkout-divider"></div>

            <div className="checkout-total-row">
              <span>Subtotal</span>

              <strong>
                ₦{cartTotal.toLocaleString()}
              </strong>
            </div>

            <div className="checkout-total-row">
              <span>Delivery</span>

              <strong>
                {deliveryFee === 0
                  ? "Free"
                  : `₦${deliveryFee.toLocaleString()}`}
              </strong>
            </div>

            <div className="checkout-divider"></div>

            <div className="checkout-grand-total">

              <span>Total</span>

              <strong>
                ₦{grandTotal.toLocaleString()}
              </strong>

            </div>

            <button
              type="submit"
              className="place-order-button"
              disabled={hasInvalidStock}
            >
              {hasInvalidStock
                ? "Update Cart Before Payment"
                : "Continue to Payment"}
            </button>
            <p className="secure-payment">
              🔒 Secure payment powered by Paystack
            </p>

          </aside>

        </form>

      </main>

      <BottomNav />

    </div>
  );
}

export default Checkout;