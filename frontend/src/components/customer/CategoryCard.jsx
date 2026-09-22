import "./CategoryCard.css";

function CategoryCard({ icon, name }) {
  return (
    <div className="category-card">
      <div className="category-icon">
        {icon}
      </div>

      <span>{name}</span>
    </div>
  );
}

export default CategoryCard;