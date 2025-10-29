// routes/authRoutes.js
const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// Public
router.post("/register", authController.register);
router.post("/signin", authController.signin);
router.post("/verify", authController.verifyEmail);
router.post("/resend-verify", authController.resendVerification);
router.post("/forgot", authController.forgotPassword);
router.post("/reset", authController.resetPassword);

// Protected example
router.get("/me", protect, authController.getMe);

module.exports = router;
