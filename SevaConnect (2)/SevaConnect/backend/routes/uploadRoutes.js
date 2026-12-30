const express = require("express");
const upload = require("../middleware/upload");
const { uploadImage } = require("../controllers/uploadController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, upload.single("image"), uploadImage);

module.exports = router;
