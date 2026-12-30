const express = require("express");
const {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
  getMyServices,
} = require("../controllers/serviceController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getServices);
router.get("/provider/mine", protect, authorize("provider", "admin"), getMyServices);
router.get("/:id", getServiceById);
router.post("/", protect, authorize("provider", "admin"), createService);
router.put("/:id", protect, authorize("provider", "admin"), updateService);
router.delete("/:id", protect, authorize("provider", "admin"), deleteService);

module.exports = router;
