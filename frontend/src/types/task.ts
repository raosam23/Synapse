export type TaskStatus = "backlog" | "todo" | "doing" | "done";

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  sprint_id: string | null;
  assignee_id: string | null;
  story_points: number | null;
  risk_flag: boolean | null;
  created_by_id: string | null;
  project_id: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateTask {
  title: string;
  description?: string | null;
  assignee_id?: string | null;
  sprint_id?: string | null;
  status?: TaskStatus;
  story_points?: number | null;
  risk_flag?: boolean | null;
  project_id: string;
}

export interface UpdateTask {
  title?: string;
  description?: string | null;
  assignee_id?: string | null;
  sprint_id?: string | null;
  status?: TaskStatus;
  story_points?: number | null;
  risk_flag?: boolean | null;
}
