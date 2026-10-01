import { Heart, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useCart } from "../../context/CartContext";
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} from "../../services/api";
import "./ProductCard.css";

const API_URL = import.meta.env.VITE_API_URL;

function ProductCard({ product }) {
  const { addToCart } = useCart();

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [showWishlistCelebration, setShowWishlistCelebration] =
  useState(false);

  const isOutOfStock =
    product.stock === 0 || !product.is_available;

  useEffect(() => {
    async function checkWishlist() {
      const token = localStorage.getItem("ladhibread_token");

      if (!token) return;

      try {
        const wishlist = await getWishlist();

        const alreadyWishlisted = wishlist.some(
          (item) => item.product_id === product.id
        );

        setIsWishlisted(alreadyWishlisted);
      } catch (error) {
        console.error("Failed to check wishlist:", error);
      }
    }

    checkWishlist();
  }, [product.id]);

  async function handleWishlist() {
    const token = localStorage.getItem("ladhibread_token");

    if (!token) {
      alert("Please login to use your wishlist.");
      return;
    }

    try {
      setWishlistLoading(true);

      if (isWishlisted) {
        await removeFromWishlist(product.id);
        setIsWishlisted(false);
      } else {
        await addToWishlist(product.id);
setIsWishlisted(true);

setShowWishlistCelebration(true);

setTimeout(() => {
  setShowWishlistCelebration(false);
}, 1800);
      }
    } catch (error) {
      alert(error.message);
    } finally {
      setWishlistLoading(false);
    }
  }

  return (
    <article className="product-card">
      <div className="product-image">
        <Link to={`/product/${product.id}`}>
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

        <button
          className={`wishlist-heart ${
            isWishlisted ? "active" : ""
          }`}
          onClick={handleWishlist}
          disabled={wishlistLoading}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
        >
          <Heart
            size={19}
            fill={isWishlisted ? "currentColor" : "none"}
          />
        </button>
        {showWishlistCelebration && (
          <div className="wishlist-celebration">
            <Heart size={13} fill="currentColor" />
            <span>Added to your favourites</span>
          </div>
        )}
      </div>

      <div className="product-info">
        <p className="product-category">
          {product.category}
        </p>

        <Link to={`/product/${product.id}`}>
          <h3>{product.name}</h3>
        </Link>

        <div className="product-bottom">
          <div>
            <span className="product-price">
              ₦{product.price.toLocaleString()}
            </span>

            {product.stock > 0 && product.stock <= 5 && (
              <small className="low-stock">
                Only {product.stock} left
              </small>
            )}

            {isOutOfStock && (
              <small className="out-of-stock">
                Out of stock
              </small>
            )}
          </div>

          <button
            className="add-product-button"
            aria-label={`Add ${product.name} to cart`}
            disabled={isOutOfStock}
            onClick={() => addToCart(product)}
          >
            <Plus size={18} />
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;