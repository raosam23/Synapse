"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { PageLoader } from "@/components/ui/Spinner";

const PUBLIC_PATHS = ["/login", "/register"];

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isChecked, checkAuth } = useAuthStore();

  useEffect(() => {
    if (!isChecked) {
      void checkAuth();
    }
  }, [isChecked, checkAuth]);

  useEffect(() => {
    if (!isChecked) return;
    const isPublic = PUBLIC_PATHS.some((path) => pathname.startsWith(path));
    if (!user && !isPublic) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
    if (user && isPublic) {
      router.replace("/projects");
    }
  }, [isChecked, user, pathname, router]);

  if (!isChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F5F7]">
        <PageLoader label="Checking session…" />
      </div>
    );
  }

  const isPublic = PUBLIC_PATHS.some((path) => pathname.startsWith(path));
  if (!user && !isPublic) return null;
  if (user && isPublic) return null;

  return <>{children}</>;
}
