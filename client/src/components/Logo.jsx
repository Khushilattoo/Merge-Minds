export default function Logo({ size = 32 }) {
  return (
    <span className="brand">
      <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect width="36" height="36" rx="10" fill="#396bcc" />
        <path
          d="M8 25V11l10 11 10-11v14"
          stroke="#ffffff"
          strokeWidth="3.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <circle cx="18" cy="11" r="2.35" fill="#ffffff" />
      </svg>
      MergeMind
    </span>
  );
}
