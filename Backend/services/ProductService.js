
const Product = require("../models/Product");

const {
    uploadMultipleImages,
    deleteMultipleImages
} = require("./cloudinaryService");


// Create a new product with Cloudinary images
const createProduct = async (productData, sellerId, imageFiles = []) => {

    const {
        title,
        description,
        price,
        category,
        condition
    } = productData || {};

    // Check required fields
    if (
        !title ||
        !description ||
        price === undefined ||
        !category ||
        !condition
    ) {
        throw new Error("Please provide all required product details");
    }

    // Validate title and description
    if (
        typeof title !== "string" ||
        typeof description !== "string" ||
        !title.trim() ||
        !description.trim()
    ) {
        throw new Error("Invalid product title or description");
    }

    if (typeof category !== "string" || typeof condition !== "string") {
        throw new Error("Invalid product category or condition");
    }

    // Convert price into a number
    const productPrice = Number(price);

    // Validate price
    if (!Number.isFinite(productPrice) || productPrice < 1) {
        throw new Error("Product price must be at least 1");
    }

    // Validate image files
    if (!Array.isArray(imageFiles) || imageFiles.length > 5) {
        throw new Error("You can upload a maximum of 5 images");
    }

    // Upload images to Cloudinary
    const uploadedImages = await uploadMultipleImages(imageFiles);

    try {

        // Get image URLs
        const imageUrls = uploadedImages.map(image => image.url);

        // Get Cloudinary public IDs
        const imagePublicIds = uploadedImages.map(
            image => image.publicId
        );

        // Save product in MongoDB
        const product = await Product.create({
            title: title.trim(),
            description: description.trim(),
            price: productPrice,
            category,
            condition,
            images: imageUrls,
            imagePublicIds,
            seller: sellerId
        });

        return product;

    } catch (error) {

        // Remove uploaded images if MongoDB save fails
        await deleteMultipleImages(
            uploadedImages.map(image => image.publicId)
        );

        throw error;
    }
};


// Get all available products with search, filters, sorting and pagination
const getAllProducts = async (
    search = "",
    category = "",
    minPrice = "",
    maxPrice = "",
    sortBy = "newest",
    page = 1,
    limit = 10
) => {

    // Create initial filter condition
    const filter = {
        status: "Available"
    };

    // Add search condition
    if (search) {
        if (typeof search !== "string") {
            throw new Error("Invalid search query");
        }

        const trimmedSearch = search.trim();
        if (trimmedSearch) {
            const escapedSearch = trimmedSearch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.$or = [
                { title: { $regex: escapedSearch, $options: "i" } },
                { description: { $regex: escapedSearch, $options: "i" } }
            ];
        }
    }

    // Add category filter
    if (category) {
        if (typeof category !== "string") {
            throw new Error("Invalid category filter");
        }

        filter.category = category;
    }

    // Add minimum price filter
    if (minPrice !== "") {
        if (typeof minPrice === "object") {
            throw new Error("Invalid minimum price");
        }

        const minimum = Number(minPrice);

        if (!Number.isFinite(minimum) || minimum < 0) {
            throw new Error("Invalid minimum price");
        }

        filter.price = {
            ...filter.price,
            $gte: minimum
        };
    }

    // Add maximum price filter
    if (maxPrice !== "") {
        if (typeof maxPrice === "object") {
            throw new Error("Invalid maximum price");
        }

        const maximum = Number(maxPrice);

        if (!Number.isFinite(maximum) || maximum < 0) {
            throw new Error("Invalid maximum price");
        }

        filter.price = {
            ...filter.price,
            $lte: maximum
        };
    }

    // Check minimum and maximum price
    if (
        filter.price?.$gte !== undefined &&
        filter.price?.$lte !== undefined &&
        filter.price.$gte > filter.price.$lte
    ) {
        throw new Error(
            "Minimum price cannot be greater than maximum price"
        );
    }

    // Define sorting options
    const sortOptions = {
        newest: { createdAt: -1 },
        oldest: { createdAt: 1 },
        priceLowToHigh: { price: 1 },
        priceHighToLow: { price: -1 }
    };

    // Validate sorting option
    if (
        typeof sortBy !== "string" ||
        !Object.prototype.hasOwnProperty.call(sortOptions, sortBy)
    ) {
        throw new Error("Invalid sorting option");
    }

    // Convert pagination values into numbers
    const currentPage = Number(page);
    const productsPerPage = Number(limit);

    // Validate page number
    if (
        !Number.isInteger(currentPage) ||
        currentPage < 1
    ) {
        throw new Error("Page must be a positive integer");
    }

    // Validate products per page
    if (
        !Number.isInteger(productsPerPage) ||
        productsPerPage < 1 ||
        productsPerPage > 100
    ) {
        throw new Error("Limit must be between 1 and 100");
    }

    // Calculate number of products to skip
    const skip = (currentPage - 1) * productsPerPage;

    // Get total matching products
    const totalProducts = await Product.countDocuments(filter);

    // Find products using filters, sorting and pagination
    const products = await Product.find(filter)
        .populate("seller", "name college profileImage")
        .sort(sortOptions[sortBy])
        .skip(skip)
        .limit(productsPerPage);

    // Calculate total pages
    const totalPages = Math.ceil(
        totalProducts / productsPerPage
    );

    // Return products and pagination details
    return {
        products,
        currentPage,
        totalPages,
        totalProducts,
        productsPerPage,
        hasNextPage: currentPage < totalPages,
        hasPreviousPage: currentPage > 1
    };
};


// Get product by ID
const getProductById = async (productId) => {

    // Find product using its MongoDB ID
    const product = await Product.findOne({
        _id: productId,
        status: { $ne: "Sold" }
    })
        .populate("seller", "name college course profileImage");

    // Check whether product exists
    if (!product) {
        throw new Error("Product not found");
    }

    return product;
};


// Update an existing product with optional new images
const updateProduct = async (
    productId,
    sellerId,
    updateData,
    imageFiles = []
) => {

    // Fields that seller is allowed to update
    const allowedFields = [
        "title",
        "description",
        "price",
        "category",
        "condition"
    ];

    // Store only allowed fields
    const updates = {};

    if (!updateData || typeof updateData !== "object" || Array.isArray(updateData)) {
        throw new Error("Invalid update data");
    }

    for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
            updates[field] = updateData[field];
        }
    }

    // Validate title
    if (updates.title !== undefined) {

        if (
            typeof updates.title !== "string" ||
            !updates.title.trim()
        ) {
            throw new Error("Invalid product title");
        }

        updates.title = updates.title.trim();
    }

    // Validate description
    if (updates.description !== undefined) {

        if (
            typeof updates.description !== "string" ||
            !updates.description.trim()
        ) {
            throw new Error("Invalid product description");
        }

        updates.description = updates.description.trim();
    }

    // Validate price
    if (updates.price !== undefined) {

        updates.price = Number(updates.price);

        if (
            !Number.isFinite(updates.price) ||
            updates.price < 1
        ) {
            throw new Error("Product price must be at least 1");
        }
    }

    // Validate image files
    if (!Array.isArray(imageFiles) || imageFiles.length > 5) {
        throw new Error("You can upload a maximum of 5 images");
    }

    // Check whether any details or images were provided
    if (
        Object.keys(updates).length === 0 &&
        imageFiles.length === 0
    ) {
        throw new Error("Please provide details or images to update");
    }

    // Find product and check seller ownership
    const product = await Product.findOne({
        _id: productId,
        seller: sellerId,
        status: "Available"
    });

    if (!product) {
        throw new Error(
            "Product not found or you cannot update this product"
        );
    }

    // Store old image public IDs
    const oldImagePublicIds = [...(product.imagePublicIds || [])];

    // Store newly uploaded images
    let uploadedImages = [];

    // Upload new images if provided
    if (imageFiles.length > 0) {
        uploadedImages = await uploadMultipleImages(imageFiles);
    }

    try {

        // Update product details
        Object.assign(product, updates);

        // Replace old images with new images
        if (uploadedImages.length > 0) {

            product.images = uploadedImages.map(
                image => image.url
            );

            product.imagePublicIds = uploadedImages.map(
                image => image.publicId
            );
        }

        // Save updated product
        await product.save();

    } catch (error) {

        // Delete newly uploaded images if saving fails
        if (uploadedImages.length > 0) {
            await deleteMultipleImages(
                uploadedImages.map(image => image.publicId)
            );
        }

        throw error;
    }

    // Delete old images after successful database update
    if (uploadedImages.length > 0 && oldImagePublicIds.length > 0) {
        await deleteMultipleImages(oldImagePublicIds);
    }

    return product;
};


// Delete an existing product and its Cloudinary images
const deleteProduct = async (productId, sellerId) => {

    // Find product and verify seller ownership
    const product = await Product.findOne({
        _id: productId,
        seller: sellerId,
        status: "Available"
    });

    // Check whether product exists
    if (!product) {
        throw new Error(
            "Product not found or you cannot delete this product"
        );
    }

    // Store Cloudinary public IDs before deleting product
    const imagePublicIds = product.imagePublicIds || [];

    // Delete product from MongoDB
    await Product.findByIdAndDelete(productId);

    // Delete associated Cloudinary images
    if (imagePublicIds.length > 0) {
        await deleteMultipleImages(imagePublicIds);
    }

    return product;
};


// Mark an existing product as sold
const markProductAsSold = async (productId, sellerId) => {

    // Find the product and update its status
    const product = await Product.findOneAndUpdate(
        {
            _id: productId,
            seller: sellerId,
            status: "Available"
        },
        {
            $set: {
                status: "Sold"
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    // Check whether product exists and can be marked as sold
    if (!product) {
        throw new Error(
            "Product not found, already sold, or you cannot update this product"
        );
    }

    return product;
};


// Get all products listed by a seller
const getMyProducts = async (sellerId) => {

    // Find all products belonging to the logged-in seller
    const products = await Product.find({
        seller: sellerId
    })
        .sort({ createdAt: -1 });

    return products;
};


// Export functions
module.exports = {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
    markProductAsSold,
    getMyProducts
};
