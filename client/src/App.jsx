import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";
import AddHabit from "./components/AddHabit.jsx";
import HabitCard from "./components/HabitCard.jsx";

export default function App() {
  const [habits, setHabits] = useState([]);
  const [summary, setSummary] = useState(null);
  const [status, setStatus] = useState("loading");   // loading | ready | error
  const [busy, setBusy] = useState(null);             // id of the habit being saved
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    try {
      const [h, s] = await Promise.all([api.list(), api.summary()]);
      setHabits(h); setSummary(s); setStatus("ready");
    } catch { setStatus("error"); }
  }, []);
  useEffect(() => { load(); }, [load]);

  function flash(msg) { setToast(msg); setTimeout(() => setToast(""), 2200); }

  async function add(habit) {
    const created = await api.create(habit);
    setHabits(h => [...h, created]);
    setSummary(await api.summary());
    flash(`${created.emoji} “${created.name}” planted!`);
  }

  async function toggle(habit, date) {
    setBusy(habit.id);
    try {
      const updated = await api.toggle(habit.id, date);
      setHabits(hs => hs.map(h => (h.id === updated.id ? updated : h)));
      setSummary(await api.summary());
      if (updated.stage > habit.stage) flash(`${updated.emoji} Your plant grew! 🌿`);
    } catch (e) { flash(`⚠️ ${e.message}`); }
    finally { setBusy(null); }
  }

  async function remove(habit) {
    if (!window.confirm(`Pull up “${habit.name}”? Its history will be deleted.`)) return;
    await api.remove(habit.id);
    setHabits(hs => hs.filter(h => h.id !== habit.id));
    setSummary(await api.summary());
  }

  return (
    <main>
      <header>
        <div>
          <h1>Habit Garden 🌱</h1>
          <p>Every habit is a plant. Water it daily and it grows; skip a day and it wilts.</p>
        </div>
        {summary && (
          <div className="summary">
            <div><b>{summary.doneToday}/{summary.habits}</b><span>watered today</span></div>
            <div><b>{summary.flowers}</b><span>in bloom 🌸</span></div>
            <div><b>{summary.longestStreak}</b><span>best streak</span></div>
            <div><b>{summary.totalCheckins}</b><span>check-ins</span></div>
          </div>
        )}
      </header>

      <AddHabit onAdd={add} />

      {status === "loading" && <p className="empty">Loading your garden…</p>}
      {status === "error" && <p className="empty">🚧 Can't reach the server. Is the API running on port 5000 with MongoDB up?</p>}
      {status === "ready" && habits.length === 0 && <p className="empty">Your garden is empty. Plant your first habit above! 🌱</p>}

      <section className="garden">
        {habits.map(h => (
          <HabitCard key={h.id} habit={h} busy={busy === h.id} onToggle={toggle} onDelete={remove} />
        ))}
      </section>

      {toast && <div className="toast">{toast}</div>}
      <footer>MongoDB · Express · React · Node</footer>
    </main>
  );
}
