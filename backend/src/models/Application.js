const mongoose = require("mongoose");

const ApplicationSchema = new mongoose.Schema(
  {
    mission: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Mission",
      required: true,
    },
    freelance: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["PENDING", "ACCEPTED", "REJECTED"],
      default: "PENDING",
    },
  },
  { timestamps: true }
);

ApplicationSchema.index({ mission: 1, freelance: 1 }, { unique: true });

module.exports = mongoose.model("Application", ApplicationSchema);
