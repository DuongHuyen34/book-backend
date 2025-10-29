const fs = require("fs");
const mongoose = require("mongoose");
const Author = require("./models/Author");
const connectDB = require("./config/db");
require("dotenv").config();

(async () => {
  try {
    await connectDB(process.env.MONGODB_URI || process.env.MONGO_URI || "mongodb://localhost:27017/readio");
    console.log("✅ Connected to MongoDB");

    const rawData = fs.readFileSync("authorsData.json", "utf8");
    const authors = JSON.parse(rawData);

    await Author.deleteMany({});
    console.log("🧹 Old authors cleared");

    await Author.insertMany(authors);
    console.log(`📖 Imported ${authors.length} authors successfully!`);

    process.exit(0);
  } catch (err) {
    console.error("❌ Error importing authors:", err);
    process.exit(1);
  }
})();
