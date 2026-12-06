export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center gap-2 text-sm text-[#5E6C84]">
      <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#DFE1E6] border-t-[#0052CC]" />
      <span>{label}</span>
    </div>
  );
}

export function PageLoader({ label }: { label?: string }) {
  return (
    <div className="flex h-48 items-center justify-center">
      <Spinner label={label} />
    </div>
  );
}
