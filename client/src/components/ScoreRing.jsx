// A circle that shows the score from 0 to 100
export default function ScoreRing({ score, size = 90 }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const color = "#5887df";

  return (
    <div
      className="relative"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Quality score ${score} out of 100`}
    >
      <svg viewBox="0 0 100 100" width={size} height={size} className="-rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#e9eff8" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-semibold text-ink">{score}</span>
        <span className="text-xs text-muted">out of 100</span>
      </div>
    </div>
  );
}
