import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";

import { getProducts } from "../../services/api";

import Header from "../../components/customer/Header";
import ProductCard from "../../components/customer/ProductCard";
import BottomNav from "../../components/customer/BottomNav";

import "./Shop.css";


const categories = [
  "All",
  "Family Bread",
  "Butter Bread",
  "Sweet Bread",
  "Healthy Bread",
  "Sardine Bread",
  "Coconut Bread",
];


function Shop() {

  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();

  const [selectedCategory, setSelectedCategory] =  useState(searchParams.get("category") || "All");

  const [searchTerm, setSearchTerm] = useState(
  searchParams.get("search") || ""
);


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

  useEffect(() => {
    const currentSearch = searchParams.get("search") || "";

    if (currentSearch !== searchTerm) {
      if (searchTerm.trim()) {
        searchParams.set("search", searchTerm.trim());
      } else {
        searchParams.delete("search");
      }

      setSearchParams(searchParams);
    }
  }, [searchTerm]);

  useEffect(() => {
    const currentCategory =
      searchParams.get("category") || "All";

    if (currentCategory !== selectedCategory) {
      if (selectedCategory === "All") {
        searchParams.delete("category");
      } else {
        searchParams.set("category", selectedCategory);
      }

      setSearchParams(searchParams);
    }
  }, [selectedCategory]);

  const filteredProducts = products.filter(
    (product) => {

      const matchesCategory =
        selectedCategory === "All" ||
        product.category === selectedCategory;


      const matchesSearch =
        product.name
          .toLowerCase()
          .includes(searchTerm.toLowerCase());


      return (
        matchesCategory &&
        matchesSearch
      );

    }
  );


  return (

    <div className="shop-page">

      <Header />


      <main className="shop-content">


        {/* Page heading */}

        <section className="shop-heading">

          <p>OUR BAKERY</p>

          <h1>Freshly Baked</h1>

          <span>
            Choose your favourite bread and
            have it delivered to your doorstep.
          </span>

        </section>



        {/* Search */}

        <section className="shop-search">

          <Search size={20} />

          <input
            type="text"
            placeholder="Search for bread..."
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(event.target.value)
            }
          />

        </section>



        {/* Categories */}

        <section className="shop-categories">

          {categories.map((category) => (

            <button
              key={category}

              className={
                selectedCategory === category
                  ? "category-filter active"
                  : "category-filter"
              }

              onClick={() =>
                setSelectedCategory(category)
              }
            >

              {category}

            </button>

          ))}

        </section>



        {/* Loading */}

        {loading && (

          <p className="shop-message">
            Loading fresh bread...
          </p>

        )}



        {/* Error */}

        {error && (

          <p className="shop-message error">
            {error}
          </p>

        )}



        {/* Products */}

        {!loading && !error && (

          <section className="shop-products">


            <div className="shop-products-header">

              <h2>

                {selectedCategory === "All"
                  ? "All Breads"
                  : selectedCategory}

              </h2>


              <span>

                {filteredProducts.length}{" "}
                {filteredProducts.length === 1
                  ? "product"
                  : "products"}

              </span>

            </div>



            {filteredProducts.length === 0 ? (

              <div className="no-products">

                <h3>No bread found 🍞</h3>

                <p>
                  Try another search or category.
                </p>

              </div>

            ) : (

              <div className="shop-product-grid">

                {filteredProducts.map(
                  (product) => (

                    <ProductCard
                      key={product.id}
                      product={product}
                    />

                  )
                )}

              </div>

            )}

          </section>

        )}

      </main>


      <BottomNav />

    </div>

  );

}


export default Shop;