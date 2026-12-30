const User = require("../models/User");
const Service = require("../models/Service");
const Booking = require("../models/Booking");
const Job = require("../models/Job");
const Review = require("../models/Review");

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/stats
// @access  Private (admin)
const getStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalProviders,
      totalServices,
      totalBookings,
      pendingVerification,
      totalJobs,
      bookingsByStatus,
    ] = await Promise.all([
      User.countDocuments({ role: "user" }),
      User.countDocuments({ role: "provider" }),
      Service.countDocuments(),
      Booking.countDocuments(),
      User.countDocuments({ role: "provider", isVerified: false }),
      Job.countDocuments(),
      Booking.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalProviders,
        totalServices,
        totalBookings,
        pendingVerification,
        totalJobs,
        bookingsByStatus,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (optionally filtered by role)
// @route   GET /api/admin/users
// @access  Private (admin)
const getAllUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const query = role && role !== "all" ? { role } : {};
    const users = await User.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify (or unverify) a provider account
// @route   PUT /api/admin/users/:id/verify
// @access  Private (admin)
const verifyUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    user.isVerified = req.body.isVerified !== undefined ? req.body.isVerified : !user.isVerified;
    await user.save();

    // Keep their listed services' verified badge in sync
    await Service.updateMany({ provider: user._id }, { isVerified: user.isVerified });

    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private (admin)
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    await user.deleteOne();
    res.status(200).json({ success: true, message: "User deleted" });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify a service listing
// @route   PUT /api/admin/services/:id/verify
// @access  Private (admin)
const verifyService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      res.status(404);
      throw new Error("Service not found");
    }
    service.isVerified = true;
    await service.save();
    res.status(200).json({ success: true, service });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a review (moderation)
// @route   DELETE /api/admin/reviews/:id
// @access  Private (admin)
const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      res.status(404);
      throw new Error("Review not found");
    }
    await review.deleteOne();
    res.status(200).json({ success: true, message: "Review removed" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats, getAllUsers, deleteUser, verifyUser, verifyService, deleteReview };
