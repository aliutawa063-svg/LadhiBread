import { ArrowLeft, Minus, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

import Header from "../../components/customer/Header";
import BottomNav from "../../components/customer/BottomNav";
import { useCart } from "../../context/CartContext";

import "./Cart.css";

const API_URL = import.meta.env.VITE_API_URL;

function Cart() {
  const {
    cartItems,
    cartTotal,
    updateQuantity,
    removeFromCart,
  } = useCart();

  return (
    <div className="cart-page">

      <Header />

      <main className="cart-content">

        <Link to="/shop" className="cart-back-button">
          <ArrowLeft size={18} />
          Continue Shopping
        </Link>

        <div className="cart-heading">
          <div>
            <p>YOUR ORDER</p>
            <h1>Your Cart</h1>
          </div>

          <span>
            {cartItems.length}{" "}
            {cartItems.length === 1
              ? "item"
              : "items"}
          </span>
        </div>

        {cartItems.length === 0 ? (

          <section className="empty-cart">

            <div className="empty-cart-icon">
              🛒
            </div>

            <h2>Your cart is empty</h2>

            <p>
              Looks like you haven't added
              any fresh bread yet.
            </p>

            <Link
              to="/shop"
              className="start-shopping-button"
            >
              Browse Our Breads
            </Link>

          </section>

        ) : (

          <section className="cart-layout">

            <div className="cart-items">

              {cartItems.map((item) => {

                const stock = item.stock ?? 0;
                const isOutOfStock = stock === 0;
                const isAtStockLimit =
                  item.quantity >= stock;

                return (
                  <article
                    key={item.id}
                    className="cart-item"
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
                      className="cart-item-image"
                    />

                    <div className="cart-item-info">

                      <p>
                        {item.category}
                      </p>

                      <h2>
                        {item.name}
                      </h2>

                      <span className="cart-item-price">
                        ₦{item.price.toLocaleString()}
                      </span>

                      {isOutOfStock ? (
                        <small className="cart-stock out-of-stock">
                          Out of stock
                        </small>
                      ) : stock <= 5 ? (
                        <small className="cart-stock low-stock">
                          Only {stock} left
                        </small>
                      ) : null}

                      <div className="cart-item-bottom">

                        <div className="cart-quantity">

                          <button
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.quantity - 1
                              )
                            }
                            disabled={item.quantity <= 1}
                          >
                            <Minus size={15} />
                          </button>

                          <span>
                            {item.quantity}
                          </span>

                          <button
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.quantity + 1
                              )
                            }
                            disabled={
                              isOutOfStock ||
                              isAtStockLimit
                            }
                          >
                            <Plus size={15} />
                          </button>

                        </div>

                        <button
                          className="remove-item"
                          onClick={() =>
                            removeFromCart(item.id)
                          }
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>

                    </div>

                    <strong className="cart-item-total">
                      ₦
                      {(
                        item.price *
                        item.quantity
                      ).toLocaleString()}
                    </strong>

                  </article>
                );
              })}

            </div>

            <aside className="cart-summary">

              <h2>Order Summary</h2>

              <div className="summary-row">
                <span>Subtotal</span>

                <strong>
                  ₦{cartTotal.toLocaleString()}
                </strong>
              </div>

              <div className="summary-row">
                <span>Delivery</span>

                <span>
                  Calculated at checkout
                </span>
              </div>

              <div className="summary-divider"></div>

              <div className="summary-total">
                <span>Total</span>

                <strong>
                  ₦{cartTotal.toLocaleString()}
                </strong>
              </div>

              <Link
                to="/checkout"
                className="checkout-button"
              >
                Proceed to Checkout
              </Link>

            </aside>

          </section>

        )}

      </main>

      <BottomNav />

    </div>
  );
}

export default Cart;