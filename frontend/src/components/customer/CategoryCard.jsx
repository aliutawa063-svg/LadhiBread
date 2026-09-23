import { useNavigate } from "react-router-dom";
import "./CategoryCard.css";

function CategoryCard({ icon, name }) {
  const navigate = useNavigate();

  function handleClick() {
    navigate(`/shop?category=${encodeURIComponent(name)}`);
  }

  return (
    <button
      className="category-card"
      onClick={handleClick}
    >
      <div className="category-icon">
        {icon}
      </div>

      <span>{name}</span>
    </button>
  );
}

export default CategoryCard;