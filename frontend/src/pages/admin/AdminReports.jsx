import { useEffect, useState } from "react";

import {
  TrendingUp,
  ShoppingBag,
  Wallet,
  Package,
  Download,
} from "lucide-react";

import { getAdminReports } from "../../services/api";

import "./AdminReports.css";

function AdminReports() {
  const [reports, setReports] = useState(null);
  const [period, setPeriod] = useState("7days");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

 useEffect(() => {
  loadReports();
}, [period]);

async function loadReports() {
  try {
    setLoading(true);
    setError("");

    const data = await getAdminReports(period);

    setReports(data);
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}

  if (loading) {
    return (
      <div className="admin-reports">
        <div className="reports-loading">
          Loading reports...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-reports">
        <div className="reports-error">
          {error}
        </div>
      </div>
    );
  }

  if (!reports) {
    return null;
  }

  const orderStatus = reports.order_status || {};

  const maxRevenue = Math.max(
    ...reports.sales.map((day) => day.revenue),
    1
  );

  // const delivered = orderStatus["Delivered"] || 0;
  // const preparing = orderStatus["Preparing"] || 0;
  // const pending = orderStatus["Pending"] || 0;

  const totalStatusOrders = Object.values(orderStatus).reduce(
  (total, count) => total + count,
  0
);

  function getPercentage(value) {
    if (!totalStatusOrders) return 0;

    return Math.round(
      (value / totalStatusOrders) * 100
    );
  }


  function exportReport() {
  const rows = [];

  rows.push(["LadhiBread Business Report"]);
  rows.push([]);

  // Summary
  rows.push(["SUMMARY"]);
  rows.push(["Total Revenue", reports.total_revenue]);
  rows.push(["Total Orders", reports.total_orders]);
  rows.push(["Products Sold", reports.products_sold]);
  rows.push(["Average Order", reports.average_order]);
  rows.push([]);

  // Sales
  rows.push(["SALES - LAST 7 DAYS"]);
  rows.push(["Day", "Revenue"]);

  reports.sales.forEach((day) => {
    rows.push([day.label, day.revenue]);
  });

  rows.push([]);

  // Top products
  rows.push(["TOP PRODUCTS"]);
  rows.push(["Product", "Units Sold", "Revenue"]);

  reports.top_products.forEach((product) => {
    rows.push([
      product.name,
      product.sold,
      product.revenue,
    ]);
  });

  rows.push([]);

  // Order status
  rows.push(["ORDER STATUS"]);
  rows.push(["Status", "Orders"]);

  Object.entries(reports.order_status).forEach(
    ([status, count]) => {
      rows.push([status, count]);
    }
  );

  const csvContent = rows
    .map((row) =>
      row
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n");

  const blob = new Blob(
    [csvContent],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = `LadhiBread-Report-${new Date()
    .toISOString()
    .split("T")[0]}.csv`;

  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
  return (
    <div className="admin-reports">

      {/* Heading */}
      <div className="reports-heading">
        <div>
          <h1>Reports</h1>

          <p>
            Track your LadhiBread business performance.
          </p>
        </div>

       <button
          className="download-report-btn"
          onClick={exportReport}
        >
          <Download size={16} />
          Export Report
        </button>
      </div>

      {/* Summary Cards */}
      <div className="report-summary">

        <div className="report-card">
          <div className="report-icon">
            <Wallet size={20} />
          </div>

          <span>Total Revenue</span>

          <strong>
            ₦{Number(reports.total_revenue).toLocaleString()}
          </strong>

          <small>
            <TrendingUp size={13} />
            From successful payments
          </small>
        </div>

        <div className="report-card">
          <div className="report-icon">
            <ShoppingBag size={20} />
          </div>

          <span>Total Orders</span>

          <strong>
            {reports.total_orders.toLocaleString()}
          </strong>

          <small>
            <TrendingUp size={13} />
            Successfully paid orders
          </small>
        </div>

        <div className="report-card">
          <div className="report-icon">
            <Package size={20} />
          </div>

          <span>Products Sold</span>

          <strong>
            {reports.products_sold.toLocaleString()}
          </strong>

          <small>
            <TrendingUp size={13} />
            Items sold
          </small>
        </div>

        <div className="report-card">
          <div className="report-icon">
            <TrendingUp size={20} />
          </div>

          <span>Average Order</span>

          <strong>
            ₦{Math.round(
              reports.average_order
            ).toLocaleString()}
          </strong>

          <small>
            <TrendingUp size={13} />
            Average paid order value
          </small>
        </div>

      </div>

      {/* Sales Overview */}
      <div className="report-main-card">

        <div className="report-card-heading">
          <div>
            <h2>Sales Overview</h2>

            <p>
              Revenue performance for the selected period.
            </p>
          </div>

          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
          >
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="3months">Last 3 Months</option>
            <option value="year">This Year</option>
          </select>
        </div>

        <div className="report-chart">

          <div className="chart-bars">

            {reports.sales.map((day) => (
              <div
                className="chart-bar"
                key={day.label}
                style={{
                  height: `${Math.max(
                    (day.revenue / maxRevenue) * 100,
                    day.revenue > 0 ? 8 : 3
                  )}%`,
                }}
                title={`₦${Number(
                  day.revenue
                ).toLocaleString()}`}
              >
                <span>{day.label}</span>
              </div>
            ))}

          </div>

        </div>
      </div>

      {/* Bottom Section */}
      <div className="reports-bottom-grid">

        {/* Top Products */}
        <div className="report-main-card">

          <div className="report-card-heading">
            <div>
              <h2>Top Products</h2>

              <p>
                Best performing bread products.
              </p>
            </div>
          </div>

          <div className="top-products">

            {reports.top_products.length > 0 ? (
              reports.top_products.map(
                (product, index) => (
                  <div
                    className="top-product-row"
                    key={product.name}
                  >

                    <div className="product-rank">
                      {index + 1}
                    </div>

                    <div className="top-product-image">
                      🍞
                    </div>

                    <div className="top-product-info">
                      <strong>
                        {product.name}
                      </strong>

                      <span>
                        {product.sold} sold
                      </span>
                    </div>

                    <strong>
                      ₦{Number(
                        product.revenue
                      ).toLocaleString()}
                    </strong>

                  </div>
                )
              )
            ) : (
              <p>No product sales yet.</p>
            )}

          </div>
        </div>

       {/* Order Summary */}
<div className="report-main-card">
  <div className="report-card-heading">
    <div>
      <h2>Order Summary</h2>
      <p>Current order breakdown.</p>
    </div>
  </div>

  <div className="order-breakdown">

    {/* Delivered */}
    <div className="breakdown-item">
      <div>
        <span>Delivered</span>
        <strong>{orderStatus["Delivered"] || 0}</strong>
      </div>

      <div className="breakdown-bar">
        <div
          className="breakdown-fill delivered-fill"
          style={{
            width: `${getPercentage(
              orderStatus["Delivered"] || 0
            )}%`,
          }}
        ></div>
      </div>
    </div>

    {/* Preparing */}
    <div className="breakdown-item">
      <div>
        <span>Preparing</span>
        <strong>{orderStatus["Preparing"] || 0}</strong>
      </div>

      <div className="breakdown-bar">
        <div
          className="breakdown-fill preparing-fill"
          style={{
            width: `${getPercentage(
              orderStatus["Preparing"] || 0
            )}%`,
          }}
        ></div>
      </div>
    </div>

    {/* Pending */}
    <div className="breakdown-item">
      <div>
        <span>Pending</span>
        <strong>{orderStatus["Pending"] || 0}</strong>
      </div>

      <div className="breakdown-bar">
        <div
          className="breakdown-fill pending-fill"
          style={{
            width: `${getPercentage(
              orderStatus["Pending"] || 0
            )}%`,
          }}
        ></div>
      </div>
    </div>

    {/* Out for Delivery */}
    <div className="breakdown-item">
      <div>
        <span>Out for Delivery</span>
        <strong>
          {orderStatus["Out for Delivery"] || 0}
        </strong>
      </div>

      <div className="breakdown-bar">
        <div
          className="breakdown-fill preparing-fill"
          style={{
            width: `${getPercentage(
              orderStatus["Out for Delivery"] || 0
            )}%`,
          }}
        ></div>
      </div>
    </div>

    {/* Cancelled */}
    <div className="breakdown-item">
      <div>
        <span>Cancelled</span>
        <strong>
          {orderStatus["Cancelled"] || 0}
        </strong>
      </div>

      <div className="breakdown-bar">
        <div
          className="breakdown-fill pending-fill"
          style={{
            width: `${getPercentage(
              orderStatus["Cancelled"] || 0
            )}%`,
          }}
        ></div>
      </div>
    </div>

  </div>
</div>

      </div>

    </div>
  );
}

export default AdminReports;