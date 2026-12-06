import { api } from "./api";
import type { CreateTask, Task, TaskStatus, UpdateTask } from "@/types/task";

function toQuery(params: Record<string, string | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const taskApi = {
  list: (filters?: { project_id?: string; status?: TaskStatus }) =>
    api.get<Task[]>(
      `/api/v1/tasks/${toQuery({
        project_id: filters?.project_id,
        status: filters?.status,
      })}`,
    ),
  get: (id: string) => api.get<Task>(`/api/v1/tasks/${id}`),
  create: (data: CreateTask) => api.post<Task>("/api/v1/tasks/", data),
  update: (id: string, data: UpdateTask) =>
    api.put<Task>(`/api/v1/tasks/${id}`, data),
  delete: (id: string) => api.delete<void>(`/api/v1/tasks/${id}`),
};
