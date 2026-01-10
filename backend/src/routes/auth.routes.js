const express = require("express");
const passport = require("passport");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({ message: "Body missing" });
    }

    const { username, password, role } = req.body;

    if (!username || !password || !role) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const user = new User({ username, role });
    await User.register(user, password);

    res.status(201).json({ message: "registered" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "register failed" });
  }
});

router.post(
  "/login",
  passport.authenticate("local", { session: false }),
  (req, res) => {
    const token = jwt.sign(
      {
        id: req.user._id,
        role: req.user.role,
      },
      "SECRET_KEY",
      { expiresIn: "1d" }
    );

    res.json({ token });
  }
);

module.exports = router;
