const Author = require("../models/Author");

// 🧠 Lấy tất cả tác giả (có thể tìm kiếm theo tên hoặc thể loại)
exports.getAuthors = async (req, res) => {
  try {
    const { search, genre, featured } = req.query;
    const q = {};

    // 🔍 Tìm kiếm theo tên / thể loại / quốc gia
    if (search) {
      const regex = new RegExp(search, "i");
      q.$or = [{ name: regex }, { genre: regex }, { country: regex }];
    }

    // 🧩 Lọc theo thể loại
    if (genre && genre !== "all") q.genre = genre;

    // 🌟 Lọc theo "featured" (tác giả nổi bật)
    if (featured === "true") q.isFeatured = true;

    const authors = await Author.find(q).sort({ name: 1 });
    res.json(authors);
  } catch (err) {
    console.error("❌ Error fetching authors:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// 📚 Lấy chi tiết 1 tác giả theo ID
exports.getAuthorById = async (req, res) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) return res.status(404).json({ message: "Author not found" });
    res.json(author);
  } catch (err) {
    console.error("❌ Error fetching author:", err);
    res.status(500).json({ message: "Server error" });
  }
};
