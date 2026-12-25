// API tests against a real MongoDB (a throwaway database, dropped afterwards).
// Set MONGO_URL_TEST, or it uses mongodb://127.0.0.1:27017/habit-garden-test
const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../src/app");
const { addDays } = require("../src/utils/streak");

const URL = process.env.MONGO_URL_TEST || "mongodb://127.0.0.1:27017/habit-garden-test";
const T = "2026-03-10";

beforeAll(async () => { await mongoose.connect(URL); });
beforeEach(async () => { await mongoose.connection.db.dropDatabase(); });
afterAll(async () => { await mongoose.connection.db.dropDatabase(); await mongoose.disconnect(); });

const plant = (body = { name: "Read", emoji: "📚" }) => request(app).post(`/api/habits?today=${T}`).send(body);
const water = (id, date) => request(app).post(`/api/habits/${id}/toggle`).send(date ? { date, today: T } : { today: T });

test("health check reports the database", async () => {
  const r = await request(app).get("/api/health");
  expect(r.body).toEqual({ ok: true, db: "connected" });
});

test("create → list → rename → delete", async () => {
  const c = await plant();
  expect(c.status).toBe(201);
  expect(c.body).toMatchObject({ name: "Read", emoji: "📚", current: 0, stage: 0 });

  const list = await request(app).get(`/api/habits?today=${T}`);
  expect(list.body).toHaveLength(1);

  const p = await request(app).patch(`/api/habits/${c.body.id}`).send({ name: "Read 10 pages" });
  expect(p.body.name).toBe("Read 10 pages");

  expect((await request(app).delete(`/api/habits/${c.body.id}`)).status).toBe(204);
  expect((await request(app).get("/api/habits")).body).toHaveLength(0);
});

test("watering 3 days in a row grows a small plant; un-ticking shrinks it", async () => {
  const { body: h } = await plant();
  await water(h.id, addDays(T, -2));
  await water(h.id, addDays(T, -1));
  let r = await water(h.id);
  expect(r.body).toMatchObject({ current: 3, stage: 2, doneToday: true, total: 3 });

  r = await water(h.id);                         // toggle today off again
  expect(r.body).toMatchObject({ current: 2, stage: 1, doneToday: false, total: 2 });
});

test("summary totals the whole garden", async () => {
  const a = (await plant({ name: "A" })).body;
  await plant({ name: "B" });
  await water(a.id);
  const s = await request(app).get(`/api/habits/summary?today=${T}`);
  expect(s.body).toEqual({ habits: 2, doneToday: 1, flowers: 0, longestStreak: 1, totalCheckins: 1 });
});

test("validation errors come back as clean 400s", async () => {
  expect((await plant({ name: "" })).status).toBe(400);
  expect((await plant({ name: "x".repeat(41) })).body.error).toMatch(/40 characters/);
  expect((await plant({ name: "ok", color: "red" })).body.error).toMatch(/Color/);

  const { body: h } = await plant();
  expect((await water(h.id, "2026-13-01")).status).toBe(400);
  expect((await water(h.id, addDays(T, 1))).body.error).toMatch(/future/);
  expect((await water(h.id, addDays(T, -40))).body.error).toMatch(/28 days/);

  const bad = await request(app).post("/api/habits").set("Content-Type", "application/json").send("{oops");
  expect(bad.status).toBe(400);
});

test("bad and unknown ids", async () => {
  expect((await request(app).delete("/api/habits/not-an-id")).status).toBe(400);
  expect((await request(app).delete(`/api/habits/${new mongoose.Types.ObjectId()}`)).status).toBe(404);
  expect((await request(app).get("/api/nope")).status).toBe(404);
});

test("ten rapid clicks on the same day never create duplicate check-ins", async () => {
  const { body: h } = await plant();
  await Promise.all(Array.from({ length: 10 }, () => water(h.id)));
  const [habit] = (await request(app).get(`/api/habits?today=${T}`)).body;
  expect(habit.total).toBeLessThanOrEqual(1);   // 10 toggles → ends on 0 or 1, never 2+
});
