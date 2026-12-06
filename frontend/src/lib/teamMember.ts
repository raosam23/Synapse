import { api } from "./api";
import type {
  CreateTeamMember,
  TeamMember,
  UpdateTeamMember,
} from "@/types/teamMember";

export const teamMemberApi = {
  list: (projectId?: string) =>
    api.get<TeamMember[]>(
      projectId
        ? `/api/v1/team-members/?project_id=${projectId}`
        : "/api/v1/team-members/",
    ),
  get: (id: string) => api.get<TeamMember>(`/api/v1/team-members/${id}`),
  create: (data: CreateTeamMember) =>
    api.post<TeamMember>("/api/v1/team-members/", data),
  update: (id: string, data: UpdateTeamMember) =>
    api.put<TeamMember>(`/api/v1/team-members/${id}`, data),
  delete: (id: string) => api.delete<void>(`/api/v1/team-members/${id}`),
};
