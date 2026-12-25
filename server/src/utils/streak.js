// Pure date + streak helpers. Dates are plain "YYYY-MM-DD" strings in the user's own
// calendar (the browser sends its local date), so there are no time-zone surprises.

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(s) {
  if (typeof s !== "string" || !DATE_RE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

function addDays(s, n) {
  const d = new Date(`${s}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

function todayUTC() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Stats for one habit.
 *  current: consecutive days ending today — or ending yesterday, so a streak isn't
 *           "lost" in the morning before you've had the chance to tick today off.
 *  best:    longest run ever.
 *  stage:   plant size 0–4 from the current streak.
 *  wilted:  had check-ins, but missed at least one whole day since the last one.
 */
function habitStats(checkins, today) {
  const days = [...new Set(checkins)].filter(d => d <= today).sort();
  const set = new Set(days);

  let current = 0;
  let cursor = set.has(today) ? today : addDays(today, -1);
  while (set.has(cursor)) { current++; cursor = addDays(cursor, -1); }

  let best = 0, run = 0, prev = null;
  for (const d of days) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }

  const last28 = [];
  for (let i = 27; i >= 0; i--) { const d = addDays(today, -i); last28.push({ date: d, done: set.has(d) }); }
  const last = days[days.length - 1] || null;
  const wilted = Boolean(last) && last < addDays(today, -1);

  // length of the run that ended at the last check-in (what the plant had grown to)
  let lastRun = 0;
  for (let d = last; d && set.has(d); d = addDays(d, -1)) lastRun++;

  return {
    current, best, total: days.length,
    doneToday: set.has(today),
    stage: stageFor(current),
    // a wilted plant keeps the size it had reached, drooping, until you water it again
    shownStage: wilted ? stageFor(lastRun) : stageFor(current),
    wilted,
    rate28: Math.round((100 * last28.filter(x => x.done).length) / 28),
    last28,
  };
}

function stageFor(streak) {
  if (streak >= 14) return 4;   // 🌸 flower
  if (streak >= 7) return 3;    // bud
  if (streak >= 3) return 2;    // small plant
  if (streak >= 1) return 1;    // sprout
  return 0;                     // seed
}

module.exports = { isValidDate, addDays, todayUTC, habitStats, stageFor };
