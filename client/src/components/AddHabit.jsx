import { useState } from "react";

const EMOJIS = ["🌱", "💧", "📚", "💻", "🧘", "🏃", "🍎", "✒️", "🎸", "😴"];
const COLORS = ["#ff6b6b", "#ff9f43", "#ffc93c", "#22b07d", "#4d96ff", "#7b61ff", "#e86fd1"];

export default function AddHabit({ onAdd }) {
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState(EMOJIS[0]);
  const [color, setColor] = useState(COLORS[3]);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (!name.trim()) return setError("Give your habit a name");
    try { await onAdd({ name: name.trim(), emoji, color }); setName(""); setError(""); }
    catch (err) { setError(err.message); }
  }

  return (
    <form className="add" onSubmit={submit}>
      <input value={name} maxLength={40} placeholder="Plant a new habit… e.g. Walk 20 minutes"
             onChange={e => setName(e.target.value)} />
      <div className="pick">
        {EMOJIS.map(x => <button type="button" key={x} className={x === emoji ? "on" : ""} onClick={() => setEmoji(x)}>{x}</button>)}
      </div>
      <div className="pick">
        {COLORS.map(c => <button type="button" key={c} className={`dot ${c === color ? "on" : ""}`} style={{ background: c }}
                                 aria-label={`colour ${c}`} onClick={() => setColor(c)} />)}
      </div>
      <button className="plant-btn" type="submit">🌱 Plant it</button>
      {error && <p className="err">{error}</p>}
    </form>
  );
}
