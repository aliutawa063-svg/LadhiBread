import { useState } from "react";
import { useNavigate} from "react-router-dom";
import { createAdminProduct, uploadAdminProductImage, } from "../../services/api";
import { ArrowLeft, Upload, ImagePlus } from "lucide-react";
import { Link } from "react-router-dom";

import "./AddProduct.css";

function AddProduct() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    stock: "",
    description: "",
  });

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleImageChange(e) {
    const file = e.target.files[0];

    if (!file) return;

    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  }

async function handleSubmit(e) {
  e.preventDefault();

  try {
    const data = await createAdminProduct({
      name: formData.name,
      category: formData.category,
      price: Number(formData.price),
      stock: Number(formData.stock),
      description: formData.description,
    });

    const productId = data.product.id;

    if (image) {
      await uploadAdminProductImage(productId, image);
    }

    alert("Product added successfully!");
    navigate("/admin/products");

  } catch (error) {
    alert(error.message);
  }
}

  return (
    <div className="add-product">

      <div className="add-product-heading">

        <div>
          <Link to="/admin/products" className="back-link">
            <ArrowLeft size={17} />
            Back to Products
          </Link>

          <h1>Add New Product</h1>
          <p>Add a new bread product to your store.</p>
        </div>

      </div>

      <form
        className="product-form"
        onSubmit={handleSubmit}
      >

        <div className="form-section">

          <h2>Product Information</h2>
          <p>Enter the basic details of your bread.</p>

          <div className="form-grid">

            <div className="form-group">
              <label>Product Name</label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Ladhi Family Bread"
                required
              />
            </div>

            <div className="form-group">
              <label>Category</label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">Select category</option>
                  <option>Family Bread</option>
                  <option>Butter Bread</option>
                  <option>Sliced Bread</option>
                  <option>Sardine Bread</option>
                  <option>Coconut Bread</option>
              </select>
            </div>

            <div className="form-group">
              <label>Price (₦)</label>

              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="1200"
                min="0"
                required
              />
            </div>

            <div className="form-group">
              <label>Stock Quantity</label>

              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                placeholder="50"
                min="0"
                required
              />
            </div>

          </div>

          <div className="form-group full-width">
            <label>Description</label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="5"
              placeholder="Describe this bread..."
            />
          </div>

        </div>

        <div className="form-section">

          <h2>Product Image</h2>
          <p>Upload a clear image of your bread.</p>

          <label className="image-upload">

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageChange}
            />

            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Product preview"
                className="product-image-preview"
              />
            ) : (
              <>
                <div className="upload-icon">
                  <ImagePlus size={30} />
                </div>

                <strong>Upload product image</strong>

                <span>
                  PNG, JPG or WEBP up to 5MB
                </span>
              </>
            )}

            <button type="button">
              <Upload size={16} />
              {image ? "Change Image" : "Choose Image"}
            </button>

          </label>

        </div>

        <div className="form-actions">

          <Link
            to="/admin/products"
            className="cancel-btn"
          >
            Cancel
          </Link>

          <button
            type="submit"
            className="save-product-btn"
          >
            Add Product
          </button>

        </div>

      </form>

    </div>
  );
}

export default AddProduct;