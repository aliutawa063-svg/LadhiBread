import {
  Search,
  Eye,
  MoreVertical,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { getAdminOrders, updateAdminOrderStatus } from "../../services/api";

import "./AdminOrders.css";

function AdminOrders() {

  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") || "";

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(searchQuery);
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [paymentFilter, setPaymentFilter] = useState("All Payments");
  const [openMenu, setOpenMenu] = useState(null);

useEffect(() => {
  async function loadOrders() {
    try {
      const data = await getAdminOrders();
      setOrders(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  loadOrders();
}, []);

const filteredOrders = orders.filter((order) => {
  const searchText = search.toLowerCase();

  const matchesSearch =
    String(order.id).includes(searchText) ||
    order.customer.name.toLowerCase().includes(searchText) ||
    order.customer.phone.includes(searchText) ||
    order.items.some((item) =>
      item.product_name.toLowerCase().includes(searchText)
    );
  const matchesStatus =
    statusFilter === "All Status" ||
    order.status === statusFilter;

  const matchesPayment =
    paymentFilter === "All Payments" ||
    order.payment_status === paymentFilter;

  return (
    matchesSearch &&
    matchesStatus &&
    matchesPayment
  );
});

if (loading) {
  return (
    <div className="admin-orders">
      Loading orders...
    </div>
  );
}

if (error) {
  return (
    <div className="admin-orders">
      {error}
    </div>
  );
}

async function handleStatusUpdate(orderId, status) {
  try {
    await updateAdminOrderStatus(orderId, status);

    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.id === orderId
          ? { ...order, status }
          : order
      )
    );

    setOpenMenu(null);
  } catch (error) {
    alert(error.message);
  }
}

  return (
    <div className="admin-orders">

      <div className="orders-heading">
        <div>
          <h1>Orders</h1>
          <p>Manage and track customer orders.</p>
        </div>
      </div>

      {/* SUMMARY */}

      <div className="order-summary">

       <div className="order-summary-card">
  <span>Total Orders</span>
  <strong>{orders.length}</strong>
</div>

<div className="order-summary-card">
  <span>Pending</span>
  <strong>
    {orders.filter((order) => order.status === "Pending").length}
  </strong>
</div>

<div className="order-summary-card">
  <span>Preparing</span>
  <strong>
    {orders.filter((order) => order.status === "Preparing").length}
  </strong>
</div>

<div className="order-summary-card">
  <span>Delivered</span>
  <strong>
    {orders.filter((order) => order.status === "Delivered").length}
  </strong>
</div>

      </div>

      {/* TOOLBAR */}

      <div className="orders-toolbar">

        <div className="orders-search">
          <Search size={18} />

         <input
  type="text"
  placeholder="Search orders or customers..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
/>
        </div>

        <select
  value={statusFilter}
  onChange={(e) => setStatusFilter(e.target.value)}
>
          <option>All Status</option>
          <option>Pending</option>
          <option>Preparing</option>
          <option>Out for Delivery</option>
          <option>Delivered</option>
        </select>

        <select
  value={paymentFilter}
  onChange={(e) => setPaymentFilter(e.target.value)}
>
          <option>All Payments</option>
          <option>Paid</option>
          <option>Unpaid</option>
        </select>

      </div>

      {/* ORDERS TABLE */}

      <div className="orders-table-card">

        <table className="orders-table">

          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Date</th>
              <th></th>
            </tr>
          </thead>

          <tbody>

            {filteredOrders.map((order) => (
              <tr key={order.id}>

                <td>
                  <strong>
                    #LB{String(order.id).padStart(6, "0")}
                  </strong>
                </td>

                <td>
                  <div className="customer-info">
                    <strong>{order.customer.name}</strong>
                    <span>{order.customer.phone}</span>
                  </div>
                </td>

                <td>
  {order.items.map((item, index) => (
    <div key={index}>
      {item.quantity} × {item.product_name}
    </div>
  ))}
</td>

                <td>
                 <strong>
  ₦{Number(order.total_amount).toLocaleString()}
</strong>
                </td>

                <td>
                  <span
                    className={
                      order.payment_status === "Paid"
                        ? "payment-status paid"
                        : "payment-status pending"
                    }
                  >
                    {order.payment_status}
                  </span>
                </td>

                <td>
                  <span
                    className={`order-status ${order.status
                      .toLowerCase()
                      .replaceAll(" ", "-")}`}
                  >
                    {order.status}
                  </span>
                </td>

                <td className="order-date">
                  {new Date(order.created_at).toLocaleString()}
                </td>

                <td>
                  <div className="order-actions">

                  <Link
                    to={`/admin/orders/${order.id}`}
                    className="view-order-btn"
                    title="View Order"
                  >
                    <Eye size={16} />
                  </Link>

                   <button
  title="More"
  onClick={() =>
    setOpenMenu(openMenu === order.id ? null : order.id)
  }
>
  <MoreVertical size={16} />
</button>

{openMenu === order.id && (
  <div className="order-menu">
    <Link to={`/admin/orders/${order.id}`}>
      View Order
    </Link>

    <select
  value={order.status}
  disabled={
    order.status === "Delivered" ||
    order.status === "Cancelled"
  }
  onChange={(e) =>
    handleStatusUpdate(order.id, e.target.value)
  }
>
  <option value="Pending">Pending</option>
  <option value="Preparing">Preparing</option>
  <option value="Out for Delivery">
    Out for Delivery
  </option>
  <option value="Delivered">Delivered</option>
  <option value="Cancelled">Cancelled</option>
</select>

    {/* <button
      onClick={() => {
        alert(`Order #LB${String(order.id).padStart(6, "0")}`);
        setOpenMenu(null);
      }}
    >
      Update Status
    </button> */}
  </div>
)}

                  </div>
                </td>

              </tr>
            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default AdminOrders;