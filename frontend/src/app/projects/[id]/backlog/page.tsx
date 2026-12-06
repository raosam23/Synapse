"use client";

import { useMemo, useState } from "react";
import { useProjectContext } from "@/components/project/ProjectProvider";
import { ProjectTabs } from "@/components/project/ProjectTabs";
import { TaskDetailPanel } from "@/components/tasks/TaskDetailPanel";
import { EmptyState } from "@/components/ui/EmptyState";
import { TaskStatusLozenge } from "@/components/ui/StatusLozenge";
import { Button } from "@/components/ui/Button";
import { useTaskStore } from "@/store/taskStore";
import type { Task } from "@/types/task";

export default function BacklogPage() {
  const { project, tasks, members, sprints } = useProjectContext();
  const { updateTask } = useTaskStore();
  const [selected, setSelected] = useState<Task | null>(null);

  const backlog = useMemo(
    () => tasks.filter((task) => task.status === "backlog"),
    [tasks],
  );

  const onUpdate = async (taskId: string, data: Partial<Task>) => {
    const updated = await updateTask(taskId, data);
    setSelected(updated);
    return updated;
  };

  return (
    <div className="p-4">
      <h1 className="mb-1 text-xl font-semibold text-[#172B4D]">Backlog</h1>
      <p className="mb-3 text-sm text-[#5E6C84]">
        Issues not yet pulled into a sprint. Plan Sprint assigns a capacity-fit
        subset into To Do.
      </p>
      <ProjectTabs projectId={project.id} />

      {backlog.length === 0 ? (
        <EmptyState
          title="Backlog is empty"
          description="Analyzed tickets land here first. Create issues or run Analyze Requirements."
        />
      ) : (
        <div className="overflow-hidden rounded-[3px] border border-[#DFE1E6] bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#FAFBFC] text-xs font-bold uppercase tracking-wide text-[#5E6C84]">
              <tr>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Issue</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Status</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Points</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Assignee</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Risk</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {backlog.map((task) => {
                const assignee = members.find((m) => m.id === task.assignee_id);
                return (
                  <tr key={task.id} className="hover:bg-[#F4F5F7]">
                    <td className="border-b border-[#DFE1E6] px-3 py-2">
                      <button
                        type="button"
                        className="text-left font-medium text-[#0052CC] hover:underline"
                        onClick={() => setSelected(task)}
                      >
                        {task.title}
                      </button>
                    </td>
                    <td className="border-b border-[#DFE1E6] px-3 py-2">
                      <TaskStatusLozenge status={task.status} />
                    </td>
                    <td className="border-b border-[#DFE1E6] px-3 py-2 text-[#5E6C84]">
                      {task.story_points ?? "—"}
                    </td>
                    <td className="border-b border-[#DFE1E6] px-3 py-2 text-[#5E6C84]">
                      {assignee?.name || "Unassigned"}
                    </td>
                    <td className="border-b border-[#DFE1E6] px-3 py-2">
                      {task.risk_flag ? (
                        <span className="text-xs font-bold text-[#DE350B]">
                          At risk
                        </span>
                      ) : (
                        <span className="text-[#5E6C84]">—</span>
                      )}
                    </td>
                    <td className="border-b border-[#DFE1E6] px-3 py-2 text-right">
                      <Button size="sm" onClick={() => setSelected(task)}>
                        Open
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {selected ? (
        <TaskDetailPanel
          key={selected.id}
          task={selected}
          members={members}
          sprints={sprints}
          projectTasks={tasks}
          onClose={() => setSelected(null)}
          onUpdate={onUpdate}
        />
      ) : null}
    </div>
  );
}
