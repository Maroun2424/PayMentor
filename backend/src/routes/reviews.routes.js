const express = require("express");
const Application = require("../models/Application");
const Mission = require("../models/Mission");
const Review = require("../models/Review");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/reviews", requireAuth, async (req, res) => {
  if (req.user.role !== "COMPANY") {
    return res.status(403).json({ message: "Forbidden" });
  }

  const { missionId, freelanceId, rating, comment } = req.body || {};
  if (!missionId || !freelanceId || !rating) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const numericRating = Number(rating);
  if (Number.isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ message: "Invalid rating" });
  }

  const mission = await Mission.findById(missionId);
  if (!mission) {
    return res.status(404).json({ message: "Mission not found" });
  }

  if (String(mission.company) !== String(req.user._id)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const acceptedApplication = await Application.findOne({
    mission: mission._id,
    freelance: freelanceId,
    status: "ACCEPTED",
  });

  if (!acceptedApplication) {
    return res.status(409).json({ message: "Freelance not accepted" });
  }

  try {
    const review = await Review.create({
      mission: mission._id,
      company: req.user._id,
      freelance: freelanceId,
      rating: numericRating,
      comment,
    });
    return res.status(201).json(review);
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "Review already exists" });
    }
    return res.status(500).json({ message: "Review creation failed" });
  }
});

router.get("/freelances/:id/reviews", async (req, res) => {
  const reviews = await Review.find({ freelance: req.params.id })
    .populate("company", "companyName firstName lastName")
    .populate("mission", "title")
    .sort({ createdAt: -1 });

  const count = reviews.length;
  const avg =
    count === 0
      ? 0
      : reviews.reduce((sum, item) => sum + (item.rating || 0), 0) / count;

  return res.json({ reviews, avg, count });
});

router.get("/me/reviews", requireAuth, async (req, res) => {
  if (req.user.role !== "FREELANCE") {
    return res.status(403).json({ message: "Forbidden" });
  }

  const reviews = await Review.find({ freelance: req.user._id })
    .populate("company", "companyName firstName lastName")
    .populate("mission", "title")
    .sort({ createdAt: -1 });

  const count = reviews.length;
  const avg =
    count === 0
      ? 0
      : reviews.reduce((sum, item) => sum + (item.rating || 0), 0) / count;

  return res.json({ reviews, avg, count });
});

module.exports = router;
