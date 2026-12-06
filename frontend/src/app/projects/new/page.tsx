"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useProjectStore } from "@/store/projectStore";
import { Button } from "@/components/ui/Button";
import { Input, TextArea } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";

export default function NewProjectPage() {
  const router = useRouter();
  const { createProject, isLoading, error, clearError } = useProjectStore();
  const [form, setForm] = useState({
    name: "",
    requirements: "",
    duration_weeks: 4,
  });

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    clearError();
    try {
      const project = await createProject({
        name: form.name.trim(),
        requirements: form.requirements.trim(),
        duration_weeks: Number(form.duration_weeks),
      });
      router.push(`/projects/${project.id}`);
    } catch {
      // store error
    }
  };

  return (
    <div className="mx-auto max-w-2xl p-4">
      <h1 className="mb-1 text-xl font-semibold text-[#172B4D]">
        Create project
      </h1>
      <p className="mb-4 text-sm text-[#5E6C84]">
        Sprint length is fixed at 2 weeks for v1.
      </p>

      {error ? (
        <div className="mb-3">
          <Alert tone="danger">{error}</Alert>
        </div>
      ) : null}

      <form
        onSubmit={onSubmit}
        className="space-y-3 rounded-[3px] border border-[#DFE1E6] bg-white p-4"
      >
        <Input
          label="Name"
          value={form.name}
          onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
          required
        />
        <TextArea
          label="Requirements"
          value={form.requirements}
          onChange={(e) =>
            setForm((s) => ({ ...s, requirements: e.target.value }))
          }
          hint="Include team, duration, and project details."
          required
          className="min-h-40"
        />
        <Input
          label="Duration (weeks)"
          type="number"
          min={1}
          value={form.duration_weeks}
          onChange={(e) =>
            setForm((s) => ({
              ...s,
              duration_weeks: Number(e.target.value),
            }))
          }
          required
        />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="subtle" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isLoading}>
            {isLoading ? "Creating…" : "Create"}
          </Button>
        </div>
      </form>
    </div>
  );
}
