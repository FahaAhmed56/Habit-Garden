const express = require("express");
const mongoose = require("mongoose");
const Habit = require("../models/Habit");
const { isValidDate, addDays, todayUTC, habitStats } = require("../utils/streak");

const router = express.Router();

// The browser sends its own local date (?today=YYYY-MM-DD); fall back to UTC.
function getToday(req) {
  const t = req.query.today || req.body?.today;
  return isValidDate(t) ? t : todayUTC();
}

function withStats(habit, today) {
  const { _id, name, emoji, color, createdAt } = habit;
  return { id: _id, name, emoji, color, createdAt, ...habitStats(habit.checkins, today) };
}

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

async function findHabit(id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(400, "Invalid habit id");
  const habit = await Habit.findById(id);
  if (!habit) throw new HttpError(404, "Habit not found");
  return habit;
}

const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);

// GET /api/habits — every habit with its streak stats
router.get("/", wrap(async (req, res) => {
  const today = getToday(req);
  const habits = await Habit.find().sort({ createdAt: 1 });
  res.json(habits.map(h => withStats(h, today)));
}));

// GET /api/habits/summary — totals for the whole garden
router.get("/summary", wrap(async (req, res) => {
  const today = getToday(req);
  const stats = (await Habit.find()).map(h => habitStats(h.checkins, today));
  res.json({
    habits: stats.length,
    doneToday: stats.filter(s => s.doneToday).length,
    flowers: stats.filter(s => s.stage === 4).length,
    longestStreak: Math.max(0, ...stats.map(s => s.best)),
    totalCheckins: stats.reduce((a, s) => a + s.total, 0),
  });
}));

// POST /api/habits — plant a new habit
router.post("/", wrap(async (req, res) => {
  const { name, emoji, color } = req.body || {};
  const habit = await Habit.create({ name, emoji, color });
  res.status(201).json(withStats(habit, getToday(req)));
}));

// PATCH /api/habits/:id — rename / recolour
router.patch("/:id", wrap(async (req, res) => {
  const habit = await findHabit(req.params.id);
  for (const key of ["name", "emoji", "color"]) if (req.body?.[key] !== undefined) habit[key] = req.body[key];
  await habit.save();
  res.json(withStats(habit, getToday(req)));
}));

// POST /api/habits/:id/toggle — tick or un-tick a day (today by default)
router.post("/:id/toggle", wrap(async (req, res) => {
  const today = getToday(req);
  const date = req.body?.date ?? today;
  if (!isValidDate(date)) throw new HttpError(400, "date must be YYYY-MM-DD");
  if (date > today) throw new HttpError(400, "You can't water a plant in the future 🙂");
  if (date < addDays(today, -27)) throw new HttpError(400, "Only the last 28 days can be changed");

  const habit = await findHabit(req.params.id);
  // Atomic add/remove, so two quick clicks can't create duplicates
  const op = habit.checkins.includes(date) ? { $pull: { checkins: date } } : { $addToSet: { checkins: date } };
  const updated = await Habit.findByIdAndUpdate(habit._id, op, { new: true });
  res.json(withStats(updated, today));
}));

// DELETE /api/habits/:id
router.delete("/:id", wrap(async (req, res) => {
  const habit = await findHabit(req.params.id);
  await habit.deleteOne();
  res.status(204).end();
}));

module.exports = { router, HttpError };
