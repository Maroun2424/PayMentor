const mongoose = require("mongoose");

async function connectDb(mongoUri) {
  if (typeof mongoUri !== "string" || mongoUri.trim() === "") {
    throw new Error("MongoDB URI must be a non-empty string");
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("MongoDB connected");
  } catch (error) {
    throw new Error(`MongoDB connection failed: ${error.message}`);
  }
}

module.exports = { connectDb };
