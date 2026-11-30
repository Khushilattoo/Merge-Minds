// A circle that shows the score from 0 to 100
export default function ScoreRing({ score, size = 112 }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const color = score >= 80 ? "#5db38c" : score >= 50 ? "#e0b73f" : "#e57f88";

  return (
    <div className="relative" style={{ width: size, height: size }} role="img" aria-label={`Quality score ${score} out of 100`}>
      <svg viewBox="0 0 100 100" width={size} height={size} className="-rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#e3ebe8" strokeWidth="8" />
        <circle
          cx="50" cy="50" r={radius} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={circumference * (1 - score / 100)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-extrabold text-ink">{score}</span>
        <span className="text-xs text-muted">out of 100</span>
      </div>
    </div>
  );
}
