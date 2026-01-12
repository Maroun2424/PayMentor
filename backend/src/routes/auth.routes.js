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

    const {
      username,
      password,
      role,
      firstName,
      lastName,
      email,
      headline,
      linkedinUrl,
      websiteUrl,
      portfolioUrl,
      cvUrl,
      availability,
      skills,
      bio,
      dailyRate,
      location,
      companyName,
      companyDescription,
    } = req.body;

    if (!username || !password || !role || !firstName || !lastName) {
      return res.status(400).json({ message: "Missing fields" });
    }

    if (!["COMPANY", "FREELANCE"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const user = new User({
      username,
      role,
      firstName,
      lastName,
      email,
      headline,
      linkedinUrl,
      websiteUrl,
      portfolioUrl,
      cvUrl,
      availability,
      skills: Array.isArray(skills)
        ? skills
        : typeof skills === "string" && skills
        ? skills.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
      bio,
      dailyRate,
      location,
      companyName,
      companyDescription,
    });

    await User.register(user, password);

    res.status(201).json({ message: "registered" });
  } catch (err) {
    console.error(err);
    if (err?.name === "UserExistsError") {
      return res.status(409).json({ message: "Username already exists" });
    }
    return res.status(500).json({ message: "register failed" });
  }
});

router.post(
  "/login",
  passport.authenticate("local", { session: false }),
  (req, res) => {
    const jwtSecret = process.env.JWT_SECRET;
    const token = jwt.sign(
      {
        id: req.user._id,
        role: req.user.role,
      },
      jwtSecret,
      { expiresIn: "1d" }
    );

    res.json({ token });
  }
);

module.exports = router;
