require("dotenv").config();
const http = require("http");
const { Server } = require("socket.io");
const app = require("./app");
const { connectDb } = require("./config/db");

const PORT = process.env.PORT || 3000;
const mongoUri = process.env.MONGO_URI;
const jwtSecret = process.env.JWT_SECRET;

async function start() {
  if (!jwtSecret) {
    console.error("Missing JWT_SECRET in environment variables");
    process.exit(1);
  }

  if (!mongoUri) {
    console.error("Missing MONGO_URI in environment variables");
    process.exit(1);
  }

  await connectDb(mongoUri);

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
      methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    },
  });

  io.on("connection", (socket) => {
    socket.on("company:join", (companyId) => {
      if (companyId) {
        socket.join(`company:${companyId}`);
      }
    });
  });

  app.set("io", io);

  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
