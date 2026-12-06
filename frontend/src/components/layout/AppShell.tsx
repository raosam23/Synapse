"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import { CreateMenu } from "@/components/create/CreateMenu";
import { initials } from "@/lib/format";

function NavItem({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={`block rounded-[3px] px-3 py-1.5 text-sm ${
        active
          ? "bg-[#0052CC] font-semibold text-white"
          : "text-white/90 hover:bg-white/10"
      }`}
    >
      {label}
    </Link>
  );
}

export function AppShell({
  children,
  projectId,
  projectName,
}: {
  children: React.ReactNode;
  projectId?: string;
  projectName?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [createOpen, setCreateOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/login");
    } catch {
      router.push("/login");
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F4F5F7]">
      <aside className="flex w-56 shrink-0 flex-col bg-[#0747A6] text-white">
        <div className="border-b border-white/15 px-3 py-3">
          <Link href="/projects" className="text-base font-bold tracking-tight">
            Synapse
          </Link>
          <p className="mt-0.5 text-[11px] text-white/70">Project management</p>
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 p-2">
          <NavItem
            href="/projects"
            label="Projects"
            active={pathname === "/projects"}
          />
          {projectId ? (
            <>
              <div className="px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wide text-white/60">
                Project
              </div>
              <NavItem
                href={`/projects/${projectId}`}
                label="Overview"
                active={pathname === `/projects/${projectId}`}
              />
              <NavItem
                href={`/projects/${projectId}/board`}
                label="Board"
                active={pathname.endsWith("/board")}
              />
              <NavItem
                href={`/projects/${projectId}/backlog`}
                label="Backlog"
                active={pathname.endsWith("/backlog")}
              />
              <NavItem
                href={`/projects/${projectId}/list`}
                label="List"
                active={pathname.endsWith("/list")}
              />
              <NavItem
                href={`/projects/${projectId}/sprints`}
                label="Sprints"
                active={pathname.endsWith("/sprints")}
              />
              <NavItem
                href={`/projects/${projectId}/team`}
                label="Team"
                active={pathname.endsWith("/team")}
              />
            </>
          ) : null}
        </nav>
        <div className="border-t border-white/15 p-3 text-xs text-white/80">
          <div className="truncate font-medium">
            {user?.name || user?.email || "Signed out"}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 text-white/70 hover:text-white"
          >
            Log out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b border-[#DFE1E6] bg-[#0747A6] px-4 text-white">
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">
              {projectName || "Your work"}
            </div>
            <div className="text-[11px] text-white/70">
              {projectId ? "Project space" : "All projects"}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              Create
            </Button>
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0052CC] text-xs font-bold"
              title={user?.email || ""}
            >
              {initials(user?.name || user?.email || "?")}
            </div>
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-auto">{children}</main>
      </div>

      <CreateMenu
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        projectId={projectId}
      />
    </div>
  );
}
