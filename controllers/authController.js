// controllers/authController.js
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const validator = require("validator");
const User = require("../models/User");
const { sendEmail } = require("../utils/email");

const generateCode = (length = 6) => {
  // numeric OTP
  let code = "";
  for (let i = 0; i < length; i++) code += Math.floor(Math.random() * 10);
  return code;
};

const signToken = (user, jwtSecret, expiresIn) =>
  jwt.sign({ id: user._id, email: user.email }, jwtSecret, { expiresIn });

exports.register = async (req, res) => {
  try {
    const { email, password, fullName, language } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password are required" });
    if (!validator.isEmail(email)) return res.status(400).json({ message: "Invalid email" });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: "Email already registered" });

    const user = new User({
      email,
      password,
      fullName: fullName || "User",
      language: language || "en"
    });

    // create verification code
    const code = generateCode(6);
    const expires = new Date(Date.now() + (Number(process.env.OTP_EXPIRES_MIN || 10) * 60 * 1000));
    user.verificationCode = code;
    user.verificationCodeExpires = expires;

    await user.save();

    // send email with code
    try {
      await sendEmail({
        to: user.email,
        subject: "Verify your email",
        html: `<p>Hi ${user.fullName},</p>
               <p>Your verification code is: <strong>${code}</strong>. It expires in ${process.env.OTP_EXPIRES_MIN || 10} minutes.</p>
               <p>If you didn't request this, ignore.</p>`,
        config: process.env
      });
    } catch (err) {
      console.error("Email send failed:", err);
    }

    res.status(201).json({ message: "User created. Verification code sent to email", userId: user._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.signin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "Email and password required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    // if (!user.isVerified) {
    //   return res.status(403).json({ message: "Email not verified" });
    // }

    const token = signToken(user, process.env.JWT_SECRET, process.env.JWT_EXPIRES_IN || "7d");
    res.json({ token, user: { id: user._id, email: user.email, fullName: user.fullName } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.verifyEmail = async (req, res) => {
  try {
    const { email, code } = req.body;
    if (!email || !code) return res.status(400).json({ message: "Email and code required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "No user found" });

    if (user.isVerified) return res.json({ message: "Already verified" });

    if (!user.verificationCode || !user.verificationCodeExpires) {
      return res.status(400).json({ message: "No verification code found. Request a new one." });
    }

    if (user.verificationCode !== code) return res.status(400).json({ message: "Invalid code" });
    if (user.verificationCodeExpires < Date.now()) return res.status(400).json({ message: "Code expired" });

    user.isVerified = true;
    user.verificationCode = undefined;
    user.verificationCodeExpires = undefined;
    await user.save();

    res.json({ message: "Email verified successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.resendVerification = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "No user found" });
    if (user.isVerified) return res.status(400).json({ message: "Already verified" });

    const code = generateCode(6);
    user.verificationCode = code;
    user.verificationCodeExpires = new Date(Date.now() + (Number(process.env.OTP_EXPIRES_MIN || 10) * 60 * 1000));
    await user.save();

    await sendEmail({
      to: user.email,
      subject: "Your new verification code",
      html: `<p>Your verification code: <strong>${code}</strong></p>`,
      config: process.env
    });

    res.json({ message: "Verification code resent" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "No user found" });

    const code = generateCode(6);
    user.resetPasswordCode = code;
    user.resetPasswordExpires = new Date(Date.now() + (Number(process.env.RESET_EXPIRES_MIN || 15) * 60 * 1000));
    await user.save();

    await sendEmail({
      to: user.email,
      subject: "Password reset code",
      html: `<p>Your reset code: <strong>${code}</strong>. It expires in ${process.env.RESET_EXPIRES_MIN || 15} minutes.</p>`,
      config: process.env
    });

    res.json({ message: "Reset code sent to email" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.resetPassword = async (req, res) => {
  console.log("RESET BODY:", req.body);
  try {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) return res.status(400).json({ message: "Email, code and newPassword required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "No user found" });

    if (!user.resetPasswordCode || !user.resetPasswordExpires) return res.status(400).json({ message: "No reset request found" });
    if (user.resetPasswordCode !== code) return res.status(400).json({ message: "Invalid code" });
    if (user.resetPasswordExpires < Date.now()) return res.status(400).json({ message: "Code expired" });

    user.password = newPassword; // will be hashed by pre save
    user.resetPasswordCode = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getMe = async (req, res) => {
  try {
    // req.user set by authMiddleware
    const user = await User.findById(req.user.id).select("-password -verificationCode -resetPasswordCode");
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
