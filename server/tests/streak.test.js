const { habitStats, isValidDate, addDays, stageFor } = require("../src/utils/streak");

const T = "2026-03-10";
const ago = (...n) => n.map(k => addDays(T, -k));

test("date validation rejects impossible dates", () => {
  expect(isValidDate("2026-02-28")).toBe(true);
  expect(isValidDate("2026-02-30")).toBe(false);
  expect(isValidDate("2026-2-3")).toBe(false);
  expect(isValidDate(20260101)).toBe(false);
});

test("addDays crosses months and leap years", () => {
  expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
  expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
});

test("current streak counts back from today", () => {
  expect(habitStats(ago(0, 1, 2, 4), T).current).toBe(3);
});

test("a streak ending yesterday is still alive this morning", () => {
  const s = habitStats(ago(1, 2, 3), T);
  expect(s.current).toBe(3);
  expect(s.doneToday).toBe(false);
  expect(s.wilted).toBe(false);
});

test("missing a whole day breaks the streak and wilts the plant", () => {
  const s = habitStats(ago(2, 3, 4, 5), T);
  expect(s.current).toBe(0);
  expect(s.best).toBe(4);
  expect(s.wilted).toBe(true);
  expect(s.stage).toBe(0);        // the streak is gone...
  expect(s.shownStage).toBe(2);   // ...but the plant still shows its 4-day size, drooping
});

test("duplicates and future dates are ignored", () => {
  const s = habitStats([...ago(0, 0, 1), addDays(T, 3)], T);
  expect(s.total).toBe(2);
  expect(s.current).toBe(2);
});

test("plant stages follow the streak", () => {
  expect([0, 1, 3, 7, 14, 100].map(stageFor)).toEqual([0, 1, 2, 3, 4, 4]);
});

test("28-day grid ends today and counts the rate", () => {
  const s = habitStats(ago(0, 1, 2, 3, 4, 5, 6), T);
  expect(s.last28).toHaveLength(28);
  expect(s.last28[27]).toEqual({ date: T, done: true });
  expect(s.rate28).toBe(25);
});
