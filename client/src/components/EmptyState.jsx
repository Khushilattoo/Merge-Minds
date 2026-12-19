export default function EmptyState({ icon: Icon, title, text, children }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center">
      {Icon && (
        <div className="mb-3 rounded-full bg-sky-soft p-3 text-sky-ink">
          <Icon size={26} />
        </div>
      )}
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      {text && <p className="mt-1 max-w-md text-sm text-muted">{text}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
