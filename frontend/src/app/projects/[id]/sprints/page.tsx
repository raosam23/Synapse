"use client";

import { useState } from "react";
import { useProjectContext } from "@/components/project/ProjectProvider";
import { ProjectTabs } from "@/components/project/ProjectTabs";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { EmptyState } from "@/components/ui/EmptyState";
import { sprintApi } from "@/lib/sprint";
import { formatDate } from "@/lib/format";

export default function SprintsPage() {
  const { project, sprints, tasks, refreshSprints } = useProjectContext();
  const [startDate, setStartDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const createSprints = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      await sprintApi.create({
        project_id: project.id,
        start_date: startDate,
      });
      await refreshSprints();
      setStartDate("");
      setMessage("Sprints created for this project.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create sprints");
    } finally {
      setBusy(false);
    }
  };

  const deleteSprint = async (id: string) => {
    setError(null);
    setMessage(null);
    try {
      await sprintApi.delete(id);
      await refreshSprints();
      setMessage("Sprint deleted.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete sprint");
    }
  };

  return (
    <div className="p-4">
      <h1 className="mb-1 text-xl font-semibold text-[#172B4D]">Sprints</h1>
      <p className="mb-3 text-sm text-[#5E6C84]">
        Creates consecutive 2-week windows from project duration. Start date is
        the first sprint start.
      </p>
      <ProjectTabs projectId={project.id} />

      <form
        onSubmit={createSprints}
        className="mb-4 flex flex-wrap items-end gap-3 rounded-[3px] border border-[#DFE1E6] bg-white p-3"
      >
        <div className="w-56">
          <Input
            label="First sprint start date"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
        </div>
        <Button type="submit" variant="primary" disabled={busy || !startDate}>
          {busy ? "Creating…" : "Create sprints"}
        </Button>
      </form>

      {message ? (
        <div className="mb-3">
          <Alert tone="success">{message}</Alert>
        </div>
      ) : null}
      {error ? (
        <div className="mb-3">
          <Alert tone="danger">{error}</Alert>
        </div>
      ) : null}

      {sprints.length === 0 ? (
        <EmptyState
          title="No sprints yet"
          description="Pick a start date to generate the full sprint calendar for this project."
        />
      ) : (
        <div className="overflow-hidden rounded-[3px] border border-[#DFE1E6] bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#FAFBFC] text-xs font-bold uppercase tracking-wide text-[#5E6C84]">
              <tr>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Sprint</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Start</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">End</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Issues</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {sprints.map((sprint) => {
                const count = tasks.filter(
                  (task) => task.sprint_id === sprint.id,
                ).length;
                return (
                  <tr key={sprint.id} className="hover:bg-[#F4F5F7]">
                    <td className="border-b border-[#DFE1E6] px-3 py-2 font-medium text-[#172B4D]">
                      Sprint {sprint.index}
                    </td>
                    <td className="border-b border-[#DFE1E6] px-3 py-2 text-[#5E6C84]">
                      {formatDate(sprint.start_date)}
                    </td>
                    <td className="border-b border-[#DFE1E6] px-3 py-2 text-[#5E6C84]">
                      {formatDate(sprint.end_date)}
                    </td>
                    <td className="border-b border-[#DFE1E6] px-3 py-2 text-[#5E6C84]">
                      {count}
                    </td>
                    <td className="border-b border-[#DFE1E6] px-3 py-2 text-right">
                      <Button
                        size="sm"
                        variant="subtle"
                        onClick={() => void deleteSprint(sprint.id)}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
