"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { PageLoader } from "@/components/ui/Spinner";

export default function HomePage() {
  const router = useRouter();
  const { user, isChecked } = useAuthStore();

  useEffect(() => {
    if (!isChecked) return;
    router.replace(user ? "/projects" : "/login");
  }, [isChecked, user, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F5F7]">
      <PageLoader label="Opening Synapse…" />
    </div>
  );
}
