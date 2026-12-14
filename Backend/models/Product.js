
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        // Product title
        title: {
            type: String,
            required: true,
            trim: true
        },

        // Product description
        description: {
            type: String,
            required: true,
            trim: true
        },

        // Product selling price
        price: {
            type: Number,
            required: true,
            min: 1
        },

        // Product category
        category: {
            type: String,
            required: true,
            enum: [
                "Books",
                "Electronics",
                "Furniture",
                "Clothing",
                "Accessories",
                "Sports",
                "Others"
            ]
        },

        // Product condition
        condition: {
            type: String,
            required: true,
            enum: [
                "New",
                "Like New",
                "Good",
                "Fair"
            ]
        },

        // Cloudinary image URLs
        images: {
            type: [String],
            default: []
        },

        // Cloudinary public IDs
        imagePublicIds: {
            type: [String],
            default: []
        },

        // Student who listed the product
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Product availability status
        status: {
            type: String,
            enum: ["Available", "Sold"],
            default: "Available"
        }
    },
    {
        timestamps: true
    }
);

// Create Product model
const Product = mongoose.model("Product", productSchema);

module.exports = Product;
