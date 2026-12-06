import { api } from "./api";
import type { UserSearchResult } from "@/types/auth";

export const usersApi = {
  search: (q: string) =>
    api.get<UserSearchResult[]>(
      `/api/v1/users/?q=${encodeURIComponent(q)}`,
    ),
};
