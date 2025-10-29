// // server.js
// require("dotenv").config();
// const express = require("express");
// const cors = require("cors");
// const connectDB = require("./config/db");
// const authRoutes = require("./routes/authRoutes");
// const rateLimit = require("express-rate-limit");

// const app = express();

// const PORT = process.env.PORT || 5000;

// connectDB(process.env.MONGO_URI);

// // Middleware
// app.use(express.json());

// // CORS: allow frontend at http://localhost:5173 (vite default)
// app.use(cors({
//   origin: process.env.CLIENT_URL || "http://localhost:5173",
//   credentials: true
// }));

// // Simple rate limiter for auth routes
// const authLimiter = rateLimit({
//   windowMs: 60 * 1000, // 1 minute
//   max: 10,
//   message: { message: "Too many requests, please try again later." }
// });

// app.use("/api/auth", authLimiter, authRoutes);

// app.get("/", (req, res) => res.send("Auth backend is running"));

// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });

// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const bookRoutes = require("./routes/bookRoutes"); // 📘 thêm route cho sách
const pdfRoutes = require("./routes/pdfRoutes"); // THÊM DÒNG NÀY
const rateLimit = require("express-rate-limit");

const app = express();

const PORT = process.env.PORT || 5000;

// 👉 Cho phép truy cập thư mục ảnh tĩnh (ví dụ: backend/images)
const path = require("path");
// Áp CORS cho các route static trước khi phục vụ tệp
app.use(["/images", "/audio"], cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));
app.use("/images", express.static(path.join(__dirname, "images")));
// 👉 Cho phép truy cập thư mục audio tĩnh (ví dụ: backend/audio)
app.use("/audio", express.static(path.join(__dirname, "audio")));

connectDB(process.env.MONGODB_URI || process.env.MONGO_URI || "mongodb://localhost:27017/readio");

const authorRoutes = require("./routes/authorRoutes"); // 📘 thêm route tác giả

// Middleware
app.use(express.json({ limit: '50mb' })); // TĂNG LIMIT CHO PDF CONVERSION
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// CORS: allow frontend at http://localhost:5173 (vite default)
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));

// Simple rate limiter for auth routes
const authLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: { message: "Too many requests, please try again later." }
});

// Rate limiter for PDF conversion (ít hơn vì tốn tài nguyên)
const pdfLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // Chỉ cho phép 5 requests mỗi phút
  message: { message: "Too many PDF conversion requests, please try again later." }
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/books", bookRoutes); // 📚 route sách
app.use("/api/authors", authorRoutes);
app.use("/api/pdf", pdfLimiter, pdfRoutes); // THÊM DÒNG NÀY

app.get("/", (req, res) => res.send("Auth backend is running"));

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "OK", 
    service: "PDF Converter API",
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📚 PDF Converter API available at http://localhost:${PORT}/`);
});