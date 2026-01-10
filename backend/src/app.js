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

app.use(helmet());

const allowedOrigins = ["http://localhost:5173", "http://127.0.0.1:5173"];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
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
