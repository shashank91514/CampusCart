
const mongoose = require("mongoose");
require("dotenv").config();

const College = require("../models/College");
const connectDB = require("../config/db");

// College data
const colleges = [
    {
        name: "KIET Group of Institutions",
        emailDomains: ["kiet.edu"],
        location: "Ghaziabad, Uttar Pradesh, India"
    }
];

// Insert colleges into MongoDB
const seedColleges = async () => {
    try {
        await connectDB();

        for (const college of colleges) {
            await College.updateOne(
                { name: college.name },
                { $set: college },
                { upsert: true }
            );
        }

        console.log("College data inserted successfully");

    } catch (error) {
        console.error("Error inserting college data:", error.message);

    } finally {
        await mongoose.connection.close();
        console.log("MongoDB connection closed");
    }
};

seedColleges();
