
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import Header from "../../components/customer/Header";
import HeroSection from "../../components/customer/HeroSection";
import CategoryCard from "../../components/customer/CategoryCard";
import ProductCard from "../../components/customer/ProductCard";
import BottomNav from "../../components/customer/BottomNav";
import SearchBar from "../../components/customer/SearchBar";

import { getProducts } from "../../services/api";

import "./Home.css";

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
    name: "Special Bread",
    icon: "🥐",
  },
];

function Home() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const popularProducts = products.slice(0, 3);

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

        {/* Popular Products */}
        <section className="home-section">
          <div className="section-heading">
            <h2>Popular Breads</h2>

            <Link to="/shop">
              See all
            </Link>
          </div>

          {loading && (
            <p className="home-message">
              Loading fresh bread...
            </p>
          )}

          {error && (
            <p className="home-message error">
              {error}
            </p>
          )}

          {!loading && !error && (
            <div className="products-container">
              {popularProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          )}

          {!loading && !error && popularProducts.length === 0 && (
            <p className="home-message">
              No bread available right now 🍞
            </p>
          )}
        </section>
      </main>

      <BottomNav />
    </div>
  );
}

export default Home;
