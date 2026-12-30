const express = require("express");
const {
  getStats,
  getAllUsers,
  deleteUser,
  verifyUser,
  verifyService,
  deleteReview,
} = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Every route here is admin-only
router.use(protect, authorize("admin"));

router.get("/stats", getStats);
router.get("/users", getAllUsers);
router.delete("/users/:id", deleteUser);
router.put("/users/:id/verify", verifyUser);
router.put("/services/:id/verify", verifyService);
router.delete("/reviews/:id", deleteReview);

module.exports = router;
