import { useEffect, useState } from "react";
import { Package, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

import Header from "../../components/customer/Header";
import BottomNav from "../../components/customer/BottomNav";

import { getOrders, initializePayment } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import "./Orders.css";


function Orders() {

  const { user } = useAuth();

  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  async function handlePayNow(orderId) {
    try {
      const data = await initializePayment(orderId);

      window.location.href = data.authorization_url;

    } catch (err) {
      alert(err.message);
    }
  }

  useEffect(() => {

    async function loadOrders() {

      if (!user) {
        setOrders([]);
        setLoading(false);
        return;
      }

      try {

        setLoading(true);

        const data = await getOrders();

        setOrders(data);

      } catch (err) {

        setError(err.message);

      } finally {

        setLoading(false);

      }

    }

    loadOrders();

  }, [user]);


  function formatDate(dateString) {

    if (!dateString) return "";

    return new Date(dateString).toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric"
      }
    );

  }


  function getStatusClass(status) {

    if (status === "Delivered") {
      return "delivered";
    }

    if (status === "Out for Delivery") {
      return "delivery";
    }

    return "preparing";

  }


  if (loading) {

    return (
      <div className="orders-page">

        <Header />

        <main className="orders-content">

          <section className="orders-heading">

            <p>YOUR ORDERS</p>

            <h1>Order History</h1>

            <span>
              Keep track of all your delicious orders.
            </span>

          </section>

          <p className="orders-message">
            Loading your orders...
          </p>

        </main>

        <BottomNav />

      </div>
    );

  }


  if (error) {

    return (
      <div className="orders-page">

        <Header />

        <main className="orders-content">

          <section className="orders-heading">

            <p>YOUR ORDERS</p>

            <h1>Order History</h1>

          </section>

          <p className="orders-message error">
            {error}
          </p>

        </main>

        <BottomNav />

      </div>
    );

  }


  return (

    <div className="orders-page">

      <Header />

      <main className="orders-content">

        <section className="orders-heading">

          <p>YOUR ORDERS</p>

          <h1>Order History</h1>

          <span>
            Keep track of all your delicious orders.
          </span>

        </section>


        {orders.length === 0 ? (

          <section className="empty-orders">

            <div className="empty-orders-icon">
              <Package size={34} />
            </div>

            <h2>No orders yet</h2>

            <p>
              Your delicious bread orders will
              appear here.
            </p>

            <Link
              to="/shop"
              className="orders-shop-button"
            >
              Start Shopping
            </Link>

          </section>

        ) : (

          <section className="orders-list">

            {orders.map((order) => (

              <article
                className="order-card"
                key={order.id}
              >

                <div className="order-card-top">

                  <div className="order-icon">
                    <Package size={21} />
                  </div>


                  <div className="order-info">

                    <strong>
                      LB-{String(order.id).padStart(6, "0")}
                    </strong>

                    <span>
                      {formatDate(order.created_at)}
                    </span>

                  </div>


                  <span
                    className={`order-status-badge ${getStatusClass(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>

                </div>


                <div className="order-divider"></div>


                <div className="order-card-bottom">

                  <div className="order-details">

                    <span>
                      {order.items.length}{" "}
                      {order.items.length === 1
                        ? "item"
                        : "items"}
                    </span>

                    <strong>
                      ₦{order.total_amount.toLocaleString()}
                    </strong>

                  </div>

                  {order.payment_status !== "Paid" && (
                    <button
                      className="pay-now-button"
                      onClick={() => handlePayNow(order.id)}
                    >
                      Pay Now
                    </button>
                  )}

                  <Link
                    to={`/orders/${order.id}`}
                    className="view-order-button"
                  >
                    View Order
                    <ChevronRight size={16} />
                  </Link>

                </div>

              </article>

            ))}

          </section>

        )}

      </main>

      <BottomNav />

    </div>

  );

}


export default Orders;