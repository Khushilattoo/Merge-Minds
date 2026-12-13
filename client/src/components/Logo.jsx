export default function Logo({ size = 28 }) {
  return (
    <span className="inline-flex items-center gap-2 font-extrabold tracking-tight text-ink">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#c3e2f4" />
        <path d="M9 22V10l7 8 7-8v12" fill="none" stroke="#1f4a66" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-lg">MergeMind</span>
    </span>
  );
}
