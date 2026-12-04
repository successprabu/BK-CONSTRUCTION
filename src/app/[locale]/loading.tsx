export default function Loading() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center" role="status" aria-live="polite">
      <span className="relative block h-12 w-12">
        <span className="absolute inset-0 animate-spin rounded-full border border-brand/20 border-t-gold motion-reduce:animate-none" />
      </span>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
