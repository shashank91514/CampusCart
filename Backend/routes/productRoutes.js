
const express = require("express");

const router = express.Router();

// Import product controllers
const {
    addProduct,
    getProducts,
    getProductDetails,
    editProduct,
    removeProduct,
    getMyListings,
    markProductAsSold
} = require("../controllers/ProductController");

// Import middleware
const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Create a new product with multiple images (Protected)
router.post(
    "/",
    protect,
    upload.array("images", 5),
    addProduct
);

// Get all available products (Public)
router.get("/", getProducts);

// Get all products of logged-in seller (Protected)
router.get("/my-listings", protect, getMyListings);

// Mark product as sold (Protected)
router.patch(
    "/:id/sold",
    protect,
    markProductAsSold
);

// Update product details and images (Protected)
router.put(
    "/:id",
    protect,
    upload.array("images", 5),
    editProduct
);

// Get a single product by ID (Public)
router.get("/:id", getProductDetails);

// Delete a product (Protected)
router.delete("/:id", protect, removeProduct);

module.exports = router;
