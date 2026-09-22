import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import {
  getCart,
  addToCartAPI,
  updateCartAPI,
  removeFromCartAPI,
  clearCartAPI
} from "../services/api";

import { useAuth } from "./AuthContext";


const CartContext = createContext(null);


export function CartProvider({ children }) {

  const { user, isLoggedIn } = useAuth();

  const [cartItems, setCartItems] = useState([]);

  const [loading, setLoading] = useState(false);


  async function loadCart() {

    if (!user) {
      setCartItems([]);
      return;
    }

    try {

      setLoading(true);

      const data = await getCart();

      setCartItems(data);

    } catch (error) {

      console.error(
        "Failed to load cart:",
        error
      );

    } finally {

      setLoading(false);

    }

  }


  useEffect(() => {

    if (isLoggedIn && user) {
      loadCart();
    } else {
      setCartItems([]);
    }

  }, [isLoggedIn, user]);


  async function addToCart(product, quantity = 1) {

    if (!user) {

      alert("Please login to add items to your cart.");

      return;

    }

    try {

      await addToCartAPI(
        product.id,
        quantity
      );

      await loadCart();

    } catch (error) {

      console.error(
        "Add to cart error:",
        error
      );

      alert(error.message);

    }

  }

  async function updateQuantity(
    itemId,
    quantity
  ) {

    if (!user) return;

    try {

      await updateCartAPI(
        itemId,
        quantity
      );

      await loadCart();

    } catch (error) {

      console.error(
        "Update cart error:",
        error
      );

      alert(error.message);

    }

  }


  async function removeFromCart(itemId) {

    if (!user) return;

    try {

      await removeFromCartAPI(
        itemId
      );

      await loadCart();

    } catch (error) {

      console.error(
        "Remove cart error:",
        error
      );

      alert(error.message);

    }

  }


  async function clearCart() {

    if (!user) return;

    try {

      await clearCartAPI();

      setCartItems([]);

    } catch (error) {

      console.error(
        "Clear cart error:",
        error
      );

      alert(error.message);

    }

  }


  const cartCount =
    cartItems.reduce(
      (total, item) =>
        total + item.quantity,
      0
    );


  const cartTotal =
    cartItems.reduce(
      (total, item) =>
        total + item.subtotal,
      0
    );


  return (

    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal,
        loading
      }}
    >

      {children}

    </CartContext.Provider>

  );

}


export function useCart() {

  return useContext(CartContext);

}