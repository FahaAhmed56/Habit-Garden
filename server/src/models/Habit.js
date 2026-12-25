const mongoose = require("mongoose");

const habitSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true, minlength: 1, maxlength: [40, "Name must be 40 characters or fewer"] },
    emoji: { type: String, default: "🌱", maxlength: 8 },
    color: { type: String, default: "#22b07d", match: [/^#[0-9a-fA-F]{6}$/, "Color must look like #22b07d"] },
    checkins: { type: [String], default: [] }, // "YYYY-MM-DD"
  },
  { timestamps: true }
);

module.exports = mongoose.model("Habit", habitSchema);
