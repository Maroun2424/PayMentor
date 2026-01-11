const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose").default;

const UserSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    default: "",
    trim: true,
  },
  role: {
    type: String,
    enum: ["COMPANY", "FREELANCE"],
    required: true,
  },
  headline: {
    type: String,
    default: "",
    trim: true,
  },
  linkedinUrl: {
    type: String,
    default: "",
    trim: true,
  },
  websiteUrl: {
    type: String,
    default: "",
    trim: true,
  },
  portfolioUrl: {
    type: String,
    default: "",
    trim: true,
  },
  cvUrl: {
    type: String,
    default: "",
    trim: true,
  },
  availability: {
    type: String,
    default: "",
    trim: true,
  },
  skills: {
    type: [String],
    default: [],
  },
  bio: {
    type: String,
    default: "",
  },
  dailyRate: {
    type: Number,
    default: null,
  },
  location: {
    type: String,
    default: "",
    trim: true,
  },
  companyName: {
    type: String,
    default: "",
    trim: true,
  },
  companyDescription: {
    type: String,
    default: "",
  },
  balance: {
    type: Number,
    default: 0,
  },
});

UserSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User", UserSchema);
