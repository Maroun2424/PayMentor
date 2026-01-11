const express = require("express");
const Application = require("../models/Application");
const Mission = require("../models/Mission");
const Review = require("../models/Review");
const SupportMessage = require("../models/SupportMessage");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.patch("/account/email", requireAuth, async (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim() : "";
  await req.user.updateOne({ email });
  return res.json({ message: "ok" });
});

router.patch("/account/password", requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: "Missing fields" });
  }

  req.user.changePassword(currentPassword, newPassword, (error) => {
    if (error) {
      return res.status(400).json({ message: "Invalid password" });
    }
    return res.json({ message: "ok" });
  });
});

router.delete("/account", requireAuth, async (req, res) => {
  const userId = req.user._id;

  if (req.user.role === "COMPANY") {
    const missions = await Mission.find({ company: userId }).select("_id");
    const missionIds = missions.map((mission) => mission._id);
    if (missionIds.length > 0) {
      await Application.deleteMany({ mission: { $in: missionIds } });
      await Review.deleteMany({ mission: { $in: missionIds } });
    }
    await Mission.deleteMany({ company: userId });
    await Review.deleteMany({ company: userId });
  } else {
    await Application.deleteMany({ freelance: userId });
    await Review.deleteMany({ freelance: userId });
  }

  await SupportMessage.deleteMany({ user: userId });
  await req.user.deleteOne();

  return res.json({ message: "ok" });
});

module.exports = router;
