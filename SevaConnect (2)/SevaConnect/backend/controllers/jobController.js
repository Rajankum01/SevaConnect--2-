const Job = require("../models/Job");
const JobApplication = require("../models/JobApplication");

// @desc    Get all active jobs (with search/filter)
// @route   GET /api/jobs
// @access  Public
const getJobs = async (req, res, next) => {
  try {
    const { q, type, location } = req.query;
    const query = { isActive: true };

    if (q) {
      query.$or = [
        { title: { $regex: q, $options: "i" } },
        { company: { $regex: q, $options: "i" } },
      ];
    }
    if (type && type !== "all") query.type = type;
    if (location) query.location = { $regex: location, $options: "i" };

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.max(1, Number(req.query.limit) || 6);
    const skip = (page - 1) * limit;

    const [jobs, total] = await Promise.all([
      Job.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Job.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single job
// @route   GET /api/jobs/:id
// @access  Public
const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      res.status(404);
      throw new Error("Job not found");
    }
    res.status(200).json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

// @desc    Post a new job
// @route   POST /api/jobs
// @access  Private
const createJob = async (req, res, next) => {
  try {
    const { title, company, type, location, salary, description, category } = req.body;

    if (!title || !company || !type || !location || !salary || !description) {
      res.status(400);
      throw new Error("Please fill in all required fields");
    }

    const job = await Job.create({
      title,
      company,
      type,
      location,
      salary,
      description,
      category,
      postedBy: req.user._id,
    });

    res.status(201).json({ success: true, job });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a job (owner or admin only)
// @route   PUT /api/jobs/:id
// @access  Private
const updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      res.status(404);
      throw new Error("Job not found");
    }

    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      res.status(403);
      throw new Error("Not authorized to edit this job");
    }

    const fields = ["title", "company", "type", "location", "salary", "description", "category", "isActive"];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) job[field] = req.body[field];
    });

    const updated = await job.save();
    res.status(200).json({ success: true, job: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a job (owner or admin only)
// @route   DELETE /api/jobs/:id
// @access  Private
const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      res.status(404);
      throw new Error("Job not found");
    }

    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      res.status(403);
      throw new Error("Not authorized to delete this job");
    }

    await job.deleteOne();
    res.status(200).json({ success: true, message: "Job deleted" });
  } catch (error) {
    next(error);
  }
};

// @desc    Apply to a job
// @route   POST /api/jobs/:id/apply
// @access  Private
const applyToJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      res.status(404);
      throw new Error("Job not found");
    }

    const application = await JobApplication.create({
      job: job._id,
      applicant: req.user._id,
      coverNote: req.body.coverNote || "",
    });

    res.status(201).json({ success: true, application });
  } catch (error) {
    if (error.code === 11000) {
      res.status(400);
      return next(new Error("You have already applied to this job"));
    }
    next(error);
  }
};

module.exports = { getJobs, getJobById, createJob, updateJob, deleteJob, applyToJob };
