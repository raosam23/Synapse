"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { suffix: "", label: "Overview" },
  { suffix: "/board", label: "Board" },
  { suffix: "/backlog", label: "Backlog" },
  { suffix: "/list", label: "List" },
  { suffix: "/sprints", label: "Sprints" },
  { suffix: "/team", label: "Team" },
] as const;

export function ProjectTabs({ projectId }: { projectId: string }) {
  const pathname = usePathname();
  const base = `/projects/${projectId}`;

  return (
    <div className="mb-4 flex flex-wrap gap-1 border-b border-[#DFE1E6]">
      {TABS.map((tab) => {
        const href = `${base}${tab.suffix}`;
        const active =
          tab.suffix === ""
            ? pathname === base
            : pathname.startsWith(href);
        return (
          <Link
            key={tab.label}
            href={href}
            className={`-mb-px border-b-2 px-3 py-2 text-sm ${
              active
                ? "border-[#0052CC] font-semibold text-[#0052CC]"
                : "border-transparent text-[#5E6C84] hover:text-[#172B4D]"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
