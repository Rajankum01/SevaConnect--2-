// @desc    Upload a single image to Cloudinary
// @route   POST /api/upload
// @access  Private
// Requires CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET
// in .env. Field name must be "image" (see routes/uploadRoutes.js).
const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error("No image file was uploaded");
    }

    // multer-storage-cloudinary attaches the uploaded file's Cloudinary URL
    // to req.file.path, and its public_id to req.file.filename.
    res.status(201).json({
      success: true,
      url: req.file.path,
      publicId: req.file.filename,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadImage };
