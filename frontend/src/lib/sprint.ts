import { api } from "./api";
import type { CreateSprint, Sprint } from "@/types/sprint";

export const sprintApi = {
  list: (projectId?: string) =>
    api.get<Sprint[]>(
      projectId
        ? `/api/v1/sprints/?project_id=${projectId}`
        : "/api/v1/sprints/",
    ),
  get: (id: string) => api.get<Sprint>(`/api/v1/sprints/${id}`),
  create: (data: CreateSprint) =>
    api.post<Sprint[]>("/api/v1/sprints/", data),
  delete: (id: string) => api.delete<void>(`/api/v1/sprints/${id}`),
};
