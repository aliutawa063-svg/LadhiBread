import {
  ShoppingBag,
  Wallet,
  Users,
  Clock3,
  ArrowUpRight,
  Store,
} from "lucide-react";
import {
  LineChart, Line, XAxis,
  YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "./AdminDashboard.css";
import {
  getAdminDashboard,
  getAdminRecentOrders,
  getAdminSalesOverview,
} from "../../services/api";

function AdminDashboard() {

    const [recentOrders, setRecentOrders] = useState([]);
    const [dashboard, setDashboard] = useState(null);
    const [salesData, setSalesData] = useState([]);
    const [salesPeriod, setSalesPeriod] = useState("week");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
  async function loadDashboard() {
    try {
      const [
  dashboardData,
  ordersData,
  salesDataResponse,
] = await Promise.all([
  getAdminDashboard(),
  getAdminRecentOrders(),
  getAdminSalesOverview("week"),
]);

setDashboard(dashboardData);
setRecentOrders(ordersData);
setSalesData(salesDataResponse);

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  loadDashboard();
}, []);

async function loadSales(period) {
  try {
    const data = await getAdminSalesOverview(period);
    setSalesData(data);
  } catch (error) {
    setError(error.message);
  }
}

 const stats = dashboard
  ? [
      {
        title: "Total Orders",
        value: dashboard.total_orders,
        change: "",
        text: "All orders",
        icon: ShoppingBag,
      },
      {
        title: "Total Revenue",
        value: `₦${Number(dashboard.total_revenue).toLocaleString()}`,
        change: "",
        text: "From paid orders",
        icon: Wallet,
      },
      {
        title: "Customers",
        value: dashboard.total_customers,
        change: "",
        text: "Registered customers",
        icon: Users,
      },
      {
        title: "Pending Orders",
        value: dashboard.pending_orders,
        change: "",
        text: "Needs attention",
        icon: Clock3,
      },
    ]
  : [];

    if (loading) {
  return <div className="admin-dashboard">Loading dashboard...</div>;
}

if (error) {
  return <div className="admin-dashboard">{error}</div>;
}
    
  return (
    <div className="admin-dashboard">

      <div className="dashboard-welcome">
        <div>
          <h1>Good Morning, Admin 👋</h1>
          <p>Here's what's happening with LadhiBread today.</p>
        </div>

        <button
  className="view-store-btn"
  onClick={() => window.open("/", "_blank")}
>
  <Store size={16} />
  View Store
</button>
      </div>

      <div className="admin-stats">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>

              <div className="stat-top">
                <div className="stat-icon">
                  <Icon size={21} />
                </div>

                {stat.change && (
                  <span className="stat-change">
                    {stat.change}
                  </span>
                )}
              </div>

              <p>{stat.title}</p>

              <h2>{stat.value}</h2>

              <small>{stat.text}</small>

            </div>
          );
        })}

      </div>

      <div className="admin-content">

        <div className="sales-card">
          <div className="section-heading">
            <div>
              <h2>Sales Overview</h2>
              <p>Revenue performance this week</p>
            </div>

           <select
            value={salesPeriod}
            onChange={(e) => {
              const period = e.target.value;
              setSalesPeriod(period);
              loadSales(period);
            }}
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="year">This Year</option>
          </select>
          </div>

          <div className="chart-placeholder">
  <ResponsiveContainer width="100%" height={280}>
    <LineChart data={salesData}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="date" />
      <YAxis />
      <Tooltip
        formatter={(value) =>
          `₦${Number(value).toLocaleString()}`
        }
      />
      <Line
        type="monotone"
        dataKey="revenue"
        stroke="#8B4513"
        strokeWidth={3}
        dot={{ r: 4 }}
      />
    </LineChart>
  </ResponsiveContainer>
</div>
        </div>

        <div className="recent-orders">

          <div className="section-heading">
            <div>
              <h2>Recent Orders</h2>
              <p>Latest customer orders</p>
            </div>
          </div>

          {recentOrders.map((order) => (
  <Link
  to={`/admin/orders/${order.id}`}
  className="order-row"
  key={order.id}
>
    <div>
      <strong>
        #LB{String(order.id).padStart(6, "0")}
      </strong>

      <small>
        {new Date(order.created_at).toLocaleString()}
      </small>
    </div>

    <span
      className={`status ${order.status
        .toLowerCase()
        .replace(" ", "-")}`}
    >
      {order.status}
    </span>

    <strong>
      ₦{Number(order.total_amount).toLocaleString()}
    </strong>
  </Link>
))}
        </div>

      </div>

    </div>
  );
}

export default AdminDashboard;