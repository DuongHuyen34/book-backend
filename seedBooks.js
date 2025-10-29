const fs = require("fs");
const mongoose = require("mongoose");
const Book = require("./models/Book");
const connectDB = require("./config/db");
require("dotenv").config();

(async () => {
  try {
    await connectDB(process.env.MONGODB_URI || process.env.MONGO_URI || "mongodb://localhost:27017/readio");
    console.log("✅ Connected to MongoDB");

    // Đọc file JSON
    const rawData = fs.readFileSync("booksData.json", "utf8");
    const books = JSON.parse(rawData);

    // Xóa dữ liệu cũ (nếu cần)
    await Book.deleteMany({});
    console.log("🧹 Old data cleared");

    // Import dữ liệu mới
    await Book.insertMany(books);
    console.log(`📚 Imported ${books.length} books successfully!`);

    process.exit(0);
  } catch (err) {
    console.error("❌ Error importing books:", err);
    process.exit(1);
  }
})();
