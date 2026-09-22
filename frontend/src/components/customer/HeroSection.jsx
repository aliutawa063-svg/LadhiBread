
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import "./HeroSection.css";

function HeroSection() {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <p className="hero-small-text">FRESH FROM THE OVEN</p>

        <h1>
          Fresh bread,
          <br />
          made with love.
        </h1>

        <p className="hero-description">
          Delicious, freshly baked bread delivered straight to your doorstep.
        </p>

        <Link to="/shop" className="hero-button">
          Order Fresh Bread
          <ArrowRight size={18} />
        </Link>
      </div>

      <div className="hero-bread">
        <div className="bread-circle">
          <img
            src="https://images.unsplash.com/photo-1509440159596-0249088772ff"
            alt="Freshly baked bread"
          />
        </div>
      </div>

      <div className="hero-decoration hero-decoration-one"></div>
      <div className="hero-decoration hero-decoration-two"></div>
    </section>
  );
}

export default HeroSection;
