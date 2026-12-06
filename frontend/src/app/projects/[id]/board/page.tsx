"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useProjectContext } from "@/components/project/ProjectProvider";
import { ProjectTabs } from "@/components/project/ProjectTabs";
import { KanbanBoard } from "@/components/board/KanbanBoard";
import { TaskDetailPanel } from "@/components/tasks/TaskDetailPanel";
import { AgentActions } from "@/components/project/AgentActions";
import { EmptyState } from "@/components/ui/EmptyState";
import { Alert } from "@/components/ui/Alert";
import { PageLoader } from "@/components/ui/Spinner";
import { useTaskStore } from "@/store/taskStore";
import type { Task, TaskStatus } from "@/types/task";

function BoardContent() {
  const searchParams = useSearchParams();
  const { project, tasks, members, sprints } = useProjectContext();
  const { updateTask } = useTaskStore();
  const [selected, setSelected] = useState<Task | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const taskId = searchParams.get("task");
    if (!taskId) return;
    const found = tasks.find((task) => task.id === taskId);
    if (found) setSelected(found);
  }, [searchParams, tasks]);

  const onMoveTask = async (taskId: string, status: TaskStatus) => {
    setError(null);
    try {
      await updateTask(taskId, { status });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to move issue");
    }
  };

  const onUpdate = async (taskId: string, data: Partial<Task>) => {
    const updated = await updateTask(taskId, data);
    setSelected(updated);
    return updated;
  };

  return (
    <div className="p-4">
      <h1 className="mb-1 text-xl font-semibold text-[#172B4D]">Board</h1>
      <p className="mb-3 text-sm text-[#5E6C84]">
        Drag issues between columns. Sprint board work is typically To Do /
        Doing / Done; Backlog is also available here for quick triage.
      </p>
      <ProjectTabs projectId={project.id} />
      <div className="mb-3">
        <AgentActions project={project} />
      </div>
      {error ? (
        <div className="mb-3">
          <Alert tone="danger">{error}</Alert>
        </div>
      ) : null}

      {tasks.length === 0 ? (
        <EmptyState
          title="No issues on the board"
          description="Run Analyze Requirements or create an issue to populate the board."
        />
      ) : (
        <KanbanBoard
          tasks={tasks}
          members={members}
          onOpenTask={setSelected}
          onMoveTask={onMoveTask}
        />
      )}

      {selected ? (
        <TaskDetailPanel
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

export default function BoardPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading board…" />}>
      <BoardContent />
    </Suspense>
  );
}
