const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const missionsRoutes = require("./routes/missions.routes");
const applicationsRoutes = require("./routes/applications.routes");
const paymentsRoutes = require("./routes/payments.routes");

require("./config/passport");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use(userRoutes);
app.use("/missions", missionsRoutes);
app.use(applicationsRoutes);
app.use(paymentsRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

module.exports = app;
