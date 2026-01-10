const express = require("express");
const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");

require("./config/passport");

const app = express();

app.use(express.json());
app.use("/auth", authRoutes);
app.use(userRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

module.exports = app;
