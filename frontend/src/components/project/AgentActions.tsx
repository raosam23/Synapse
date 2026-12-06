"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { projectApi } from "@/lib/project";
import { useProjectStore } from "@/store/projectStore";
import { useTaskStore } from "@/store/taskStore";
import type { Project } from "@/types/project";

export function AgentActions({ project }: { project: Project }) {
  const { loadProject } = useProjectStore();
  const { loadTasks } = useTaskStore();
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (
    key: string,
    action: () => Promise<{ message: string }>,
    refreshTasks = true,
  ) => {
    setBusy(key);
    setMessage(null);
    setError(null);
    try {
      const result = await action();
      await loadProject(project.id);
      if (refreshTasks) await loadTasks(project.id);
      setMessage(result.message);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Agent action failed");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-2 rounded-[3px] border border-[#DFE1E6] bg-white p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="primary"
          disabled={busy !== null || project.ai_opinion !== null}
          onClick={() =>
            void run("analyze", () => projectApi.runAnalysis(project.id))
          }
        >
          {busy === "analyze" ? "Analyzing…" : "Analyze Requirements"}
        </Button>
        <Button
          disabled={busy !== null}
          onClick={() =>
            void run("plan", () => projectApi.planSprint(project.id))
          }
        >
          {busy === "plan" ? "Planning…" : "Plan Sprint"}
        </Button>
        <Button
          disabled={busy !== null}
          onClick={() =>
            void run("risk", () => projectApi.analyzeRisk(project.id))
          }
        >
          {busy === "risk" ? "Analyzing…" : "Analyze Risk"}
        </Button>
      </div>
      <p className="text-xs text-[#5E6C84]">
        Analyze once per project. Plan Sprint needs analysis, roster, backlog,
        and sprints. Analyze Risk needs tasks (and uses comments as progress
        signal).
      </p>
      {message ? <Alert tone="success">{message}</Alert> : null}
      {error ? <Alert tone="danger">{error}</Alert> : null}
    </div>
  );
}
