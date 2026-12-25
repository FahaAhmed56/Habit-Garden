# Habit Garden 🌱: a MERN habit tracker where habits grow into plants

Every habit is a plant. Water it (tick it off) every day and it grows from 🌰 seed to sprout to little plant to bud to 🌸 flower. Skip a whole day and it **wilts**: it keeps its size but droops and turns brown until you water it again.

**Stack:** **M**ongoDB · **E**xpress · **R**eact (Vite) · **N**ode.js

![Habit Garden](outputs/01_garden.png)

## Features

* 🌱 **Create, rename and delete** habits, each with an emoji and a colour
* 💧 **Daily check-in**: one tap to water today, tap again to undo
* 📅 **28-day history grid**: click any day in the last 4 weeks to fix a missed tick
* 🔥 **Streaks**: current streak, best streak and 28-day completion rate, all calculated on the server
* 🥀 **Wilting**: miss a whole day and the plant droops. A streak that ended yesterday is still alive in the morning, before you've had a chance to tick today
* 📊 **Garden summary**: habits watered today, flowers in bloom, best streak, total check-ins
* 🌍 **Time-zone safe**: the browser sends its own local date, so "today" means *your* today, not the server's
* 📱 **Responsive**: works on phones
* 🧪 **15 tests** run against a real MongoDB, with GitHub Actions CI

## Run it locally

You need **Node.js 18+** and **MongoDB**: either installed locally, or a free MongoDB Atlas cluster.

```bash
# 1. install
npm run install:all

# 2. configure (optional; the default is mongodb://127.0.0.1:27017/habit-garden)
cp server/.env.example server/.env        # then edit MONGO_URL if you use Atlas

# 3. (optional) add example habits
npm run seed

# 4a. development: API on :5000 + React on :5173 with hot reload
npm run dev:server      # terminal 1
npm run dev:client      # terminal 2   → open http://localhost:5173

# 4b. production: build React once, then Express serves everything on :5000
npm run build && npm start               # → open http://localhost:5000
```

Run the tests (MongoDB must be running):
```bash
npm test
```

## How it works

```
React (Vite) ──fetch /api/...?today=YYYY-MM-DD──▶ Express ──Mongoose──▶ MongoDB
     ▲                                               │
     └──────────── JSON with streak stats ◀──────────┘
```

**One document per habit.** Check-ins are stored as an array of `"YYYY-MM-DD"` strings:
```js
{ name: "Read 10 pages", emoji: "📚", color: "#7b61ff",
  checkins: ["2026-12-16", "2026-12-17", ...], createdAt, updatedAt }
```
Streaks, plant size and the 28-day grid are **calculated** from that array on every request (`server/src/utils/streak.js`), rather than stored. Stored totals can drift out of sync with the real check-ins; calculated ones can't.

**Plant stages:** streak 1 day = sprout, 3 = little plant, 7 = bud, 14 = flower.

### REST API

| Method | Route | What it does |
|---|---|---|
| GET | `/api/health` | server + database status |
| GET | `/api/habits` | all habits with streak stats |
| GET | `/api/habits/summary` | garden totals |
| POST | `/api/habits` | create `{ name, emoji, color }` |
| PATCH | `/api/habits/:id` | rename / change emoji / colour |
| POST | `/api/habits/:id/toggle` | tick or un-tick a day `{ date? }` (default today) |
| DELETE | `/api/habits/:id` | delete a habit and its history |

Every route accepts `?today=YYYY-MM-DD` (the browser's date). Errors always come back as JSON, e.g. `{ "error": "Name must be 40 characters or fewer" }`:

| Case | Status |
|---|---|
| Empty or too-long name, bad colour | 400 |
| Invalid date, a future date, or a date older than 28 days | 400 |
| Broken JSON body | 400 |
| Malformed id | 400 |
| Unknown habit | 404 |
| Any other error | 500, with no stack trace sent to the browser |

## Testing

![tests](outputs/04_api_tests.png)

* **8 unit tests** for the streak maths: month and leap-year edges, the "yesterday still counts" rule, wilting, duplicate and future dates, plant stages, the 28-day grid.
* **7 API tests** with Jest + Supertest against a **real MongoDB** (a throwaway `habit-garden-test` database that is dropped afterwards): full create/list/rename/delete, growing and shrinking plants, the summary, every validation error, bad ids, and **10 simultaneous clicks** to make sure duplicate check-ins are impossible.
* **Browser end-to-end check** (Playwright, used to make the screenshots):
  * an empty name is refused
  * a new habit is planted
  * two past days are back-filled, then watering today grows it to "Little plant"
  * the wilted habit recovers
  * a future date is refused by the API
  * delete + reload keeps the right data
  * an offline API shows a friendly message
  * no console errors
* CI: `.github/workflows/tests.yml` starts a MongoDB service container and runs the tests on every push.

### Things I found and fixed while testing

1. **Wilted plants showed an empty pot.** A wilted habit has a streak of 0, so the plant dropped back to a seed, and the drooping look never appeared. The API now also returns `shownStage`, the size the plant had reached before it wilted, and there's a unit test for it.
2. **The mobile layout overflowed sideways.** The emoji picker didn't wrap, and the summary boxes wrapped as 3 + 1. Both are fixed, and I checked there's no horizontal scroll at 390 px width.
3. **Toggle is race-safe, not race-perfect.** The server uses MongoDB's atomic `$addToSet` / `$pull`, so fast double-clicks can **never** create duplicate check-ins. Out of 10 *simultaneous* toggles, though, the final state (ticked or not) depends on arrival order. The UI disables the button while a request is in flight, which avoids this in normal use.

![after watering](outputs/02_after_watering.png)
![mobile](outputs/03_mobile.png)

## Project structure

```
habit-garden/
├── server/
│   ├── src/
│   │   ├── app.js            Express app: routes, static React build, JSON error handler
│   │   ├── server.js         connects to MongoDB, starts listening
│   │   ├── seed.js           example habits
│   │   ├── models/Habit.js   Mongoose schema + validation
│   │   ├── routes/habits.js  REST endpoints
│   │   └── utils/streak.js   date + streak maths (pure functions)
│   └── tests/                streak.test.js, api.test.js
├── client/
│   ├── src/
│   │   ├── App.jsx           state, data loading, toasts
│   │   ├── api.js            fetch wrapper (sends local date)
│   │   └── components/       Plant.jsx (SVG), HabitCard.jsx, AddHabit.jsx
│   └── vite.config.js        dev proxy /api → :5000
└── package.json              root scripts
```

## Ideas for next steps

* User accounts (JWT + bcrypt) so each person has their own garden
* Weekly goals ("3× per week") as well as daily habits
* Deploy: Render or Railway for the API, MongoDB Atlas for the database

MIT License
