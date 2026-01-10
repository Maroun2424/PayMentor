const express = require("express");
const Mission = require("../models/Mission");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/", async (req, res) => {
  const missions = await Mission.find().populate("company", "username role");
  res.json(missions);
});

router.post("/", requireAuth, async (req, res) => {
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

router.get("/:id", async (req, res) => {
  try {
    const mission = await Mission.findById(req.params.id).populate(
      "company",
      "username role"
    );

    if (!mission) {
      return res.status(404).json({ message: "Mission not found" });
    }

    return res.json(mission);
  } catch (error) {
    return res.status(404).json({ message: "Mission not found" });
  }
});

module.exports = router;
