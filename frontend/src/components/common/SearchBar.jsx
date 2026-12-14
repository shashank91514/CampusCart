import { Search, X } from "lucide-react";

const SearchBar = ({
  value,
  onChange,
  onSubmit,
  onClear,
  placeholder = "Search textbooks, electronics, furniture...",
  className = ""
}) => {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit(value);
  };

  return (
    <form onSubmit={handleFormSubmit} className={`relative flex items-center ${className}`}>
      <Search className="w-4 h-4 text-[#8A7E72] absolute left-3.5 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-[#FDFBF7] border border-[#D8CEBE] rounded-sm pl-10 pr-20 py-2.5 text-sm text-[#2C2520] placeholder-[#9C9083] focus:outline-none focus:border-[#C66B4E] focus:bg-white transition-colors"
      />
      {value && onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="absolute right-16 text-[#8A7E72] hover:text-[#2C2520] p-1 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
      <button
        type="submit"
        className="absolute right-1.5 bg-[#2C2520] text-[#FAF7F2] hover:bg-[#413730] text-[11px] uppercase tracking-[0.08em] font-medium px-3 py-1.5 rounded-sm transition-colors cursor-pointer"
      >
        Search
      </button>
    </form>
  );
};

export default SearchBar;
