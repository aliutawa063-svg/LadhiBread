import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  Minus,
  Plus,
  ShoppingCart
} from "lucide-react";

import { getProduct, getWishlist,
  addToWishlist,
  removeFromWishlist } from "../../services/api";
import { useCart } from "../../context/CartContext";

import Header from "../../components/customer/Header";
import BottomNav from "../../components/customer/BottomNav";

import "./ProductDetails.css";

const API_URL = import.meta.env.VITE_API_URL;

function ProductDetails() {

  const { productId } = useParams();

  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);

  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);


  useEffect(() => {

    async function loadProduct() {

      try {

        const data = await getProduct(productId);

        setProduct(data);
        const savedProducts =
          JSON.parse(
            localStorage.getItem("ladhibread_recently_viewed")
          ) || [];

        const productExists = savedProducts.some(
          (item) => item.id === data.id
        );

        const updatedProducts = [
          data,
          ...savedProducts.filter(
            (item) => item.id !== data.id
          ),
        ].slice(0, 4);

        localStorage.setItem(
          "ladhibread_recently_viewed",
          JSON.stringify(updatedProducts)
        );

      } catch (err) {

        setError(err.message);

      } finally {

        setLoading(false);

      }

    }

    loadProduct();

  }, [productId]);

useEffect(() => {
  async function checkWishlist() {
    const token = localStorage.getItem("ladhibread_token");

    if (!token) return;

    try {
      const wishlist = await getWishlist();

      const alreadyWishlisted = wishlist.some(
        (item) => item.product_id === Number(productId)
      );

      setIsWishlisted(alreadyWishlisted);
    } catch (error) {
      console.error("Failed to check wishlist:", error);
    }
  }

  checkWishlist();
}, [productId]);


  const increaseQuantity = () => {
    setQuantity((current) =>
      current < product.stock
        ? current + 1
        : current
    );
  };


  const decreaseQuantity = () => {

    setQuantity((current) =>
      current > 1 ? current - 1 : 1
    );

  };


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
    }
  } catch (error) {
    alert(error.message);
  } finally {
    setWishlistLoading(false);
  }
}


  if (loading) {

    return (

      <div className="product-details-page">

        <Header />

        <main className="product-details-content">

          <p className="product-message">
            Loading fresh bread...
          </p>

        </main>

        <BottomNav />

      </div>

    );

  }


  if (error || !product) {

    return (

      <div className="product-details-page">

        <Header />

        <main className="product-details-content">

          <div className="product-not-found">

            <h1>
              Product not found
            </h1>

            <p>
              {error || "We couldn't find this bread."}
            </p>

            <Link to="/shop">
              Back to Shop
            </Link>

          </div>

        </main>

        <BottomNav />

      </div>

    );

  }

  const isOutOfStock =
  product.stock === 0 || !product.is_available;

  const totalPrice =
    product.price * quantity;


  return (

    <div className="product-details-page">

      <Header />


      <main className="product-details-content">


        <Link
          to="/shop"
          className="back-button"
        >

          <ArrowLeft size={19} />

          Back to Shop

        </Link>



        <section className="product-details-card">


          <div className="details-image">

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
          </div>



          <div className="details-info">


            <p className="details-category">
              {product.category}
            </p>

<div className="details-title-row">
  <h1>{product.name}</h1>

  <button
    className={`details-wishlist-button ${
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
      size={22}
      fill={isWishlisted ? "currentColor" : "none"}
    />
  </button>
</div>


           <p className="details-price">
              ₦{product.price.toLocaleString()}
            </p>

            {product.stock > 0 && product.stock <= 5 && (
              <p className="details-stock low-stock">
                Only {product.stock} left in stock
              </p>
            )}

            {product.stock === 0 && (
              <p className="details-stock out-of-stock">
                Out of stock
              </p>
            )}

            <p className="details-description">
              {product.description}
            </p>


            <div className="details-divider"></div>



            <div className="quantity-section">

              <span>
                Quantity
              </span>


              <div className="quantity-control">

                <button
                  onClick={decreaseQuantity}
                  disabled={quantity <= 1 || isOutOfStock}
                  aria-label="Decrease quantity"
                >
                  <Minus size={17} />
                </button>


                <span>
                  {quantity}
                </span>


               <button
                  onClick={increaseQuantity}
                  disabled={
                    quantity >= product.stock || isOutOfStock
                  }
                  aria-label="Increase quantity"
                >
                  <Plus size={17} />
                </button>

              </div>

            </div>



            <button
              className="add-to-cart-button"
              onClick={() => addToCart(product, quantity)}
              disabled={isOutOfStock}
            >
              <ShoppingCart size={19} />

              <span>
                {isOutOfStock ? "Out of Stock" : "Add to Cart"}
              </span>

              {!isOutOfStock && (
                <strong>
                  ₦{totalPrice.toLocaleString()}
                </strong>
              )}
            </button>


          </div>

        </section>


      </main>


      <BottomNav />

    </div>

  );

}


export default ProductDetails;