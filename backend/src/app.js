const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const missionsRoutes = require("./routes/missions.routes");
const applicationsRoutes = require("./routes/applications.routes");
const paymentsRoutes = require("./routes/payments.routes");

require("./config/passport");

const app = express();

// Secure HTTP headers
app.use(helmet());

// CORS (frontend)
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // max 100 requests / IP
});

app.use(limiter);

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
