
const {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    getMyProducts,
    markProductAsSold: markProductAsSoldService
} = require("../services/ProductService");


// Create a new product with images
const addProduct = async (req, res, next) => {
    try {
        // Get logged-in user's ID
        const sellerId = req.user._id;

        // Get product details
        const productData = req.body || {};

        // Get uploaded images from Multer
        const imageFiles = req.files || [];

        // Create product with uploaded images
        const product = await createProduct(
            productData,
            sellerId,
            imageFiles
        );

        res.status(201).json({
            success: true,
            message: "Product created successfully",
            product
        });

    } catch (error) {
        next(error);
    }
};


// Get all available products with search, filters, sorting and pagination
const getProducts = async (req, res, next) => {
    try {
        const search = req.query.search || "";
        const category = req.query.category || "";
        const minPrice = req.query.minPrice || "";
        const maxPrice = req.query.maxPrice || "";
        const sortBy = req.query.sortBy || "newest";
        const page = req.query.page || 1;
        const limit = req.query.limit || 10;

        const result = await getAllProducts(
            search,
            category,
            minPrice,
            maxPrice,
            sortBy,
            page,
            limit
        );

        res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        next(error);
    }
};


// Get a single product by ID
const getProductDetails = async (req, res, next) => {
    try {
        const productId = req.params.id;

        const product = await getProductById(productId);

        res.status(200).json({
            success: true,
            product
        });

    } catch (error) {
        next(error);
    }
};


// Update an existing product with optional new images
const editProduct = async (req, res, next) => {
    try {
        // Get product ID
        const productId = req.params.id;

        // Get logged-in seller ID
        const sellerId = req.user._id;

        // Get updated product details
        const updateData = req.body || {};

        // Get newly uploaded images from Multer
        const imageFiles = req.files || [];

        // Update product details and images
        const product = await updateProduct(
            productId,
            sellerId,
            updateData,
            imageFiles
        );

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        next(error);
    }
};


// Delete an existing product
const removeProduct = async (req, res, next) => {
    try {
        const productId = req.params.id;
        const sellerId = req.user._id;

        const product = await deleteProduct(
            productId,
            sellerId
        );

        res.status(200).json({
            success: true,
            message: "Product deleted successfully",
            product
        });

    } catch (error) {
        next(error);
    }
};


// Mark an existing product as sold
const markProductAsSold = async (req, res, next) => {
    try {
        // Get product ID
        const productId = req.params.id;

        // Get logged-in seller ID
        const sellerId = req.user._id;

        // Mark product as sold
        const product = await markProductAsSoldService(
            productId,
            sellerId
        );

        res.status(200).json({
            success: true,
            message: "Product marked as sold successfully",
            product
        });

    } catch (error) {
        next(error);
    }
};


// Get all products listed by logged-in seller
const getMyListings = async (req, res, next) => {
    try {
        const sellerId = req.user._id;

        const products = await getMyProducts(sellerId);

        res.status(200).json({
            success: true,
            count: products.length,
            products
        });

    } catch (error) {
        next(error);
    }
};


// Export functions
module.exports = {
    addProduct,
    getProducts,
    getProductDetails,
    editProduct,
    removeProduct,
    markProductAsSold,
    getMyListings
};
