const express = require("express");
const Mission = require("../models/Mission");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/missions", async (req, res) => {
  const missions = await Mission.find().populate("company", "username role");
  res.json(missions);
});

router.post("/missions", requireAuth, async (req, res) => {
  if (req.user.role !== "COMPANY") {
    return res.status(403).json({ message: "Forbidden" });
  }

  const { title, description, budget } = req.body;

  if (!title || !description || !budget) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const mission = await Mission.create({
    title,
    description,
    budget,
    company: req.user._id,
  });

  res.status(201).json(mission);
});

module.exports = router;
