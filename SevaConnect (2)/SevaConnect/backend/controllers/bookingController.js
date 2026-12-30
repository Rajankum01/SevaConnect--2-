const Booking = require("../models/Booking");
const Service = require("../models/Service");
const Notification = require("../models/Notification");

// Creates an in-app notification. A failure here must never break the booking itself.
const notify = async (userId, message, bookingId) => {
  try {
    await Notification.create({ user: userId, message, booking: bookingId });
  } catch (err) {
    console.error("Notification error:", err.message);
  }
};

// @desc    Create a booking request
// @route   POST /api/bookings
// @access  Private (user)
const createBooking = async (req, res, next) => {
  try {
    const { service: serviceId, date, time, address, description, contactNumber } = req.body;

    if (!serviceId || !date || !time || !address || !contactNumber) {
      res.status(400);
      throw new Error("Please fill in all required booking fields");
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      res.status(404);
      throw new Error("Service not found");
    }

    const booking = await Booking.create({
      user: req.user._id,
      provider: service.provider,
      service: service._id,
      date,
      time,
      address,
      description,
      contactNumber,
    });

    await notify(
      service.provider,
      `New request from ${req.user.name} for "${service.title}".`,
      booking._id
    );

    res.status(201).json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};

// @desc    Get bookings made by the logged-in user
// @route   GET /api/bookings/my
// @access  Private (user)
const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("service", "title category price")
      .populate("provider", "name phone location profileImage")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    next(error);
  }
};

// @desc    Get bookings received by the logged-in provider
// @route   GET /api/bookings/provider
// @access  Private (provider)
const getProviderBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ provider: req.user._id })
      .populate("service", "title category price")
      .populate("user", "name phone location")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a booking's status (provider accepts/rejects/updates)
// @route   PUT /api/bookings/:id/status
// @access  Private (provider - owner only)
const updateBookingStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ["Pending", "Accepted", "In Progress", "Completed", "Cancelled"];

    if (!allowed.includes(status)) {
      res.status(400);
      throw new Error(`Status must be one of: ${allowed.join(", ")}`);
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      res.status(404);
      throw new Error("Booking not found");
    }

    const isProviderOwner = booking.provider.toString() === req.user._id.toString();
    const isUserCancelling = booking.user.toString() === req.user._id.toString() && status === "Cancelled";

    if (!isProviderOwner && !isUserCancelling && req.user.role !== "admin") {
      res.status(403);
      throw new Error("Not authorized to update this booking");
    }

    const statusChanged = booking.status !== status;
    booking.status = status;
    await booking.save();

    if (statusChanged) {
      await booking.populate([
        { path: "service", select: "title" },
        { path: "user", select: "name" },
        { path: "provider", select: "name" },
      ]);
      const title = booking.service?.title || "your service";

      if (isUserCancelling && !isProviderOwner) {
        // Customer cancelled -> tell the provider
        await notify(
          booking.provider._id,
          `${booking.user?.name || "The customer"} cancelled the request for "${title}".`,
          booking._id
        );
      } else {
        // Provider (or admin) changed status -> tell the customer
        const providerName = booking.provider?.name || "The provider";
        const messages = {
          Accepted: `${providerName} accepted your request for "${title}".`,
          "In Progress": `${providerName} has started the work for "${title}".`,
          Completed: `Your service "${title}" has been completed by ${providerName}.`,
          Cancelled: `${providerName} cancelled your request for "${title}".`,
          Pending: `Your request for "${title}" is back to Pending.`,
        };
        await notify(booking.user._id, messages[status], booking._id);
      }
    }

    res.status(200).json({ success: true, booking });
  } catch (error) {
    next(error);
  }
};

module.exports = { createBooking, getMyBookings, getProviderBookings, updateBookingStatus };
