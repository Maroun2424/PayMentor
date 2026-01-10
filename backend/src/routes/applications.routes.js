const express = require("express");
const Application = require("../models/Application");
const Mission = require("../models/Mission");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/missions/:id/apply", requireAuth, async (req, res) => {
  if (req.user.role !== "FREELANCE") {
    return res.status(403).json({ message: "Only freelancers can apply" });
  }

  const mission = await Mission.findById(req.params.id);
  if (!mission) {
    return res.status(404).json({ message: "Mission not found" });
  }

  const exists = await Application.findOne({
    mission: mission._id,
    freelance: req.user._id,
  });

  if (exists) {
    return res.status(400).json({ message: "Already applied" });
  }

  const application = await Application.create({
    mission: mission._id,
    freelance: req.user._id,
  });

  res.status(201).json(application);
});

router.get("/missions/:id/applications", requireAuth, async (req, res) => {
  if (req.user.role !== "COMPANY") {
    return res.status(403).json({ message: "Only companies can see applications" });
  }

  const applications = await Application.find({
    mission: req.params.id,
  }).populate("freelance", "username role");

  res.json(applications);
});

router.patch("/applications/:id/accept", requireAuth, async (req, res) => {
  if (req.user.role !== "COMPANY") {
    return res.status(403).json({ message: "Only companies can accept" });
  }

  const application = await Application.findById(req.params.id).populate("mission");
  if (!application) {
    return res.status(404).json({ message: "Application not found" });
  }

  application.status = "ACCEPTED";
  await application.save();

  application.mission.status = "IN_PROGRESS";
  await application.mission.save();

  res.json({ message: "Application accepted" });
});

module.exports = router;
