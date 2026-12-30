const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verifies the JWT from the Authorization header and attaches the
// logged-in user (without password) to req.user.
const protect = async (req, res, next) => {
  let token;

  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      token = authHeader.split(" ")[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        res.status(401);
        throw new Error("User no longer exists");
      }

      return next();
    } catch (error) {
      res.status(401);
      return next(new Error("Not authorized, token invalid or expired"));
    }
  }

  res.status(401);
  return next(new Error("Not authorized, no token provided"));
};

// Restricts a route to specific roles, e.g. authorize("admin", "provider")
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403);
      return next(
        new Error(`Role '${req.user?.role || "unknown"}' is not allowed to access this resource`)
      );
    }
    next();
  };
};

module.exports = { protect, authorize };
