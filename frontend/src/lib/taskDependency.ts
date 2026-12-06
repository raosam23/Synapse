import { api } from "./api";
import type {
  CreateTaskDependency,
  TaskDependency,
} from "@/types/taskDependency";

function toQuery(params: Record<string, string | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const taskDependencyApi = {
  list: (filters?: { from_task_id?: string; to_task_id?: string }) =>
    api.get<TaskDependency[]>(
      `/api/v1/task-dependencies/${toQuery({
        from_task_id: filters?.from_task_id,
        to_task_id: filters?.to_task_id,
      })}`,
    ),
  create: (data: CreateTaskDependency) =>
    api.post<TaskDependency>("/api/v1/task-dependencies/", data),
  delete: (id: string) =>
    api.delete<void>(`/api/v1/task-dependencies/${id}`),
};
