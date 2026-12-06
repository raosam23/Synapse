"use client";

import type { Task } from "@/types/task";
import type { TeamMember } from "@/types/teamMember";
import { TaskStatusLozenge } from "@/components/ui/StatusLozenge";
import { initials } from "@/lib/format";

export function TaskCard({
  task,
  members,
  onOpen,
  draggable = false,
  onDragStart,
}: {
  task: Task;
  members: TeamMember[];
  onOpen: (task: Task) => void;
  draggable?: boolean;
  onDragStart?: (taskId: string) => void;
}) {
  const assignee = members.find((m) => m.id === task.assignee_id);

  return (
    <button
      type="button"
      draggable={draggable}
      onDragStart={() => onDragStart?.(task.id)}
      onClick={() => onOpen(task)}
      className="w-full rounded-[3px] border border-[#DFE1E6] bg-white p-2 text-left shadow-[0_1px_1px_rgba(9,30,66,0.08)] hover:bg-[#FAFBFC]"
    >
      <div className="mb-1.5 flex items-start justify-between gap-2">
        <TaskStatusLozenge status={task.status} />
        {task.risk_flag ? (
          <span className="text-[10px] font-bold uppercase text-[#DE350B]">
            Risk
          </span>
        ) : null}
      </div>
      <div className="line-clamp-3 text-sm font-medium text-[#172B4D]">
        {task.title}
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[#5E6C84]">
        <span>{task.story_points != null ? `${task.story_points} pts` : "—"}</span>
        {assignee ? (
          <span
            className="flex h-5 w-5 items-center justify-center rounded-full bg-[#DFE1E6] text-[10px] font-bold text-[#172B4D]"
            title={assignee.name}
          >
            {initials(assignee.name)}
          </span>
        ) : (
          <span>Unassigned</span>
        )}
      </div>
    </button>
  );
}
