"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading, error, clearError } = useAuthStore();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    clearError();
    try {
      await register({
        email: form.email,
        password: form.password,
        name: form.name.trim() || undefined,
      });
      router.replace("/projects");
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
          <h1 className="mt-1 text-xl font-semibold text-[#172B4D]">
            Sign up
          </h1>
          <p className="mt-1 text-sm text-[#5E6C84]">
            Create an account to own projects and comment on work.
          </p>
        </div>

        {error ? (
          <div className="mb-3">
            <Alert tone="danger">{error}</Alert>
          </div>
        ) : null}

        <form className="space-y-3" onSubmit={onSubmit}>
          <Input
            label="Name"
            name="name"
            value={form.name}
            onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
            hint="Optional"
          />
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
            autoComplete="new-password"
            value={form.password}
            onChange={(e) =>
              setForm((s) => ({ ...s, password: e.target.value }))
            }
            required
            minLength={8}
            hint="At least 8 characters"
          />
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={isLoading}
          >
            {isLoading ? "Creating account…" : "Sign up"}
          </Button>
        </form>

        <p className="mt-4 text-sm text-[#5E6C84]">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-[#0052CC]">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
