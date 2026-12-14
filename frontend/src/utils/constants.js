export const PRODUCT_CATEGORIES = [
  "Books",
  "Electronics",
  "Furniture",
  "Clothing",
  "Accessories",
  "Sports",
  "Others"
];

export const PRODUCT_CONDITIONS = [
  "New",
  "Like New",
  "Good",
  "Fair"
];

export const PRODUCT_SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "priceLowToHigh", label: "Price: Low to High" },
  { value: "priceHighToLow", label: "Price: High to Low" }
];

export const formatPrice = (amount) => {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(num);
};
