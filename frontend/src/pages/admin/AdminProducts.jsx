import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  MoreVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { getAdminProducts, deleteAdminProduct } from "../../services/api";
import "./AdminProducts.css";

const API_URL = import.meta.env.VITE_API_URL;

function AdminProducts() {

  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") || "";

  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState(searchQuery);
  const [category, setCategory] = useState("All Categories");
  const [status, setStatus] = useState("All Status");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminProducts();
      setProducts(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(productId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    try {
      await deleteAdminProduct(productId);

      setProducts((prevProducts) =>
        prevProducts.filter(
          (product) => product.id !== productId
        )
      );

      alert("Product deleted successfully!");
    } catch (error) {
      alert(error.message);
    }
  }

const filteredProducts = products.filter((product) => {
  const search = searchTerm.toLowerCase();

const matchesSearch =
  product.name.toLowerCase().includes(search) ||
  product.category.toLowerCase().includes(search) ||
  product.description?.toLowerCase().includes(search);

  const matchesCategory =
    category === "All Categories" ||
    product.category === category;

  const matchesStatus =
    status === "All Status" ||
    (status === "Available" && product.is_available) ||
    (status === "Unavailable" && !product.is_available);

  return matchesSearch && matchesCategory && matchesStatus;
});

  return (
    <div className="admin-products">

      <div className="products-heading">
        <div>
          <h1>Products</h1>
          <p>Manage your LadhiBread products.</p>
        </div>

        <Link
          to="/admin/products/add"
          className="add-product-btn"
        >
          <Plus size={18} />
          Add Product
        </Link>
      </div>

      <div className="products-toolbar">

        <div className="product-search">
          <Search size={18} />

         <input 
  type="text" 
  placeholder="Search products..."
  value={searchTerm}
  onChange={(e) => setSearchTerm(e.target.value)}
/>
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>All Categories</option>
          <option>Butter Bread</option>
          <option>Healthy Bread</option>
          <option>Family Bread</option>
          <option>Sliced Bread</option>
          <option>Sweet Bread</option>
          <option>Sardine Bread</option>
          <option>Coconut Bread</option>
        </select>

       <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option>All Status</option>
          <option>Available</option>
          <option>Unavailable</option>
        </select>

      </div>

      {loading && (
        <p className="products-message">
          Loading products...
        </p>
      )}

      {error && (
        <p className="products-message error">
          {error}
        </p>
      )}

      {!loading && !error && (
        <div className="products-table-card">

          <table className="products-table">

            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>

            <tbody>

             {filteredProducts.map((product) => (
                <tr key={product.id}>

                  <td>
                    <div className="product-info">

                      <div className="product-image">
                        {product.image ? (
                          <img
                           src={
                              product.image.startsWith("http")
                                ? product.image
                                : `${API_URL}${product.image}`
                            }
                            alt={product.name}
                          />
                        ) : (
                          "🍞"
                        )}
                      </div>

                      <strong>{product.name}</strong>

                    </div>
                  </td>

                  <td>{product.category}</td>

                  <td>
                    <strong>
                      ₦{Number(product.price).toLocaleString()}
                    </strong>
                  </td>

                  <td>{product.stock}</td>

                  <td>
                    <span
                      className={
                        product.is_available
                          ? "product-status available"
                          : "product-status unavailable"
                      }
                    >
                      {product.is_available
                        ? "Available"
                        : "Unavailable"}
                    </span>
                  </td>

                  <td>
                    <div className="product-actions">

                      <Link
                        to={`/admin/products/edit/${product.id}`}
                        className="edit-product-btn"
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </Link>

                      <button
                        title="Delete"
                        onClick={() => handleDelete(product.id)}
                      >
                        <Trash2 size={16} />
                      </button>

                      <button title="More">
                        <MoreVertical size={16} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      )}

    </div>
  );
}

export default AdminProducts;