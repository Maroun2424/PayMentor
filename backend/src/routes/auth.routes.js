const express = require("express");
const passport = require("passport");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

router.post("/register", async (req, res) => {
  const { username, password, role } = req.body;

  const user = new User({ username, role });
  await User.register(user, password);

  res.json({ message: "registered" });
});

router.post("/login", passport.authenticate("local", { session: false }), (req, res) => {
  const token = jwt.sign(
    { id: req.user._id, role: req.user.role },
    "SECRET_KEY",
    { expiresIn: "1d" }
  );

  res.json({ token });
});

module.exports = router;
