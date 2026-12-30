const User = require("../models/User");
const crypto = require("crypto");
const generateToken = require("../utils/generateToken");

// Shape the user object sent back to the client - never include password.
const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  location: user.location,
  profileImage: user.profileImage,
  isVerified: user.isVerified,
  createdAt: user.createdAt,
});

// @desc    Register a new user or provider
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res, next) => {
  try {
    const { name, email, phone, password, confirmPassword, location, role } = req.body;

    if (!name || !email || !phone || !password || !location) {
      res.status(400);
      throw new Error("Please fill in all required fields");
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      res.status(400);
      throw new Error("Passwords do not match");
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(400);
      throw new Error("An account with this email already exists");
    }

    const user = await User.create({
      name,
      email,
      phone,
      password,
      location,
      role: role === "provider" ? "provider" : "user", // never trust client for "admin"
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login with email & password
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error("Please provide email and password");
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error("Invalid email or password");
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get the logged-in user's profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res, next) => {
  try {
    // req.user is already attached (without password) by the `protect` middleware
    res.status(200).json({
      success: true,
      user: formatUser(req.user),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Request a password reset token
// @route   POST /api/auth/forgot-password
// @access  Public
// NOTE (demo-only): SevaConnect has no email service wired up, so the
// reset link is returned directly in the API response and shown in the
// UI. In production, generate the same token but email the link instead
// of returning it, and drop `resetUrl`/`demoToken` from the response.
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400);
      throw new Error("Please provide your email");
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    // Always respond the same way whether or not the email exists,
    // so this endpoint can't be used to check which emails are registered.
    if (!user) {
      return res.status(200).json({
        success: true,
        message: "If that email is registered, a reset link has been generated.",
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    user.resetPasswordExpire = Date.now() + 30 * 60 * 1000; // 30 minutes
    await user.save();

    const resetUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/reset-password/${resetToken}`;

    res.status(200).json({
      success: true,
      message: "If that email is registered, a reset link has been generated.",
      // demo-only fields - remove once a real email service sends `resetUrl` instead
      demoToken: resetToken,
      resetUrl,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password using a valid token
// @route   PUT /api/auth/reset-password/:token
// @access  Public
const resetPassword = async (req, res, next) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6) {
      res.status(400);
      throw new Error("Password must be at least 6 characters");
    }

    const hashedToken = crypto.createHash("sha256").update(req.params.token).digest("hex");

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() },
    }).select("+password");

    if (!user) {
      res.status(400);
      throw new Error("Reset link is invalid or has expired");
    }

    user.password = password; // hashed automatically by the pre-save hook
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: "Password reset successful",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { registerUser, loginUser, getMe, forgotPassword, resetPassword };
