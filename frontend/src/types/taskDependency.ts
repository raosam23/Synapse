export interface TaskDependency {
  id: string;
  from_task_id: string;
  to_task_id: string;
}

export interface CreateTaskDependency {
  from_task_id: string;
  to_task_id: string;
}
