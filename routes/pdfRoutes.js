// routes/pdfRoutes.js
const express = require('express');
const pdfController = require('../controllers/pdfController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Public route - có thể thêm auth nếu cần
router.post('/convert', pdfController.convertPdf);

// Health check
router.get('/health', pdfController.healthCheck);

module.exports = router;