const express = require("express");
const Application = require("../models/Application");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/applications/me", requireAuth, async (req, res) => {
  if (req.user.role !== "FREELANCE") {
    return res.status(403).json({ message: "Forbidden" });
  }

  const applications = await Application.find({ freelance: req.user._id })
    .populate("mission")
    .sort({ createdAt: -1 });

  return res.json(applications);
});

router.patch("/applications/:appId", requireAuth, async (req, res) => {
  if (req.user.role !== "COMPANY") {
    return res.status(403).json({ message: "Forbidden" });
  }

  const { status } = req.body;
  if (!["ACCEPTED", "REJECTED"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  const application = await Application.findById(req.params.appId).populate(
    "mission",
    "company status"
  );

  if (!application) {
    return res.status(404).json({ message: "Application not found" });
  }

  if (
    !application.mission ||
    String(application.mission.company) !== String(req.user._id)
  ) {
    return res.status(403).json({ message: "Forbidden" });
  }

  application.status = status;
  await application.save();

  if (status === "ACCEPTED" && application.mission) {
    application.mission.status = "IN_PROGRESS";
    await application.mission.save();
  }

  await application.populate(
    "freelance",
    "username role firstName lastName headline"
  );

  return res.json(application);
});

module.exports = router;
