export default function ProgressRing({ done, total }) {
  const r = 34, c = 2 * Math.PI * r;
  const pct = total ? done / total : 0;
  return (
    <div className="ring" role="img" aria-label={`${done} of ${total} tasks completed`}>
      <svg viewBox="0 0 84 84" width="84" height="84">
        <circle cx="42" cy="42" r={r} className="ring-bg" />
        <circle cx="42" cy="42" r={r} className="ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 42 42)" />
      </svg>
      <div className="ring-text"><b>{Math.round(pct * 100)}%</b></div>
    </div>
  );
}
