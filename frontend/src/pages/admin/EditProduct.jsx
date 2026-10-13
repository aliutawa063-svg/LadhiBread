import { useEffect, useState } from "react";
import { ArrowLeft, Upload, ImagePlus } from "lucide-react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  getAdminProduct,
  updateAdminProduct,
  uploadAdminProductImage,
} from "../../services/api";
import "./AddProduct.css";

const API_URL = import.meta.env.VITE_API_URL;

function EditProduct() {
  const { productId } = useParams();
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
const [currentImage, setCurrentImage] = useState("");
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

useEffect(() => {
  loadProduct();
}, [productId]);

async function loadProduct() {
  try {
    setLoading(true);

    const data = await getAdminProduct(productId);

    setFormData({
      name: data.name || "",
      category: data.category || "",
      price: data.price ?? "",
      stock: data.stock ?? "",
      description: data.description || "",
    });

    setCurrentImage(data.image || "");
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
}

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
    await updateAdminProduct(productId, {
      name: formData.name,
      category: formData.category,
      price: Number(formData.price),
      stock: Number(formData.stock),
      description: formData.description,
    });

    if (image) {
      await uploadAdminProductImage(productId, image);
    }

    alert("Product updated successfully!");
    navigate("/admin/products");

  } catch (error) {
    alert(error.message);
  }
}

if (loading) {
  return <div className="admin-page">Loading product...</div>;
}

if (error) {
  return <div className="admin-page">Error: {error}</div>;
}

  return (
    <div className="add-product">

      <div className="add-product-heading">

        <div>
          <Link
            to="/admin/products"
            className="back-link"
          >
            <ArrowLeft size={17} />
            Back to Products
          </Link>

          <h1>Edit Product</h1>

          <p>
            Update the details of this LadhiBread product.
          </p>
        </div>

      </div>

      <form
        className="product-form"
        onSubmit={handleSubmit}
      >

        {/* PRODUCT INFORMATION */}

        <div className="form-section">

          <h2>Product Information</h2>

          <p>
            Update the basic details of your bread.
          </p>

          <div className="form-grid">

            <div className="form-group">

              <label>Product Name</label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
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
                <option>Sweet Bread</option>
                <option>Healthy Bread</option>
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
            />

          </div>

        </div>

        {/* IMAGE */}

        <div className="form-section">

          <h2>Product Image</h2>

          <p>
            Replace the current product image if needed.
          </p>

          <label className="image-upload">

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageChange}
            />

            {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="New product preview"
                  className="product-image-preview"
                />
              ) : currentImage ? (
                <img
                  src={
                    currentImage.startsWith("http")
                      ? currentImage
                      : `${API_URL}${currentImage}`
                  }
                  alt="Current product"
                  className="product-image-preview"
                />
              ) : (
                <div className="image-placeholder">
                  <ImagePlus size={40} />
                  <p>No image selected</p>
                </div>
              )}
            {/* {imagePreview ? (
              <img
                src={imagePreview}
                alt="New product preview"
                className="product-image-preview"
              />
            ) : (
              <>
                <div className="upload-icon">
                  <ImagePlus size={30} />
                </div>

                <strong>Replace product image</strong>

                <span>
                  PNG, JPG or WEBP up to 5MB
                </span>
              </>
            )} */}

            <button type="button">
              <Upload size={16} />
              {image ? "Change Image" : "Choose New Image"}
            </button>

          </label>

        </div>

        {/* ACTIONS */}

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
            Save Changes
          </button>

        </div>

      </form>

    </div>
  );
}

export default EditProduct;