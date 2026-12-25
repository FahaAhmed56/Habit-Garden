require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");

const PORT = process.env.PORT || 5000;
const MONGO_URL = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/habit-garden";

mongoose
  .connect(MONGO_URL)
  .then(() => {
    console.log(`🍃 MongoDB connected: ${MONGO_URL.replace(/\/\/.*@/, "//***@")}`);
    app.listen(PORT, () => console.log(`🌱 Habit Garden API on http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error("❌ Could not connect to MongoDB:", err.message);
    process.exit(1);
  });
