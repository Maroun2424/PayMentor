const express = require("express");
const Application = require("../models/Application");
const { requireAuth, requireRole } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get(
  "/applications/me",
  requireAuth,
  requireRole("FREELANCE"),
  async (req, res) => {
  const applications = await Application.find({ freelance: req.user._id })
    .populate("mission")
    .sort({ createdAt: -1 });

  return res.json(applications);
  }
);

async function getOwnedApplication(appId, userId) {
  const application = await Application.findById(appId).populate(
    "mission",
    "company status"
  );

  if (!application) {
    return { error: { code: 404, message: "Application not found" } };
  }

  if (!application.mission || String(application.mission.company) !== String(userId)) {
    return { error: { code: 403, message: "Forbidden" } };
  }

  return { application };
}

router.patch(
  "/applications/:appId",
  requireAuth,
  requireRole("COMPANY"),
  async (req, res) => {
    const { status } = req.body;
    if (!["ACCEPTED", "REJECTED"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const { error, application } = await getOwnedApplication(
      req.params.appId,
      req.user._id
    );
    if (error) {
      return res.status(error.code).json({ message: error.message });
    }

  if (application.status !== "PENDING") {
    return res.status(409).json({ message: "Decision already made" });
  }

  if (status === "ACCEPTED" && application.mission) {
    const alreadyAccepted = await Application.findOne({
      mission: application.mission._id,
      status: "ACCEPTED",
      _id: { $ne: application._id },
    });
    if (alreadyAccepted) {
      return res.status(409).json({ message: "Freelance already selected" });
    }
  }

  application.status = status;
  await application.save();

  if (status === "ACCEPTED" && application.mission) {
    application.mission.status = "IN_PROGRESS";
    await application.mission.save();
    await Application.updateMany(
      { mission: application.mission._id, status: "PENDING", _id: { $ne: application._id } },
      { $set: { status: "REJECTED" } }
    );
  }

    await application.populate(
      "freelance",
      "username role firstName lastName headline"
    );

    return res.json(application);
  }
);

router.patch(
  "/applications/:appId/accept",
  requireAuth,
  requireRole("COMPANY"),
  async (req, res) => {
    const { error, application } = await getOwnedApplication(
      req.params.appId,
      req.user._id
    );
    if (error) {
      return res.status(error.code).json({ message: error.message });
    }

  if (application.status !== "PENDING") {
    return res.status(409).json({ message: "Decision already made" });
  }

  const alreadyAccepted = await Application.findOne({
    mission: application.mission._id,
    status: "ACCEPTED",
    _id: { $ne: application._id },
  });
  if (alreadyAccepted) {
    return res.status(409).json({ message: "Freelance already selected" });
  }

  application.status = "ACCEPTED";
  await application.save();

  if (application.mission) {
    application.mission.status = "IN_PROGRESS";
    await application.mission.save();
    await Application.updateMany(
      { mission: application.mission._id, status: "PENDING", _id: { $ne: application._id } },
      { $set: { status: "REJECTED" } }
    );
  }

    await application.populate(
      "freelance",
      "username role firstName lastName headline"
    );

    return res.json(application);
  }
);

router.patch(
  "/applications/:appId/reject",
  requireAuth,
  requireRole("COMPANY"),
  async (req, res) => {
    const { error, application } = await getOwnedApplication(
      req.params.appId,
      req.user._id
    );
    if (error) {
      return res.status(error.code).json({ message: error.message });
    }

    if (application.status !== "PENDING") {
      return res.status(409).json({ message: "Decision already made" });
    }

    application.status = "REJECTED";
    await application.save();
    await application.populate(
      "freelance",
      "username role firstName lastName headline"
    );
    return res.json(application);
  }
);

module.exports = router;
