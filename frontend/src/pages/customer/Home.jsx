
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import Header from "../../components/customer/Header";
import HeroSection from "../../components/customer/HeroSection";
import CategoryCard from "../../components/customer/CategoryCard";
import ProductCard from "../../components/customer/ProductCard";
import BottomNav from "../../components/customer/BottomNav";
import SearchBar from "../../components/customer/SearchBar";

import { getPopularToday, getBreadOfTheDay, } from "../../services/api";

import "./Home.css";
const API_URL = import.meta.env.VITE_API_URL;

const categories = [
  {
    name: "Family Bread",
    icon: "🍞",
  },
  {
    name: "Butter Bread",
    icon: "🧈",
  },
  {
    name: "Sweet Bread",
    icon: "🥖",
  },
  {
    name: "Sardine Bread",
    icon: "🥐",
  },
];

function Home() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [breadOfTheDay, setBreadOfTheDay] = useState(null);
  useEffect(() => {
    const savedProducts =
      JSON.parse(
        localStorage.getItem("ladhibread_recently_viewed")
      ) || [];

    setRecentlyViewed(savedProducts);
  }, []);

  const [popularToday, setPopularToday] = useState([]);
  useEffect(() => {
    async function loadPopularToday() {
      try {
        const data = await getPopularToday();
        setPopularToday(data);
      } catch (error) {
        console.error(
          "Failed to load popular products:",
          error
        );
      }
    }

    loadPopularToday();
  }, []);

  useEffect(() => {
    async function loadBreadOfTheDay() {
      try {
        const data = await getBreadOfTheDay();
        setBreadOfTheDay(data);
      } catch (error) {
        console.error(
          "Failed to load bread of the day:",
          error
        );
      }
    }

    loadBreadOfTheDay();
  }, []);

function handleSearch() {
  const query = searchTerm.trim();

  if (!query) {
    navigate("/shop");
    return;
  }

  navigate(`/shop?search=${encodeURIComponent(query)}`);
}

  return (
    <div className="home-page">
      <Header />

      <SearchBar
        value={searchTerm}
        onChange={setSearchTerm}
        onSubmit={handleSearch}
      />

      <main className="home-content">
        <HeroSection />

        {/* Categories */}
        <section className="home-section">
          <div className="section-heading">
            <h2>What are you craving?</h2>
          </div>

          <div className="categories-container">
            {categories.map((category) => (
              <CategoryCard
                key={category.name}
                icon={category.icon}
                name={category.name}
              />
            ))}
          </div>
        </section>

        {breadOfTheDay && (
  <section className="bread-of-the-day-section">
    <div className="bread-of-the-day-image">
      <img
        src={
          breadOfTheDay.image
            ? breadOfTheDay.image.startsWith("http")
              ? breadOfTheDay.image
              : `${API_URL}${breadOfTheDay.image}`
            : "/images/bread-placeholder.png"
        }
        alt={breadOfTheDay.name}
      />
    </div>

    <div className="bread-of-the-day-content">
      <span className="bread-of-the-day-label">
        🍞 BREAD OF THE DAY
      </span>

      <h2>{breadOfTheDay.name}</h2>

      <p>{breadOfTheDay.description}</p>

      <div className="bread-of-the-day-bottom">
        <strong>
          ₦{Number(breadOfTheDay.price).toLocaleString()}
        </strong>

        <Link
          to={`/product/${breadOfTheDay.id}`}
          className="bread-of-the-day-button"
        >
          View Bread
        </Link>
      </div>
    </div>
  </section>
)}

        {/* Popular Today */}
{popularToday.length > 0 && (
  <section className="popular-today-section">
    <div className="popular-today-header">
      <div>
        <h2>🔥 Popular Today</h2>
        <p>What everyone is enjoying today</p>
      </div>

      <Link
        to="/shop"
        className="popular-today-link"
      >
        View Shop
      </Link>
    </div>

    <div className="popular-today-grid">
      {popularToday.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
        />
      ))}
    </div>
  </section>
)}

{/* Recently Viewed */}
{recentlyViewed.length > 0 && (
  <section className="recently-viewed-section">
    <div className="recently-viewed-header">
      <div>
        <h2>Recently Viewed</h2>
        <p>Products you checked out recently</p>
      </div>

      <Link
        to="/shop"
        className="recently-viewed-link"
      >
        View Shop
      </Link>
    </div>

    <div className="recently-viewed-grid">
      {recentlyViewed.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
        />
      ))}
    </div>
  </section>
)}
      </main>

      <BottomNav />
    </div>
  );
}

export default Home;
