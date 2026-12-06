"use client";

import { usePathname } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isProjectDetail = /^\/projects\/[^/]+/.test(pathname) && pathname !== "/projects/new";

  // Project detail routes provide their own AppShell via ProjectProvider.
  if (isProjectDetail) {
    return <>{children}</>;
  }

  return <AppShell>{children}</AppShell>;
}
