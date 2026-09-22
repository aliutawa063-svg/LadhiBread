import { useEffect, useState } from "react";

import {
  ArrowLeft,
  Check,
  Package,
  ChefHat,
  Truck,
  Home,
} from "lucide-react";

import { Link, useParams } from "react-router-dom";

import Header from "../../components/customer/Header";
import BottomNav from "../../components/customer/BottomNav";

import { getOrder } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import "./OrderTracking.css";


function OrderTracking() {

  const { orderId } = useParams();

  const { user } = useAuth();

  const [order, setOrder] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  useEffect(() => {

    async function loadOrder() {

      if (!user) {
        setError("Please login to view this order.");
        setLoading(false);
        return;
      }

      try {

        const data = await getOrder(
          orderId
        );

        setOrder(data);

      } catch (err) {

        setError(err.message);

      } finally {

        setLoading(false);

      }

    }

    loadOrder();

  }, [user, orderId]);


  function formatDate(dateString) {

    if (!dateString) return "";

    return new Date(dateString).toLocaleDateString(
      "en-US",
      {
        month: "long",
        day: "numeric",
        year: "numeric"
      }
    );

  }


  function getTrackingSteps(status) {
    const statusMap = {
      Pending: 0,
      Preparing: 2,
      "Out for Delivery": 3,
      Delivered: 4,
    };

    const currentIndex = statusMap[status] ?? 0;

    const steps = [
      {
        title: "Order Placed",
        description: "Your order has been received.",
        icon: Check,
      },
      {
        title: "Order Confirmed",
        description:
          "Your order has been confirmed by the bakery.",
        icon: Check,
      },
      {
        title: "Preparing Your Bread",
        description:
          "Your fresh bread is being prepared.",
        icon: ChefHat,
      },
      {
        title: "Out for Delivery",
        description:
          "Your order is on its way to you.",
        icon: Truck,
      },
      {
        title: "Delivered",
        description:
          "Enjoy your fresh LadhiBread!",
        icon: Home,
      },
    ];

    return steps.map((step, index) => ({
      ...step,
      completed: index < currentIndex,
      active: index === currentIndex,
    }));
  }
//   function getTrackingSteps(status) {

//     const statuses = [
//   "Pending",
//   "Preparing",
//   "Out for Delivery",
//   "Delivered"
// ];

//     const currentIndex =
//       statuses.indexOf(status);


//     const steps = [
//       {
//         title: "Order Placed",
//         description: "Your order has been received.",
//         icon: Check
//       },
//       {
//         title: "Order Confirmed",
//         description:
//           "Your order has been confirmed by the bakery.",
//         icon: Check
//       },
//       {
//         title: "Preparing Your Bread",
//         description:
//           "Your fresh bread is being prepared.",
//         icon: ChefHat
//       },
//       {
//         title: "Out for Delivery",
//         description:
//           "Your order is on its way to you.",
//         icon: Truck
//       },
//       {
//         title: "Delivered",
//         description:
//           "Enjoy your fresh LadhiBread!",
//         icon: Home
//       }
//     ];


//     return steps.map((step, index) => {

//       let completed = false;
//       let active = false;

//       if (currentIndex >= index + 1) {
//         completed = true;
//       }

//       if (currentIndex === index) {
//         active = true;
//       }

//       return {
//         ...step,
//         completed,
//         active
//       };

//     });

//   }


  if (loading) {

    return (
      <div className="tracking-page">

        <Header />

        <main className="tracking-content">

          <p className="tracking-message">
            Loading your order...
          </p>

        </main>

        <BottomNav />

      </div>
    );

  }


  if (error || !order) {

    return (
      <div className="tracking-page">

        <Header />

        <main className="tracking-content">

          <Link
            to="/orders"
            className="tracking-back"
          >
            <ArrowLeft size={18} />
            Back to Orders
          </Link>

          <p className="tracking-message error">
            {error || "Order not found."}
          </p>

        </main>

        <BottomNav />

      </div>
    );

  }


  const trackingSteps =
    getTrackingSteps(order.status);


  const displayOrderId =
    `LB-${String(order.id).padStart(6, "0")}`;


  const deliveryMethod =
    order.delivery_method === "delivery"
      ? "Home Delivery"
      : "Pickup";


  return (

    <div className="tracking-page">

      <Header />

      <main className="tracking-content">

        <Link
          to="/orders"
          className="tracking-back"
        >
          <ArrowLeft size={18} />
          Back to Orders
        </Link>


        <section className="tracking-heading">

          <p>ORDER TRACKING</p>

          <h1>Track Your Order</h1>

          <span>
            Order #{displayOrderId}
          </span>

        </section>


        {/* CURRENT STATUS */}

        <section className="current-status-card">

          <div className="current-status-icon">

            <Truck size={27} />

          </div>


          <div className="current-status-info">

            <p>CURRENT STATUS</p>

            <h2>
              {order.status}
            </h2>

            <span>
              {order.status === "Delivered"
                ? "Your fresh bread has arrived! 🍞"
                : "Your fresh bread is on its way!"}
            </span>

          </div>

        </section>


        {/* TRACKING TIMELINE */}

        <section className="tracking-card">

          <div className="tracking-card-heading">

            <div>

              <h2>Order Progress</h2>

              <p>
                Follow your order every step of the way.
              </p>

            </div>

            <Package size={22} />

          </div>


          <div className="tracking-timeline">

            {trackingSteps.map(
              (step, index) => {

                const Icon = step.icon;

                return (

                  <div
                    className={
                      step.active
                        ? "tracking-step active"
                        : step.completed
                        ? "tracking-step completed"
                        : "tracking-step"
                    }
                    key={step.title}
                  >

                    <div className="timeline-left">

                      <div className="timeline-icon">

                        <Icon size={17} />

                      </div>


                      {index !==
                        trackingSteps.length - 1 && (

                        <div className="timeline-line"></div>

                      )}

                    </div>


                    <div className="timeline-content">

                      <strong>
                        {step.title}
                      </strong>

                      <span>
                        {step.description}
                      </span>


                      {step.active && (

                        <small>
                          Happening now
                        </small>

                      )}

                    </div>

                  </div>

                );

              }
            )}

          </div>

        </section>


        {/* ORDER DETAILS */}

        <section className="tracking-details">

          <h2>Order Details</h2>


          <div className="details-row">

            <span>Order Number</span>

            <strong>
              {displayOrderId}
            </strong>

          </div>


          <div className="details-row">

            <span>Order Date</span>

            <strong>
              {formatDate(order.created_at)}
            </strong>

          </div>


          <div className="details-row">

            <span>Delivery Method</span>

            <strong>
              {deliveryMethod}
            </strong>

          </div>


          {order.delivery_address && (

            <div className="details-row">

              <span>Delivery Address</span>

              <strong>
                {order.delivery_address}
              </strong>

            </div>

          )}


          <div className="details-divider"></div>


          <div className="details-total">

            <span>
              Payment Status
            </span>

            <strong>
              {order.payment_status}
            </strong>

          </div>


          <div className="details-total">

            <span>
              Total
            </span>

            <strong>
              ₦{Number(order.total_amount).toLocaleString()}
            </strong>

          </div>

        </section>


        <Link
          to="/shop"
          className="tracking-shop-button"
        >
          Order More Fresh Bread
        </Link>

      </main>


      <BottomNav />

    </div>

  );

}


export default OrderTracking;