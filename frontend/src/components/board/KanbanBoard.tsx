"use client";

import { useState } from "react";
import type { Task, TaskStatus } from "@/types/task";
import type { TeamMember } from "@/types/teamMember";
import { TaskCard } from "@/components/tasks/TaskCard";
import { taskStatusLabel } from "@/lib/format";

const COLUMNS: TaskStatus[] = ["backlog", "todo", "doing", "done"];

export function KanbanBoard({
  tasks,
  members,
  onOpenTask,
  onMoveTask,
}: {
  tasks: Task[];
  members: TeamMember[];
  onOpenTask: (task: Task) => void;
  onMoveTask: (taskId: string, status: TaskStatus) => Promise<void>;
}) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<TaskStatus | null>(null);
  const [moving, setMoving] = useState(false);

  const handleDrop = async (status: TaskStatus) => {
    if (!draggingId || moving) return;
    const task = tasks.find((t) => t.id === draggingId);
    setDropTarget(null);
    setDraggingId(null);
    if (!task || task.status === status) return;
    setMoving(true);
    try {
      await onMoveTask(draggingId, status);
    } finally {
      setMoving(false);
    }
  };

  return (
    <div className="grid min-h-[480px] grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4">
      {COLUMNS.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column);
        const active = dropTarget === column;
        return (
          <section
            key={column}
            className={`flex min-h-80 flex-col rounded-[3px] border bg-[#F4F5F7] ${
              active ? "border-[#4C9AFF]" : "border-[#DFE1E6]"
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDropTarget(column);
            }}
            onDragLeave={() => setDropTarget((cur) => (cur === column ? null : cur))}
            onDrop={(e) => {
              e.preventDefault();
              void handleDrop(column);
            }}
          >
            <header className="flex items-center justify-between border-b border-[#DFE1E6] px-3 py-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-[#5E6C84]">
                {taskStatusLabel(column)}
              </h3>
              <span className="rounded-[3px] bg-[#DFE1E6] px-1.5 text-[11px] font-semibold text-[#42526E]">
                {columnTasks.length}
              </span>
            </header>
            <div className="flex flex-1 flex-col gap-2 overflow-auto p-2">
              {columnTasks.length === 0 ? (
                <div className="rounded-[3px] border border-dashed border-[#DFE1E6] bg-white/60 px-2 py-6 text-center text-xs text-[#5E6C84]">
                  Drop issues here
                </div>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    members={members}
                    onOpen={onOpenTask}
                    draggable
                    onDragStart={setDraggingId}
                  />
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
