import type { ProjectStatus } from "@/types/project";
import type { TaskStatus } from "@/types/task";
import { projectStatusLabel, taskStatusLabel } from "@/lib/format";

const taskStyles: Record<TaskStatus, string> = {
  backlog: "bg-[#DFE1E6] text-[#42526E]",
  todo: "bg-[#DFE1E6] text-[#42526E]",
  doing: "bg-[#DEEBFF] text-[#0747A6]",
  done: "bg-[#E3FCEF] text-[#006644]",
};

const projectStyles: Record<ProjectStatus, string> = {
  planning: "bg-[#DFE1E6] text-[#42526E]",
  active: "bg-[#DEEBFF] text-[#0747A6]",
  completed: "bg-[#E3FCEF] text-[#006644]",
  cancelled: "bg-[#FFEBE6] text-[#BF2600]",
};

export function TaskStatusLozenge({ status }: { status: TaskStatus }) {
  return (
    <span
      className={`inline-flex h-4 items-center rounded-[3px] px-1.5 text-[11px] font-bold uppercase tracking-wide ${taskStyles[status]}`}
    >
      {taskStatusLabel(status)}
    </span>
  );
}

export function ProjectStatusLozenge({ status }: { status: ProjectStatus }) {
  return (
    <span
      className={`inline-flex h-4 items-center rounded-[3px] px-1.5 text-[11px] font-bold uppercase tracking-wide ${projectStyles[status]}`}
    >
      {projectStatusLabel(status)}
    </span>
  );
}
