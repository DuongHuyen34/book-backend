const express = require("express");
const router = express.Router();
const { getAuthors, getAuthorById } = require("../controllers/authorController");

// GET /api/authors?search=...&genre=...
router.get("/", getAuthors);

// GET /api/authors/:id
router.get("/:id", getAuthorById);

module.exports = router;


