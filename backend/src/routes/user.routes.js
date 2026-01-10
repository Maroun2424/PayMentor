const express = require("express");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/me", requireAuth, (req, res) => {
  res.json({
    id: req.user._id,
    username: req.user.username,
    role: req.user.role,
  });
});

module.exports = router;
