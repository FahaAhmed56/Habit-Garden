import Plant from "./Plant.jsx";

const STAGE_NAMES = ["Seed", "Sprout", "Little plant", "Budding", "In bloom"];
const NEXT = [1, 3, 7, 14];

export default function HabitCard({ habit, onToggle, onDelete, busy }) {
  const { name, emoji, color, current, best, total, doneToday, stage, shownStage, wilted, rate28, last28 } = habit;
  const toNext = stage < 4 ? NEXT[stage] - current : 0;
  return (
    <article className={`habit ${wilted ? "wilted" : ""}`} style={{ "--c": color }}>
      <button className="del" title="Delete habit" onClick={() => onDelete(habit)}>×</button>
      <Plant stage={shownStage} color={color} wilted={wilted} />
      <h3><span>{emoji}</span> {name}</h3>
      <p className="stage">
        {wilted ? "🥀 Thirsty! Water it today" : STAGE_NAMES[stage]}
        {!wilted && stage < 4 && <span> · {toNext} more day{toNext === 1 ? "" : "s"} to grow</span>}
      </p>
      <div className="nums">
        <div><b>{current}</b><span>streak 🔥</span></div>
        <div><b>{best}</b><span>best</span></div>
        <div><b>{rate28}%</b><span>28 days</span></div>
      </div>
      <div className="grid" aria-label="last 28 days">
        {last28.map(d => (
          <button key={d.date} className={`day ${d.done ? "done" : ""}`} title={`${d.date}${d.done ? " ✓" : ""}`}
                  disabled={busy} onClick={() => onToggle(habit, d.date)} />
        ))}
      </div>
      <button className={`water ${doneToday ? "done" : ""}`} disabled={busy} onClick={() => onToggle(habit)}
              title={doneToday ? "Tap to undo" : "Mark today as done"}>
        {doneToday ? "✅ Done today" : "💧 Water today"}
      </button>
      <small>{total} check-in{total === 1 ? "" : "s"} in total</small>
    </article>
  );
}
