import { Link } from "react-router-dom";
import { ImageOff } from "lucide-react";
import { formatPrice } from "../../utils/constants";

const CONDITION_STYLES = {
  New: "bg-[#4A6B53]/12 text-[#3B5943] border-[#4A6B53]/25",
  "Like New": "bg-[#C66B4E]/12 text-[#9F4E35] border-[#C66B4E]/25",
  Good: "bg-[#F2ECE1] text-[#5C5147] border-[#D8CEBE]",
  Fair: "bg-[#F6EFE2] text-[#7D5D2E] border-[#E4D5B8]"
};

const ProductCard = ({ product }) => {
  const mainImage = product?.images?.[0] || "";
  const isSold = product?.status === "Sold";
  const sellerName = product?.seller?.name;
  const sellerCollege = product?.seller?.college;

  return (
    <Link
      to={`/products/${product._id}`}
      className="group block bg-[#FDFBF7] border border-[#E4DDD0] rounded-sm overflow-hidden transition-all duration-300 hover:border-[#C6B49B] hover:shadow-[0_10px_28px_-14px_rgba(44,37,32,0.2)]"
    >
      {/* Product Image */}
      <div className="relative aspect-[4/3] bg-[#EFE9DD] overflow-hidden">
        {mainImage ? (
          <img
            src={mainImage}
            alt={product.title}
            loading="lazy"
            className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
              isSold ? "opacity-75 grayscale-[20%]" : ""
            }`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-[#9C9083] gap-2">
            <ImageOff className="w-7 h-7 stroke-[1.5]" />
            <span className="text-[11px] uppercase tracking-[0.12em]">No Image</span>
          </div>
        )}

        {/* Status Indicator */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] rounded-sm border backdrop-blur-[2px] ${
              isSold
                ? "bg-[#2C2520]/90 text-[#FAF7F2] border-[#2C2520]"
                : "bg-[#FAF7F2]/92 text-[#3B5943] border-[#D6E0D8]"
            }`}
          >
            {product.status || "Available"}
          </span>
        </div>

        {/* Condition Badge */}
        {product.condition && (
          <span
            className={`absolute top-3 right-3 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.08em] rounded-sm border ${
              CONDITION_STYLES[product.condition] || CONDITION_STYLES.Good
            }`}
          >
            {product.condition}
          </span>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] uppercase tracking-[0.12em] text-[#8A7E72] font-medium">
            {product.category}
          </span>
          <span className="text-base font-semibold text-[#2C2520] tracking-tight">
            {formatPrice(product.price)}
          </span>
        </div>

        <h3 className="font-serif text-xl font-medium text-[#2C2520] leading-snug line-clamp-1 group-hover:text-[#C66B4E] transition-colors">
          {product.title}
        </h3>

        {(sellerName || sellerCollege) && (
          <p className="mt-2 pt-2.5 border-t border-[#EFE8DC] text-xs text-[#6E6359] line-clamp-1">
            {sellerName}
            {sellerName && sellerCollege ? " · " : ""}
            {sellerCollege}
          </p>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;
