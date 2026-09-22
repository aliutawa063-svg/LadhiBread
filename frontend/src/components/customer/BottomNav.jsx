import {
  Home,
  ShoppingBag,
  Package,
  User
} from "lucide-react";

import { NavLink } from "react-router-dom";

import "./BottomNav.css";

function BottomNav() {
  return (
    <nav className="bottom-nav">

      <NavLink to="/home" className="nav-item">
        <Home size={21} />
        <span>Home</span>
      </NavLink>

      <NavLink to="/shop" className="nav-item">
        <ShoppingBag size={21} />
        <span>Shop</span>
      </NavLink>

      <NavLink to="/orders" className="nav-item">
        <Package size={21} />
        <span>Orders</span>
      </NavLink>

      <NavLink to="/profile" className="nav-item">
        <User size={21} />
        <span>Profile</span>
      </NavLink>

    </nav>
  );
}

export default BottomNav;