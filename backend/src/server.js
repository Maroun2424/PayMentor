require("dotenv").config();
const app = require("./app");
const { connectDb } = require("./config/db");

const PORT = process.env.PORT || 3000;
const mongoUri = process.env.MONGO_URI;

async function start() {
  if (!mongoUri) {
    console.error("Missing MONGO_URI in environment variables");
    process.exit(1);
  }

  await connectDb(mongoUri);
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
