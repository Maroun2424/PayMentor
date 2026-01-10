const express = require("express");
const Payment = require("../models/Payment");
const Mission = require("../models/Mission");
const { requireAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/payments/create-intent", requireAuth, async (req, res) => {
  if (req.user.role !== "COMPANY") {
    return res.status(403).json({ message: "Only companies can pay" });
  }

  const { missionId, amount } = req.body;

  const mission = await Mission.findById(missionId);
  if (!mission) {
    return res.status(404).json({ message: "Mission not found" });
  }

  const payment = await Payment.create({
    mission: mission._id,
    amount,
  });

  // MOCK de paiement (simulation Stripe)
  res.json({
    clientSecret: "mock_client_secret_123",
    paymentId: payment._id,
  });
});

module.exports = router;
