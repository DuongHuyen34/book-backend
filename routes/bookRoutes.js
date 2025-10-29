// backend/routes/bookRoutes.js
const express = require("express");
const router = express.Router();
const Book = require("../models/Book"); // ✅ BẮT BUỘC PHẢI IMPORT THÊM DÒNG NÀY
const {
  getBooks,
  getBookById,
  addBook,
  addManyBooks,
  getRecommendedBooks,
  getBookReaderData,
} = require("../controllers/bookController");

router.get("/recommended", getRecommendedBooks);
// 📚 GET /api/books?search=...&genre=...
router.get("/", getBooks);

// 📘 GET /api/books/:id
router.get("/:id", getBookById);

// 📘 Lấy toàn bộ dữ liệu đọc sách
router.get("/:id/reader", getBookReaderData);

// ➕ POST /api/books
router.post("/", addBook);

// 🧩 POST /api/books/bulk
router.post("/bulk", addManyBooks);

// ------------------------------
// 🔥 CÁC API RIÊNG CHO HOMEPAGE
// ------------------------------

// Lấy các sách đang thịnh hành
router.get("/filter/trending", async (req, res) => {
  try {
    const books = await Book.find({ isTrending: true });
    res.json(books);
  } catch (err) {
    console.error("❌ Error fetching trending books:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Lấy các sách cổ điển
router.get("/filter/classic", async (req, res) => {
  try {
    const books = await Book.find({ isClassic: true });
    res.json(books);
  } catch (err) {
    console.error("❌ Error fetching classic books:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Lấy các sách “Best Picks”
router.get("/filter/bestpicks", async (req, res) => {
  try {
    const books = await Book.find({ isBestPick: true });
    res.json(books);
  } catch (err) {
    console.error("❌ Error fetching best picks:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Lấy các sách phát triển bản thân
router.get("/filter/selfdev", async (req, res) => {
  try {
    const books = await Book.find({ isSelfDevelopment: true });
    res.json(books);
  } catch (err) {
    console.error("❌ Error fetching self development books:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
