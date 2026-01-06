const express = require("express");
const passport = require("passport");
const authRoutes = require("./routes/auth.routes");

require("./config/passport");

const app = express();

app.use("/auth", authRoutes);
app.use(passport.initialize());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

module.exports = app;
