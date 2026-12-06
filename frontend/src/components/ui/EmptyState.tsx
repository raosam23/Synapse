import type { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-[3px] border border-dashed border-[#DFE1E6] bg-white px-4 py-8">
      <h3 className="text-sm font-semibold text-[#172B4D]">{title}</h3>
      {description ? (
        <p className="max-w-xl text-sm text-[#5E6C84]">{description}</p>
      ) : null}
      {action}
    </div>
  );
}
