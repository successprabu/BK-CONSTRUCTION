export function PlaceholderBadge({ label, className = "" }: { label: string; className?: string }) {
  return (
    <span className={`badge-placeholder ${className}`} title="Replace with real company content">
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand" />
      {label}
    </span>
  );
}
