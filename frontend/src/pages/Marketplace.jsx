import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { getProducts } from "../services/productService";
import { getErrorMessage } from "../services/api";
import { PRODUCT_CATEGORIES, PRODUCT_SORT_OPTIONS } from "../utils/constants";
import SearchBar from "../components/common/SearchBar";
import ProductCard from "../components/products/ProductCard";
import { ProductCardSkeleton } from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";
import ErrorMessage from "../components/common/ErrorMessage";
import Button from "../components/common/Button";

const Marketplace = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const currentSearch = searchParams.get("search") || "";
  const currentCategory = searchParams.get("category") || "";
  const currentMinPrice = searchParams.get("minPrice") || "";
  const currentMaxPrice = searchParams.get("maxPrice") || "";
  const currentSortBy = searchParams.get("sortBy") || "newest";
  const currentPage = Number(searchParams.get("page")) || 1;

  const [searchInput, setSearchInput] = useState(currentSearch);
  const [minPriceInput, setMinPriceInput] = useState(currentMinPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(currentMaxPrice);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalProducts: 0,
    hasNextPage: false,
    hasPreviousPage: false
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setSearchInput(currentSearch);
    setMinPriceInput(currentMinPrice);
    setMaxPriceInput(currentMaxPrice);
  }, [currentSearch, currentMinPrice, currentMaxPrice]);

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await getProducts({
          search: currentSearch,
          category: currentCategory,
          minPrice: currentMinPrice,
          maxPrice: currentMaxPrice,
          sortBy: currentSortBy,
          page: currentPage,
          limit: 12
        });
        if (!active) return;
        setProducts(data.products || []);
        setPagination({
          currentPage: data.currentPage || 1,
          totalPages: data.totalPages || 0,
          totalProducts: data.totalProducts || 0,
          hasNextPage: Boolean(data.hasNextPage),
          hasPreviousPage: Boolean(data.hasPreviousPage)
        });
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, "Failed to load marketplace products."));
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      active = false;
    };
  }, [currentSearch, currentCategory, currentMinPrice, currentMaxPrice, currentSortBy, currentPage]);

  const updateParams = (updates, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (val === "" || val === null || val === undefined) {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });
    if (resetPage) {
      next.delete("page");
    }
    setSearchParams(next);
  };

  const handlePriceApply = (e) => {
    e.preventDefault();
    updateParams({
      minPrice: minPriceInput.trim(),
      maxPrice: maxPriceInput.trim()
    });
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setMinPriceInput("");
    setMaxPriceInput("");
    setSearchParams({});
  };

  const hasActiveFilters =
    currentSearch || currentCategory || currentMinPrice || currentMaxPrice || currentSortBy !== "newest";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
      {/* Header */}
      <div className="border-b border-[#E4DDD0] pb-8 mb-8">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#C66B4E] font-semibold mb-2">
          Campus Catalog
        </p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="font-serif text-4xl sm:text-5xl font-medium text-[#2C2520]">
              {currentCategory ? currentCategory : "All Available Items"}
            </h1>
            <p className="text-sm text-[#6E6359] mt-2">
              {loading
                ? "Loading listings..."
                : `${pagination.totalProducts} available ${
                    pagination.totalProducts === 1 ? "item" : "items"
                  } on CampusCart`}
            </p>
          </div>

          <div className="w-full md:w-96">
            <SearchBar
              value={searchInput}
              onChange={setSearchInput}
              onSubmit={(val) => updateParams({ search: val.trim() })}
              onClear={() => {
                setSearchInput("");
                updateParams({ search: "" });
              }}
            />
          </div>
        </div>
      </div>

      {/* Category Pills & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => updateParams({ category: "" })}
            className={`px-3.5 py-1.5 text-xs uppercase tracking-[0.08em] rounded-sm border shrink-0 transition-colors cursor-pointer ${
              !currentCategory
                ? "bg-[#2C2520] text-[#FAF7F2] border-[#2C2520]"
                : "bg-[#FDFBF7] text-[#5C5147] border-[#D8CEBE] hover:border-[#2C2520]"
            }`}
          >
            All
          </button>
          {PRODUCT_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() =>
                updateParams({ category: currentCategory === category ? "" : category })
              }
              className={`px-3.5 py-1.5 text-xs uppercase tracking-[0.08em] rounded-sm border shrink-0 transition-colors cursor-pointer ${
                currentCategory === category
                  ? "bg-[#C66B4E] text-white border-[#C66B4E]"
                  : "bg-[#FDFBF7] text-[#5C5147] border-[#D8CEBE] hover:border-[#C66B4E]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setFiltersOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 px-3.5 py-2 border border-[#D8CEBE] bg-[#FDFBF7] hover:border-[#2C2520] text-xs uppercase tracking-[0.08em] text-[#2C2520] rounded-sm cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Price Filter
          </button>

          <select
            value={currentSortBy}
            onChange={(e) => updateParams({ sortBy: e.target.value })}
            aria-label="Sort products"
            className="bg-[#FDFBF7] border border-[#D8CEBE] rounded-sm px-3.5 py-2 text-xs uppercase tracking-[0.06em] text-[#2C2520] focus:outline-none focus:border-[#C66B4E] cursor-pointer"
          >
            {PRODUCT_SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 text-xs text-[#C66B4E] hover:text-[#2C2520] font-medium cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Expandable Price Filter Bar */}
      {filtersOpen && (
        <form
          onSubmit={handlePriceApply}
          className="mb-8 bg-[#F2ECE1] border border-[#E2D9CB] rounded-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end gap-4"
        >
          <div className="flex-1">
            <label className="block text-[11px] uppercase tracking-[0.08em] text-[#5C5147] font-semibold mb-1.5">
              Min Price (₹)
            </label>
            <input
              type="number"
              min="0"
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
              placeholder="0"
              className="w-full bg-[#FDFBF7] border border-[#D8CEBE] rounded-sm px-3 py-2 text-sm text-[#2C2520]"
            />
          </div>
          <div className="flex-1">
            <label className="block text-[11px] uppercase tracking-[0.08em] text-[#5C5147] font-semibold mb-1.5">
              Max Price (₹)
            </label>
            <input
              type="number"
              min="0"
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              placeholder="10000"
              className="w-full bg-[#FDFBF7] border border-[#D8CEBE] rounded-sm px-3 py-2 text-sm text-[#2C2520]"
            />
          </div>
          <Button type="submit" size="sm" variant="secondary">
            Apply Range
          </Button>
        </form>
      )}

      <ErrorMessage message={error} className="mb-8" />

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      ) : products.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {/* Backend Pagination */}
          {pagination.totalPages > 1 && (
            <div className="mt-12 pt-8 border-t border-[#E4DDD0] flex items-center justify-between gap-4">
              <Button
                variant="outline"
                size="sm"
                disabled={!pagination.hasPreviousPage}
                onClick={() => updateParams({ page: pagination.currentPage - 1 }, false)}
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </Button>

              <p className="text-xs uppercase tracking-[0.12em] text-[#6E6359]">
                Page <span className="font-semibold text-[#2C2520]">{pagination.currentPage}</span>{" "}
                of <span className="font-semibold text-[#2C2520]">{pagination.totalPages}</span>
              </p>

              <Button
                variant="outline"
                size="sm"
                disabled={!pagination.hasNextPage}
                onClick={() => updateParams({ page: pagination.currentPage + 1 }, false)}
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          title="No matching items found"
          description="Try broadening your search terms, clearing your price range, or switching categories."
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={handleResetFilters}>
                Clear All Filters
              </Button>
            ) : null
          }
        />
      )}
    </div>
  );
};

export default Marketplace;
