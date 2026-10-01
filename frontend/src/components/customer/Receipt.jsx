
import "./Receipt.css";

function Receipt({ order }) {
  if (!order) return null;

  return (
    <div className="receipt">
      <div className="receipt-header">
        <div className="receipt-brand">
          <h1>LadhiBread</h1>
          <span>ORDER RECEIPT</span>
        </div>
      </div>

      <div className="receipt-title">
        <div>
          <h2>Thank you for your order!</h2>
          <p>Your fresh bread is being prepared.</p>
        </div>

        <span className="receipt-order-number">
          #{String(order.id).padStart(6, "0")}
        </span>
      </div>

      <div className="receipt-info">
        <div>
          <span>Customer</span>
          <strong>{order.customer_name}</strong>
        </div>

        <div>
          <span>Date</span>
          <strong>
            {new Date(order.created_at).toLocaleDateString()}
          </strong>
        </div>

        <div>
          <span>Delivery</span>
          <strong>
            {order.delivery_method === "delivery"
              ? "Delivery"
              : "Pickup"}
          </strong>
        </div>

        <div>
          <span>Payment</span>
          <strong className="receipt-payment-status">
            {order.payment_status}
          </strong>
        </div>
      </div>

      <div className="receipt-items">
        <div className="receipt-items-header">
          <span>Order Items</span>
          <span>Amount</span>
        </div>

        {order.items?.map((item) => (
          <div className="receipt-item" key={item.id}>
            <div>
              <strong>{item.product_name}</strong>
              <small>
                {item.quantity} × ₦
                {Number(item.price).toLocaleString()}
              </small>
            </div>

            <span>
              ₦
              {Number(
                item.price * item.quantity
              ).toLocaleString()}
            </span>
          </div>
        ))}
      </div>

      <div className="receipt-total">
        <span>Total Paid</span>
        <strong>
          ₦{Number(order.total_amount).toLocaleString()}
        </strong>
      </div>

      <div className="receipt-status">
        <span>Order Status</span>

        <strong>
          {order.status}
        </strong>
      </div>

      {order.delivery_method === "delivery" &&
        order.delivery_address && (
          <div className="receipt-address">
            <span>Delivery Address</span>
            <p>{order.delivery_address}</p>
          </div>
        )}

      <div className="receipt-footer">
        <strong>Thank you for choosing LadhiBread ❤️</strong>
        <p>Fresh bread, made with love.</p>
      </div>
    </div>
  );
}

export default Receipt;