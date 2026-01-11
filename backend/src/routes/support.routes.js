const express = require("express");
const jwt = require("jsonwebtoken");
const SupportMessage = require("../models/SupportMessage");
const User = require("../models/User");

const router = express.Router();

async function getUserFromRequest(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const token = authHeader.split(" ")[1];
  if (!token) return null;

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);
    return user || null;
  } catch (error) {
    return null;
  }
}

router.post("/support/messages", async (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ message: "Missing fields" });
  }

  const user = await getUserFromRequest(req);

  await SupportMessage.create({
    name,
    email,
    subject,
    message,
    user: user?._id || null,
  });

  return res.status(201).json({ message: "received" });
});

module.exports = router;
