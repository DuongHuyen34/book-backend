const mongoose = require("mongoose");

// Schema cho từng page
const pageSchema = new mongoose.Schema({
  left: { type: [String], default: [] },  // mảng câu cột trái
  right: { type: [String], default: [] }, // mảng câu cột phải
});

// Schema cho từng chapter
const chapterSchema = new mongoose.Schema({
  title: { type: String, required: true },
  audioUrl: { type: String },   // link audio đọc chương
  pages: [pageSchema],          // mỗi chương có nhiều trang
});

// Schema cho book
const bookSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  title: { type: String, required: true },
  titleVi: { type: String },
  author: { type: String },
  cover: { type: String },
  rating: { type: Number, default: 0 },
  reviews: { type: Number, default: 0 },
  pages: { type: Number },
  genre: { type: String },
  genreVi: { type: String },
  published: { type: String },
  publisher: { type: String },
  progress: { type: String },
  summary: { type: String },
  chapters: [
    {
      title: { type: String },
      date: { type: String },
      free: { type: Boolean, default: false },
    }
  ],
  comments: [
    {
      user: { type: String },
      time: { type: String },
      note: { type: String },
      body: { type: String }
    }
  ],
  description: { type: String },
  descriptionVi: { type: String },
  color: { type: String },
  audioSample: { type: String },
  featured: { type: Boolean, default: false },
  isTrending: { type: Boolean, default: false },
  isClassic: { type: Boolean, default: false },
  isBestPick: { type: Boolean, default: false },
  isSelfDevelopment: { type: Boolean, default: false },
  isRecommended: { type: Boolean, default: false },
  chaptersDetail: [chapterSchema],
});

module.exports = mongoose.model("Book", bookSchema);
