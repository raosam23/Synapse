export interface Comment {
  id: string;
  task_id: string;
  body: string;
  user_id: string | null;
  is_ai: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateComment {
  task_id: string;
  body: string;
}

export interface UpdateComment {
  body: string;
}
