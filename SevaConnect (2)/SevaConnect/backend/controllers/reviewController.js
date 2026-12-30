const Review = require("../models/Review");
const Booking = require("../models/Booking");
const Service = require("../models/Service");

// Recalculate and store a provider's average rating on all their services
const recalcProviderRating = async (providerId) => {
  const stats = await Review.aggregate([
    { $match: { provider: providerId } },
    { $group: { _id: "$provider", avgRating: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);

  const { avgRating = 0, count = 0 } = stats[0] || {};

  await Service.updateMany(
    { provider: providerId },
    { avgRating: Math.round(avgRating * 10) / 10, reviewCount: count }
  );
};

// @desc    Submit a review for a completed booking
// @route   POST /api/reviews
// @access  Private (user)
const createReview = async (req, res, next) => {
  try {
    const { booking: bookingId, rating, comment } = req.body;

    if (!bookingId || !rating) {
      res.status(400);
      throw new Error("Booking and rating are required");
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      res.status(404);
      throw new Error("Booking not found");
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("You can only review your own bookings");
    }

    if (booking.status !== "Completed") {
      res.status(400);
      throw new Error("You can only review a completed booking");
    }

    const alreadyReviewed = await Review.findOne({ booking: bookingId });
    if (alreadyReviewed) {
      res.status(400);
      throw new Error("This booking has already been reviewed");
    }

    const review = await Review.create({
      user: req.user._id,
      provider: booking.provider,
      booking: bookingId,
      rating,
      comment,
    });

    await recalcProviderRating(booking.provider);

    res.status(201).json({ success: true, review });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews for a provider
// @route   GET /api/reviews/provider/:id
// @access  Public
const getProviderReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ provider: req.params.id })
      .populate("user", "name profileImage")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    next(error);
  }
};

module.exports = { createReview, getProviderReviews };
