// A little SVG plant that grows with the streak: 0 seed → 1 sprout → 2 plant → 3 bud → 4 flower.
// A wilted plant droops and turns brown until you water it again.
export default function Plant({ stage, color, wilted }) {
  const leaf = wilted ? "#b9a27a" : "#43b581";
  const stem = wilted ? "#a58c63" : "#2f9e6b";
  const sway = wilted ? "rotate(18 60 104)" : undefined;
  return (
    <svg viewBox="0 0 120 120" className={`plant ${wilted ? "" : "sway"}`} aria-label={`plant stage ${stage}`}>
      <ellipse cx="60" cy="106" rx="34" ry="7" fill="#e9dccb" />
      <path d="M36 92 h48 l-6 20 h-36 z" fill="#d9825b" />
      <rect x="33" y="86" width="54" height="9" rx="3" fill="#c96f48" />
      {stage === 0 && <ellipse cx="60" cy="85" rx="5" ry="3.5" fill="#8a6a4a" />}
      <g transform={sway}>
        {stage >= 1 && <path d={`M60 86 Q60 ${86 - 12 * stage} 60 ${86 - 14 * stage}`} stroke={stem} strokeWidth="3.5" fill="none" strokeLinecap="round" />}
        {stage >= 1 && <path d="M60 78 q-12 -2 -15 -11 q11 0 15 11z" fill={leaf} />}
        {stage >= 1 && <path d="M60 78 q12 -2 15 -11 q-11 0 -15 11z" fill={leaf} />}
        {stage >= 2 && <path d="M60 64 q-14 -3 -18 -14 q13 0 18 14z" fill={leaf} />}
        {stage >= 2 && <path d="M60 60 q14 -3 18 -14 q-13 0 -18 14z" fill={leaf} />}
        {stage === 3 && <ellipse cx="60" cy="40" rx="6" ry="9" fill={wilted ? "#c9b48e" : color} opacity="0.85" />}
        {stage >= 4 && (
          <g transform="translate(60 30)">
            {[0, 60, 120, 180, 240, 300].map(a => (
              <ellipse key={a} cx="0" cy="-10" rx="7" ry="11" fill={wilted ? "#c9b48e" : color} transform={`rotate(${a})`} opacity="0.9" />
            ))}
            <circle r="6.5" fill={wilted ? "#a58c63" : "#ffd166"} />
          </g>
        )}
      </g>
    </svg>
  );
}
