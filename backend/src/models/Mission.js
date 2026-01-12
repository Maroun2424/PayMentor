const mongoose = require("mongoose");

const MissionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    budget: { type: Number, required: true },
    workMode: {
      type: String,
      enum: ["REMOTE", "ONSITE"],
      default: "REMOTE",
    },
    location: {
      type: String,
      default: "",
      trim: true,
    },
    publishAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["OPEN", "IN_PROGRESS", "DONE", "CLOSED"],
      default: "OPEN",
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Mission", MissionSchema);
