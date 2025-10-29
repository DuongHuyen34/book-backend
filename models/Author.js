// backend/models/Author.js
const mongoose = require("mongoose");

const authorSchema = new mongoose.Schema({
  id: Number,
  name: String,
  genre: String,
  country: String,
  booksCount: Number,
  followers: String,
  rating: Number,
  image: String,
  isFeatured: { type: Boolean, default: false },
  description: String,
  popularBooks: [String],
  albums: [
    {
        id: Number,
        title: String,
        name: String,
        count: Number
    }
  ]
});

module.exports = mongoose.model("Author", authorSchema);


