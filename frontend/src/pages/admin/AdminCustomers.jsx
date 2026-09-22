import {
  Search,
  Eye,
  MoreVertical,
  UserRound,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getAdminCustomers } from "../../services/api";

import "./AdminCustomers.css";

function AdminCustomers() {

  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Customers");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

useEffect(() => {
  async function loadCustomers() {
    try {
      const data = await getAdminCustomers();
      setCustomers(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  loadCustomers();
}, []);

if (loading) {
  return (
    <div className="admin-customers">
      Loading customers...
    </div>
  );
}

if (error) {
  return (
    <div className="admin-customers">
      {error}
    </div>
  );
}

const filteredCustomers = customers.filter((customer) => {
  const searchText = search.toLowerCase();

  const matchesSearch =
    customer.name.toLowerCase().includes(searchText) ||
    customer.email.toLowerCase().includes(searchText) ||
    customer.phone.includes(searchText);

  const matchesStatus =
    statusFilter === "All Customers" ||
    customer.status === statusFilter;

  return matchesSearch && matchesStatus;
});

  return (
    <div className="admin-customers">

      <div className="customers-heading">
        <div>
          <h1>Customers</h1>
          <p>View and manage your LadhiBread customers.</p>
        </div>
      </div>

      {/* SUMMARY */}

      <div className="customer-summary">

        <div className="customer-summary-card">
          <div className="summary-icon">
            <UserRound size={18} />
          </div>

          <div>
            <span>Total Customers</span>
            <strong>{customers.length}</strong>
          </div>
        </div>

        <div className="customer-summary-card">
          <div className="summary-icon">
            <UserRound size={18} />
          </div>

          <div>
            <span>Active Customers</span>
            <strong>
  {customers.filter(
    (customer) => customer.status === "Active"
  ).length}
</strong>
          </div>
        </div>

        <div className="customer-summary-card">
          <div className="summary-icon">
            <UserRound size={18} />
          </div>

          <div>
            <span>New This Month</span>
            <strong>
  {customers.filter((customer) => {
    const joined = new Date(customer.joined);
    const now = new Date();

    return (
      joined.getMonth() === now.getMonth() &&
      joined.getFullYear() === now.getFullYear()
    );
  }).length}
</strong>
          </div>
        </div>

      </div>

      {/* TOOLBAR */}

      <div className="customers-toolbar">

        <div className="customers-search">
          <Search size={18} />

         <input
  type="text"
  placeholder="Search customers..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
/>
        </div>

        <select
  value={statusFilter}
  onChange={(e) => setStatusFilter(e.target.value)}
>
          <option>All Customers</option>
          <option>Active</option>
          <option>Inactive</option>
        </select>

      </div>

      {/* TABLE */}

      <div className="customers-table-card">

        <table className="customers-table">

          <thead>
            <tr>
              <th>Customer</th>
              <th>Phone</th>
              <th>Orders</th>
              <th>Total Spent</th>
              <th>Joined</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>

          <tbody>

            {filteredCustomers.map((customer) => (
              <tr key={customer.id}>

                <td>
                  <div className="customer-profile">

                    <div className="customer-avatar">
                      {customer.name.charAt(0)}
                    </div>

                    <div>
                      <strong>{customer.name}</strong>
                      <span>{customer.email}</span>
                    </div>

                  </div>
                </td>

                <td>{customer.phone}</td>

                <td>
                  <strong>{customer.orders}</strong>
                </td>

                <td>
                  <strong>₦{Number(customer.total_spent).toLocaleString()}</strong>
                </td>

                <td className="joined-date">
                  {new Date(customer.joined).toLocaleDateString()}
                </td>

                <td>
                  <span
                    className={
                      customer.status === "Active"
                        ? "customer-status active"
                        : "customer-status inactive"
                    }
                  >
                    {customer.status}
                  </span>
                </td>

                <td>
                  <div className="customer-actions">

                   <Link
                        to={`/admin/customers/${customer.id}`}
                        className="view-customer-btn"
                        title="View Customer"
                      >
                        <Eye size={16} />
                      </Link>


                    <button title="More">
                      <MoreVertical size={16} />
                    </button>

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

export default AdminCustomers;