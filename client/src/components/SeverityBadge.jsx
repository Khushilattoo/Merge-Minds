const styles = {
  critical: "bg-rose-soft text-rose-ink border-rose-edge",
  high: "bg-peach-soft text-peach-ink border-peach-edge",
  medium: "bg-butter-soft text-butter-ink border-butter-edge",
  low: "bg-sky-soft text-sky-ink border-sky-edge",
};

export default function SeverityBadge({ severity }) {
  return (
    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold capitalize ${styles[severity] || styles.low}`}>
      {severity}
    </span>
  );
}
