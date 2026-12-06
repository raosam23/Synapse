"use client";

import { useMemo, useState } from "react";
import { useProjectContext } from "@/components/project/ProjectProvider";
import { ProjectTabs } from "@/components/project/ProjectTabs";
import { TaskDetailPanel } from "@/components/tasks/TaskDetailPanel";
import { EmptyState } from "@/components/ui/EmptyState";
import { Select } from "@/components/ui/Input";
import { TaskStatusLozenge } from "@/components/ui/StatusLozenge";
import { useTaskStore } from "@/store/taskStore";
import type { Task, TaskStatus } from "@/types/task";

export default function ListPage() {
  const { project, tasks, members, sprints } = useProjectContext();
  const { updateTask } = useTaskStore();
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [selected, setSelected] = useState<Task | null>(null);

  const filtered = useMemo(() => {
    if (statusFilter === "all") return tasks;
    return tasks.filter((task) => task.status === statusFilter);
  }, [tasks, statusFilter]);

  const onUpdate = async (taskId: string, data: Partial<Task>) => {
    const updated = await updateTask(taskId, data);
    setSelected(updated);
    return updated;
  };

  return (
    <div className="p-4">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#172B4D]">List</h1>
          <p className="text-sm text-[#5E6C84]">
            Filterable issue list for this project.
          </p>
        </div>
        <div className="w-48">
          <Select
            label="Status"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as TaskStatus | "all")
            }
            options={[
              { value: "all", label: "All statuses" },
              { value: "backlog", label: "Backlog" },
              { value: "todo", label: "To Do" },
              { value: "doing", label: "Doing" },
              { value: "done", label: "Done" },
            ]}
          />
        </div>
      </div>
      <ProjectTabs projectId={project.id} />

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching issues"
          description="Try another status filter or create work from Create."
        />
      ) : (
        <div className="overflow-hidden rounded-[3px] border border-[#DFE1E6] bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#FAFBFC] text-xs font-bold uppercase tracking-wide text-[#5E6C84]">
              <tr>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Issue</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Status</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Sprint</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Assignee</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Points</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Risk</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((task) => {
                const assignee = members.find((m) => m.id === task.assignee_id);
                const sprint = sprints.find((s) => s.id === task.sprint_id);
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
                      {sprint ? `Sprint ${sprint.index}` : "—"}
                    </td>
                    <td className="border-b border-[#DFE1E6] px-3 py-2 text-[#5E6C84]">
                      {assignee?.name || "Unassigned"}
                    </td>
                    <td className="border-b border-[#DFE1E6] px-3 py-2 text-[#5E6C84]">
                      {task.story_points ?? "—"}
                    </td>
                    <td className="border-b border-[#DFE1E6] px-3 py-2 text-[#5E6C84]">
                      {task.risk_flag ? (
                        <span className="font-bold text-[#DE350B]">Yes</span>
                      ) : (
                        "—"
                      )}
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
