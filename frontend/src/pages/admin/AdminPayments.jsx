import {
  useEffect,
  useState,
} from "react";

import {
  Search,
  Eye,
  CreditCard,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getAdminPayments } from "../../services/api";

import "./AdminPayments.css";

function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [methodFilter, setMethodFilter] = useState("All Methods");

  useEffect(() => {
    async function loadPayments() {
      try {
        const data = await getAdminPayments();
        setPayments(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadPayments();
  }, []);

const totalRevenue = payments.reduce(
  (total, payment) => total + Number(payment.amount),
  0
);

const successfulPayments = payments
  .filter((payment) => payment.status === "Successful")
  .reduce(
    (total, payment) => total + Number(payment.amount),
    0
  );

const pendingPayments = payments
  .filter((payment) => payment.status === "Pending")
  .reduce(
    (total, payment) => total + Number(payment.amount),
    0
  );

const failedPayments = payments
  .filter((payment) => payment.status === "Failed")
  .reduce(
    (total, payment) => total + Number(payment.amount),
    0
  );

  const filteredPayments = payments.filter((payment) => {
  const search = searchTerm.toLowerCase();

  const matchesSearch =
    payment.id.toLowerCase().includes(search) ||
    payment.order.toLowerCase().includes(search) ||
    payment.customer.toLowerCase().includes(search);

  const matchesStatus =
    statusFilter === "All Status" ||
    payment.status === statusFilter;

  const matchesMethod =
    methodFilter === "All Methods" ||
    payment.method === methodFilter;

  return (
    matchesSearch &&
    matchesStatus &&
    matchesMethod
  );
});

  return (
    <div className="admin-payments">
      <div className="payments-heading">
        <div>
          <h1>Payments</h1>
          <p>Track and manage customer payments.</p>
        </div>
      </div>

      <div className="payment-summary">
        <div className="payment-summary-card">
          <div className="payment-summary-icon">
            <CreditCard size={19} />
          </div>

          <div>
            <span>Total Revenue</span>
            <strong>₦{totalRevenue.toLocaleString()}</strong>
          </div>
        </div>

        <div className="payment-summary-card">
          <div className="payment-summary-icon">
            <CheckCircle2 size={19} />
          </div>

          <div>
            <span>Successful</span>
            <strong>₦{successfulPayments.toLocaleString()}</strong>
          </div>
        </div>

        <div className="payment-summary-card">
          <div className="payment-summary-icon">
            <Clock3 size={19} />
          </div>

          <div>
            <span>Pending</span>
            <strong>₦{pendingPayments.toLocaleString()}</strong>
          </div>
        </div>

        <div className="payment-summary-card">
          <div className="payment-summary-icon">
            <XCircle size={19} />
          </div>

          <div>
            <span>Failed</span>
            <strong>₦{failedPayments.toLocaleString()}</strong>
          </div>
        </div>
      </div>

      <div className="payments-toolbar">
        <div className="payments-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search payments..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value)
          }
        >
          <option>All Status</option>
          <option>Successful</option>
          <option>Pending</option>
          <option>Failed</option>
        </select>

        <select
          value={methodFilter}
          onChange={(event) =>
            setMethodFilter(event.target.value)
          }
        >
          <option>All Methods</option>
          <option>Paystack</option>
        </select>
      </div>

      <div className="payments-table-card">
        <table className="payments-table">
          <thead>
            <tr>
              <th>Payment ID</th>
              <th>Order</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
              <th>Date</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {filteredPayments.map((payment) => (
              <tr key={payment.id}>
                <td>
                  <strong>{payment.id}</strong>
                </td>

                <td>{payment.order}</td>

                <td>{payment.customer}</td>

                <td>
                  <strong>₦{Number(payment.amount).toLocaleString()}</strong>
                </td>

                <td>{payment.method}</td>

                <td>
                  <span
                    className={`payment-page-status ${payment.status.toLowerCase()}`}
                  >
                    {payment.status}
                  </span>
                </td>

                <td className="payment-date">
                  {payment.date}
                </td>

                <td>
                  <Link
  to={`/admin/payments/${payment.id}`}
  className="payment-view-btn"
  title="View Payment"
>
  <Eye size={16} />
</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminPayments;