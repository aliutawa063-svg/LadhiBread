import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Heart,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";

import Header from "../../components/customer/Header";
import BottomNav from "../../components/customer/BottomNav";
import { useCart } from "../../context/CartContext";

import {
  getWishlist,
  removeFromWishlist,
} from "../../services/api";

import "./Wishlist.css";

const API_URL = import.meta.env.VITE_API_URL;

function Wishlist() {
  const { addToCart } = useCart();

  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadWishlist() {
    try {
      setLoading(true);
      const data = await getWishlist();
      setWishlist(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadWishlist();
  }, []);

  async function handleRemove(productId) {
    try {
      await removeFromWishlist(productId);

      setWishlist((current) =>
        current.filter(
          (product) => product.product_id !== productId
        )
      );
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleAddToCart(product) {
    if (product.stock <= 0 || !product.is_available) {
      alert("This product is currently out of stock.");
      return;
    }

    await addToCart({
      id: product.product_id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
      stock: product.stock,
      is_available: product.is_available,
    });
  }

  return (
    <div className="wishlist-page">

      <Header />

      <main className="wishlist-content">

        <Link
          to="/profile"
          className="wishlist-back"
        >
          <ArrowLeft size={18} />
          Back to Profile
        </Link>

        <section className="wishlist-heading">

          <div>
            <p>YOUR FAVOURITES</p>

            <h1>Wishlist</h1>

            <span>
              Save the breads you love for later.
            </span>
          </div>

          <div className="wishlist-heading-icon">
            <Heart size={25} />
          </div>

        </section>

        {loading && (
          <section className="wishlist-message">
            <p>Loading your favourites...</p>
          </section>
        )}

        {error && (
          <section className="wishlist-message error">
            <p>{error}</p>
          </section>
        )}

        {!loading && !error && wishlist.length === 0 && (

          <section className="empty-wishlist">

            <div className="empty-wishlist-icon">
              <Heart size={35} />
            </div>

            <h2>Your wishlist is empty</h2>

            <p>
              Found something you love?
              Save it here for later.
            </p>

            <Link
              to="/shop"
              className="wishlist-shop-button"
            >
              Discover Our Breads
            </Link>

          </section>
        )}

        {!loading && !error && wishlist.length > 0 && (

          <section className="wishlist-grid">

            {wishlist.map((product) => {

              const isOutOfStock =
                product.stock === 0 ||
                !product.is_available;

              return (
                <article
                  className="wishlist-card"
                  key={product.id}
                >

                  <Link
                    to={`/product/${product.product_id}`}
                    className="wishlist-image"
                  >
                    <img
                      src={
                        product.image
                          ? product.image.startsWith("http")
                            ? product.image
                            : `${API_URL}${product.image}`
                          : "/images/bread-placeholder.png"
                      }
                      alt={product.name}
                    />
                  </Link>

                  <div className="wishlist-info">

                    <p>
                      {product.category}
                    </p>

                    <Link
                      to={`/product/${product.product_id}`}
                    >
                      <h2>
                        {product.name}
                      </h2>
                    </Link>

                    {isOutOfStock && (
                      <small className="wishlist-stock out-of-stock">
                        Out of stock
                      </small>
                    )}

                    {!isOutOfStock &&
                      product.stock <= 5 && (
                        <small className="wishlist-stock low-stock">
                          Only {product.stock} left
                        </small>
                      )}

                    <div className="wishlist-bottom">

                      <strong>
                        ₦{product.price.toLocaleString()}
                      </strong>

                      <div className="wishlist-actions">

                        <button
                          className="wishlist-cart-button"
                          aria-label={`Add ${product.name} to cart`}
                          disabled={isOutOfStock}
                          onClick={() =>
                            handleAddToCart(product)
                          }
                        >
                          <ShoppingCart size={17} />
                        </button>

                        <button
                          className="wishlist-remove-button"
                          aria-label={`Remove ${product.name} from wishlist`}
                          onClick={() =>
                            handleRemove(
                              product.product_id
                            )
                          }
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>

                    </div>

                  </div>

                </article>
              );
            })}

          </section>
        )}

      </main>

      <BottomNav />

    </div>
  );
}

export default Wishlist;