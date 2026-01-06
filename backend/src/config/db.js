const mongoose = require("mongoose");

async function connectDb(mongoUri) {
  await mongoose.connect(mongoUri);
  console.log("MongoDB connected");
}

module.exports = { connectDb };
