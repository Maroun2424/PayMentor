const express = require("express");
const { requireAuth } = require("../middlewares/auth.middleware");
const Review = require("../models/Review");
const User = require("../models/User");

const router = express.Router();

function buildSkills(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function userResponse(user) {
  return {
    id: user._id,
    username: user.username,
    email: user.email,
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
    headline: user.headline,
    skills: user.skills,
    bio: user.bio,
    dailyRate: user.dailyRate,
    location: user.location,
    companyName: user.companyName,
    companyDescription: user.companyDescription,
    linkedinUrl: user.linkedinUrl,
    websiteUrl: user.websiteUrl,
    portfolioUrl: user.portfolioUrl,
    cvUrl: user.cvUrl,
    availability: user.availability,
    balance: user.role === "FREELANCE" ? user.balance : undefined,
  };
}

router.get("/me", requireAuth, (req, res) => {
  res.json(userResponse(req.user));
});

router.patch("/me", requireAuth, async (req, res) => {
  const updates = {};
  const body = req.body || {};

  const setString = (key) => {
    if (typeof body[key] === "string") {
      updates[key] = body[key].trim();
    }
  };

  if (req.user.role === "FREELANCE") {
    setString("headline");
    setString("bio");
    setString("location");
    setString("linkedinUrl");
    setString("portfolioUrl");
    setString("cvUrl");
    setString("availability");
    setString("websiteUrl");
    if (body.skills !== undefined) {
      updates.skills = buildSkills(body.skills);
    }
    if (body.dailyRate !== undefined && body.dailyRate !== null) {
      const rate = Number(body.dailyRate);
      if (!Number.isNaN(rate)) {
        updates.dailyRate = rate;
      }
    }
  }

  if (req.user.role === "COMPANY") {
    setString("companyName");
    setString("companyDescription");
    setString("websiteUrl");
    setString("linkedinUrl");
  }

  const updated = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
  });

  return res.json(userResponse(updated));
});

router.get("/freelances/:id", async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role !== "FREELANCE") {
    return res.status(404).json({ message: "Freelance not found" });
  }

  const reviews = await Review.find({ freelance: user._id });
  const count = reviews.length;
  const avg =
    count === 0
      ? 0
      : reviews.reduce((sum, item) => sum + (item.rating || 0), 0) / count;

  return res.json({
    id: user._id,
    firstName: user.firstName,
    lastName: user.lastName,
    headline: user.headline,
    skills: user.skills,
    bio: user.bio,
    dailyRate: user.dailyRate,
    location: user.location,
    linkedinUrl: user.linkedinUrl,
    portfolioUrl: user.portfolioUrl,
    cvUrl: user.cvUrl,
    availability: user.availability,
    reviews: { avg, count },
  });
});

router.get("/companies/:id", async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role !== "COMPANY") {
    return res.status(404).json({ message: "Company not found" });
  }

  return res.json({
    id: user._id,
    companyName: user.companyName,
    companyDescription: user.companyDescription,
    websiteUrl: user.websiteUrl,
    linkedinUrl: user.linkedinUrl,
  });
});

module.exports = router;
