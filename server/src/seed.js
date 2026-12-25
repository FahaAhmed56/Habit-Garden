// Fills the garden with example habits whose history is relative to today.
//   npm run seed            (uses MONGO_URL from .env)
require("dotenv").config();
const mongoose = require("mongoose");
const Habit = require("./models/Habit");
const { addDays } = require("./utils/streak");

function localToday() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

// days-ago lists (0 = today)
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const EXAMPLES = [
  { name: "Drink 8 glasses of water", emoji: "💧", color: "#4d96ff", ago: range(0, 20) },
  { name: "Read 10 pages", emoji: "📚", color: "#7b61ff", ago: [...range(1, 9), 12, 13, 15] },
  { name: "Push to GitHub", emoji: "💻", color: "#22b07d", ago: [...range(0, 3), 6, 7, 8, 10] },
  { name: "Stretch for 5 minutes", emoji: "🧘", color: "#ff9f43", ago: [0] },
  { name: "Practise Urdu calligraphy", emoji: "✒️", color: "#ff6b6b", ago: [4, 5, 6, 7, 9] },
];

async function seed(url = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/habit-garden", today = localToday()) {
  await mongoose.connect(url);
  await Habit.deleteMany({});
  for (const [i, e] of EXAMPLES.entries()) {
    await Habit.create({ name: e.name, emoji: e.emoji, color: e.color, checkins: e.ago.map(n => addDays(today, -n)),
                         createdAt: new Date(Date.now() - (EXAMPLES.length - i) * 1000) });
  }
  console.log(`🌱 Planted ${EXAMPLES.length} example habits (today = ${today})`);
  await mongoose.disconnect();
}

if (require.main === module) seed().catch(e => { console.error(e); process.exit(1); });
module.exports = { seed };
