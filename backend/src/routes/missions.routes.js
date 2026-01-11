const express = require("express");
const Mission = require("../models/Mission");
const Application = require("../models/Application");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/", async (req, res) => {
  const missions = await Mission.find().populate(
    "company",
    "username role companyName firstName lastName"
  );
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

router.post("/:id/apply", requireAuth, async (req, res) => {
  if (req.user.role !== "FREELANCE") {
    return res.status(403).json({ message: "Forbidden" });
  }

  const mission = await Mission.findById(req.params.id);
  if (!mission) {
    return res.status(404).json({ message: "Mission not found" });
  }

  try {
    const application = await Application.create({
      mission: mission._id,
      freelance: req.user._id,
    });
    const io = req.app.get("io");
    if (io) {
      io.to(`company:${mission.company}`).emit("application:new", {
        missionId: mission._id,
        missionTitle: mission.title,
        freelance: {
          id: req.user._id,
          username: req.user.username,
        },
      });
    }
    return res.status(201).json(application);
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "Already applied" });
    }
    return res.status(500).json({ message: "Application failed" });
  }
});

router.get("/:id/applications", requireAuth, async (req, res) => {
  if (req.user.role !== "COMPANY") {
    return res.status(403).json({ message: "Forbidden" });
  }

  const mission = await Mission.findById(req.params.id);
  if (!mission) {
    return res.status(404).json({ message: "Mission not found" });
  }

  if (String(mission.company) !== String(req.user._id)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  const applications = await Application.find({ mission: mission._id }).populate(
    "freelance",
    "username role firstName lastName headline"
  );
  return res.json(applications);
});

router.get("/:id", async (req, res) => {
  try {
    const mission = await Mission.findById(req.params.id).populate(
      "company",
      "username role companyName firstName lastName"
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
