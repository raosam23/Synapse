"use client";

import { Suspense, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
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
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { project, tasks, members, sprints } = useProjectContext();
  const { updateTask } = useTaskStore();
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const urlTaskId = searchParams.get("task");
  const selectedId = pickedId ?? urlTaskId;
  const selected = selectedId
    ? (tasks.find((task) => task.id === selectedId) ?? null)
    : null;

  const openTask = (task: Task) => setPickedId(task.id);

  const closeTask = () => {
    setPickedId(null);
    if (urlTaskId) {
      router.replace(pathname);
    }
  };

  const onMoveTask = async (taskId: string, status: TaskStatus) => {
    setError(null);
    try {
      await updateTask(taskId, { status });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to move issue");
    }
  };

  const onUpdate = async (taskId: string, data: Partial<Task>) => {
    return updateTask(taskId, data);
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
          onOpenTask={openTask}
          onMoveTask={onMoveTask}
        />
      )}

      {selected ? (
        <TaskDetailPanel
          key={selected.id}
          task={selected}
          members={members}
          sprints={sprints}
          projectTasks={tasks}
          onClose={closeTask}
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
