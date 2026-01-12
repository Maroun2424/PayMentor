const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    console.warn("[auth] missing token", { path: req.path, method: req.method });
    return res.status(401).json({ message: "Authentication required" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const jwtSecret = process.env.JWT_SECRET;
    const payload = jwt.verify(token, jwtSecret);

    const user = await User.findById(payload.id);
    if (!user) {
      console.warn("[auth] user not found", { userId: payload.id });
      return res.status(401).json({ message: "Authentication required" });
    }

    req.user = user;
    next();
  } catch (err) {
    console.warn("[auth] invalid token", { error: err?.message });
    return res.status(401).json({ message: "Authentication required" });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }
    if (!roles.includes(req.user.role)) {
      console.warn("[auth] forbidden role", {
        path: req.path,
        method: req.method,
        role: req.user.role,
        expected: roles,
      });
      return res.status(403).json({ message: "Forbidden" });
    }
    return next();
  };
}

module.exports = { requireAuth, requireRole };
