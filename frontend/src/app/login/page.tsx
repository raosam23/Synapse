"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { PageLoader } from "@/components/ui/Spinner";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/projects";
  const { login, isLoading, error, clearError } = useAuthStore();
  const [form, setForm] = useState({ email: "", password: "" });

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    clearError();
    try {
      await login(form);
      router.replace(next);
    } catch {
      // error in store
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F5F7] px-4">
      <div className="w-full max-w-md rounded-[3px] border border-[#DFE1E6] bg-white p-6">
        <div className="mb-6">
          <div className="text-xs font-bold uppercase tracking-wide text-[#5E6C84]">
            Synapse
          </div>
          <h1 className="mt-1 text-xl font-semibold text-[#172B4D]">Log in</h1>
          <p className="mt-1 text-sm text-[#5E6C84]">
            Use your Synapse account to continue.
          </p>
        </div>

        {error ? (
          <div className="mb-3">
            <Alert tone="danger">{error}</Alert>
          </div>
        ) : null}

        <form className="space-y-3" onSubmit={onSubmit}>
          <Input
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
            required
          />
          <Input
            label="Password"
            type="password"
            name="password"
            autoComplete="current-password"
            value={form.password}
            onChange={(e) =>
              setForm((s) => ({ ...s, password: e.target.value }))
            }
            required
            minLength={8}
          />
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={isLoading}
          >
            {isLoading ? "Logging in…" : "Log in"}
          </Button>
        </form>

        <p className="mt-4 text-sm text-[#5E6C84]">
          No account?{" "}
          <Link href="/register" className="font-medium text-[#0052CC]">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <PageLoader />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
