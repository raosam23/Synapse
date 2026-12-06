import { api } from "./api";
import type { Comment, CreateComment, UpdateComment } from "@/types/comment";

export const commentApi = {
  list: (taskId?: string) =>
    api.get<Comment[]>(
      taskId ? `/api/v1/comments/?task_id=${taskId}` : "/api/v1/comments/",
    ),
  get: (id: string) => api.get<Comment>(`/api/v1/comments/${id}`),
  create: (data: CreateComment) =>
    api.post<Comment>("/api/v1/comments/", data),
  update: (id: string, data: UpdateComment) =>
    api.put<Comment>(`/api/v1/comments/${id}`, data),
  delete: (id: string) => api.delete<void>(`/api/v1/comments/${id}`),
};
