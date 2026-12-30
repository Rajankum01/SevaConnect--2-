const Service = require("../models/Service");

// @desc    Get all services (with search/filter/sort)
// @route   GET /api/services
// @access  Public
const getServices = async (req, res, next) => {
  try {
    const { q, category, location, minRating, maxPrice, sort: sortBy } = req.query;

    const query = { isActive: true };

    if (q) {
      query.$or = [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ];
    }
    if (category && category !== "all") query.category = category;
    if (location) query.location = { $regex: location, $options: "i" };
    if (minRating) query.avgRating = { $gte: Number(minRating) };
    if (maxPrice) query.price = { ...(query.price || {}), $lte: Number(maxPrice) };

    let sort = { avgRating: -1 };
    if (sortBy === "price-low") sort = { price: 1 };
    if (sortBy === "price-high") sort = { price: -1 };
    if (sortBy === "newest") sort = { createdAt: -1 };

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 6);
    const skip = (page - 1) * limit;

    const [services, total] = await Promise.all([
      Service.find(query)
        .populate("provider", "name email phone location profileImage isVerified")
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Service.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: services.length,
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      services,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single service by id
// @route   GET /api/services/:id
// @access  Public
const getServiceById = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id).populate(
      "provider",
      "name email phone location profileImage isVerified"
    );

    if (!service) {
      res.status(404);
      throw new Error("Service not found");
    }

    res.status(200).json({ success: true, service });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new service listing
// @route   POST /api/services
// @access  Private (provider only)
const createService = async (req, res, next) => {
  try {
    const { title, category, description, price, location, experience, images, lat, lng } = req.body;

    if (!title || !category || !description || !price || !location) {
      res.status(400);
      throw new Error("Please fill in all required fields");
    }

    const service = await Service.create({
      title,
      category,
      description,
      price,
      location,
      experience,
      images,
      lat,
      lng,
      provider: req.user._id,
    });

    res.status(201).json({ success: true, service });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a service listing (owner only)
// @route   PUT /api/services/:id
// @access  Private (provider - owner only)
const updateService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      res.status(404);
      throw new Error("Service not found");
    }

    if (service.provider.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      res.status(403);
      throw new Error("Not authorized to edit this service");
    }

    const fields = ["title", "category", "description", "price", "location", "experience", "images", "isActive", "lat", "lng"];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) service[field] = req.body[field];
    });

    const updated = await service.save();
    res.status(200).json({ success: true, service: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a service listing (owner or admin only)
// @route   DELETE /api/services/:id
// @access  Private (provider - owner only, or admin)
const deleteService = async (req, res, next) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      res.status(404);
      throw new Error("Service not found");
    }

    if (service.provider.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      res.status(403);
      throw new Error("Not authorized to delete this service");
    }

    await service.deleteOne();
    res.status(200).json({ success: true, message: "Service deleted" });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all services belonging to the logged-in provider
// @route   GET /api/services/my/listings
// @access  Private (provider)
const getMyServices = async (req, res, next) => {
  try {
    const services = await Service.find({ provider: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: services.length, services });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
  getMyServices,
};
