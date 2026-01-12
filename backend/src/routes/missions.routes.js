const express = require("express");
const Mission = require("../models/Mission");
const Application = require("../models/Application");
const Payment = require("../models/Payment");
const User = require("../models/User");
const { requireAuth, requireRole } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/", async (req, res) => {
  const missions = await Mission.find().populate(
    "company",
    "username role companyName firstName lastName"
  );
  res.json(missions);
});

router.post("/", requireAuth, requireRole("COMPANY"), async (req, res) => {
  const { title, description, budget, workMode, location, publishAt } = req.body;

  if (!title || !description || !budget) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const normalizedWorkMode =
    workMode && typeof workMode === "string"
      ? workMode.toUpperCase()
      : "REMOTE";
  if (!["REMOTE", "ONSITE"].includes(normalizedWorkMode)) {
    return res.status(400).json({ message: "Invalid work mode" });
  }
  const normalizedLocation =
    typeof location === "string" ? location.trim() : "";
  if (normalizedWorkMode === "ONSITE" && !normalizedLocation) {
    return res.status(400).json({ message: "Location required for onsite missions" });
  }

  let publishDate = undefined;
  if (typeof publishAt === "string" && publishAt.trim().length > 0) {
    const parsed = new Date(publishAt);
    if (Number.isNaN(parsed.getTime())) {
      return res.status(400).json({ message: "Invalid publish date" });
    }
    publishDate = parsed;
  }

  const mission = await Mission.create({
    title,
    description,
    budget,
    workMode: normalizedWorkMode,
    location: normalizedLocation,
    publishAt: publishDate,
    company: req.user._id,
  });

  res.status(201).json(mission);
});

router.post(
  "/:id/apply",
  requireAuth,
  requireRole("FREELANCE"),
  async (req, res) => {
  const mission = await Mission.findById(req.params.id);
  if (!mission) {
    return res.status(404).json({ message: "Mission not found" });
  }

  if (mission.status !== "OPEN") {
    return res
      .status(409)
      .json({ message: "Mission closed to applications" });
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
    console.error("[missions] apply failed", {
      missionId: mission._id,
      userId: req.user._id,
      error: error?.message,
    });
    return res.status(500).json({ message: "Application failed" });
  }
  }
);

router.patch(
  "/:id/close",
  requireAuth,
  requireRole("COMPANY"),
  async (req, res) => {
    const mission = await Mission.findById(req.params.id);
    if (!mission) {
      return res.status(404).json({ message: "Mission not found" });
    }

    if (String(mission.company) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (mission.status === "DONE") {
      return res.status(409).json({ message: "Mission already completed" });
    }

    try {
      const updated = await Mission.findByIdAndUpdate(
        mission._id,
        { status: "CLOSED" },
        { new: true, runValidators: false }
      );
      const acceptedApp = await Application.findOne({
        mission: mission._id,
        status: "ACCEPTED",
      });
      let payment = await Payment.findOne({ mission: mission._id });

      if (acceptedApp) {
        const alreadyPaid = payment && payment.status === "PAID";
        if (!payment) {
          payment = await Payment.create({
            mission: mission._id,
            amount: mission.budget,
            status: "PAID",
          });
        } else {
          payment.status = "PAID";
          payment.amount = mission.budget;
          await payment.save();
        }
        if (!alreadyPaid) {
          const freelanceUser = await User.findById(acceptedApp.freelance);
          if (freelanceUser?.role === "FREELANCE") {
            await User.findByIdAndUpdate(acceptedApp.freelance, {
              $inc: { balance: mission.budget || 0 },
            });
          }
        }
      } else {
        if (payment) {
          await Payment.deleteMany({ mission: mission._id });
          payment = null;
        }
      }

      return res.json({ mission: updated, payment });
    } catch (error) {
      console.error("[missions] close failed", {
        missionId: mission._id,
        userId: req.user._id,
        error: error?.message,
      });
      return res.status(500).json({ message: "Could not close mission" });
    }
  }
);

router.patch(
  "/:id/complete",
  requireAuth,
  requireRole("COMPANY"),
  async (req, res) => {
    const mission = await Mission.findById(req.params.id);
    if (!mission) {
      return res.status(404).json({ message: "Mission not found" });
    }

    if (String(mission.company) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (mission.status !== "IN_PROGRESS") {
      return res.status(409).json({ message: "Mission not in progress" });
    }

    try {
      const acceptedApp = await Application.findOne({
        mission: mission._id,
        status: "ACCEPTED",
      });
      if (!acceptedApp) {
        return res
          .status(409)
          .json({ message: "No accepted freelance for this mission" });
      }

      mission.status = "DONE";
      await mission.save();

      let payment = await Payment.findOne({ mission: mission._id });

      const alreadyPaid = payment && payment.status === "PAID";
      if (!payment) {
        payment = await Payment.create({
          mission: mission._id,
          amount: mission.budget,
          status: "PAID",
        });
      } else {
        payment.status = "PAID";
        payment.amount = mission.budget;
        await payment.save();
      }
      if (!alreadyPaid) {
        const freelanceUser = await User.findById(acceptedApp.freelance);
        if (freelanceUser?.role === "FREELANCE") {
          await User.findByIdAndUpdate(acceptedApp.freelance, {
            $inc: { balance: mission.budget || 0 },
          });
        }
      }

      return res.json({ mission, payment });
    } catch (error) {
      console.error("[missions] complete failed", {
        missionId: mission._id,
        userId: req.user._id,
        error: error?.message,
      });
      return res.status(500).json({ message: "Could not complete mission" });
    }
  }
);

router.delete(
  "/:id",
  requireAuth,
  requireRole("COMPANY"),
  async (req, res) => {
    const mission = await Mission.findById(req.params.id);
    if (!mission) {
      return res.status(404).json({ message: "Mission not found" });
    }

    if (String(mission.company) !== String(req.user._id)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    try {
      await Application.deleteMany({ mission: mission._id });
      if (Payment && Payment.deleteMany) {
        await Payment.deleteMany({ mission: mission._id });
      }
      await mission.deleteOne();
      return res.status(204).send();
    } catch (error) {
      console.error("[missions] delete failed", {
        missionId: mission._id,
        userId: req.user._id,
        error: error?.message,
      });
      return res.status(500).json({ message: "Could not delete mission" });
    }
  }
);

router.get(
  "/:id/applications",
  requireAuth,
  requireRole("COMPANY"),
  async (req, res) => {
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
  }
);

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
