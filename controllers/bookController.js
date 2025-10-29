// backend/controllers/bookController.js
const Book = require("../models/Book");

// 📚 Lấy danh sách sách (có thể lọc và tìm kiếm)
exports.getBooks = async (req, res) => {
  try {
    const { search, genre, page = 1, limit = 100 } = req.query;
    const query = {};

    // 🔍 Tìm kiếm theo tiêu đề / tác giả / mô tả
    if (search) {
      const re = new RegExp(search, "i");
      query.$or = [
        { title: re },
        { titleVi: re },
        { author: re },
        { description: re },
      ];
    }

    // 🧩 Lọc theo thể loại
    if (genre && genre !== "all") query.genre = genre;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Book.countDocuments(query);
    const books = await Book.find(query)
      .sort({ featured: -1, _id: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ total, page: Number(page), limit: Number(limit), books });
  } catch (err) {
    console.error("❌ Error in getBooks:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// 📘 Lấy chi tiết một cuốn sách theo ID
exports.getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    res.json(book);
  } catch (err) {
    console.error("❌ Error in getBookById:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ⭐ Lấy danh sách sách được đề xuất
exports.getRecommendedBooks = async (req, res) => {
  try {
    const recommendedBooks = await Book.find({ isRecommended: true }).limit(6);
    console.log("📚 Recommended books:", recommendedBooks.length);
    res.json(recommendedBooks);
  } catch (error) {
    console.error("❌ Error fetching recommended books:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// 📖 Lấy nội dung đọc sách (bao gồm các chương)
exports.getBookReaderData = async (req, res) => {
    try {
        // Thay đổi findById thành findOne dựa trên trường 'id' của bạn
        const book = await Book.findOne({ id: req.params.id }); 
        
        if (!book) return res.status(404).json({ message: "Book not found" });
        res.json(book);
    } catch (err) {
        // RẤT QUAN TRỌNG: Kiểm tra log này ở console backend của bạn
        console.error("❌ LỖI SERVER KHI LẤY DỮ LIỆU ĐỌC:", err); 
        res.status(500).json({ message: "Server error" });
    }
};


// ➕ Thêm mới một sách
exports.addBook = async (req, res) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json(book);
  } catch (err) {
    console.error("❌ Error in addBook:", err);
    res.status(400).json({ message: "Invalid data" });
  }
};

// 🧩 Thêm hàng loạt sách (bulk insert)
exports.addManyBooks = async (req, res) => {
  try {
    const result = await Book.insertMany(req.body);
    res.status(201).json({ count: result.length });
  } catch (err) {
    console.error("❌ Error in addManyBooks:", err);
    res.status(400).json({ message: "Invalid data" });
  }
};
