import { Search } from "lucide-react";
import "./SearchBar.css";

function SearchBar({ value, onChange, onSubmit }) {
  function handleKeyDown(event) {
    if (event.key === "Enter" && onSubmit) {
      onSubmit();
    }
  }

  return (
    <div className="search-wrapper">
      <Search size={20} />

      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Search for your favourite bread..."
      />
    </div>
  );
}

export default SearchBar;