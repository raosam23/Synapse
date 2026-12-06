import { create } from "zustand";
import { taskApi } from "@/lib/task";
import type { CreateTask, Task, UpdateTask } from "@/types/task";

interface TaskState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  loadTasks: (projectId: string) => Promise<void>;
  createTask: (data: CreateTask) => Promise<Task>;
  updateTask: (id: string, data: UpdateTask) => Promise<Task>;
  deleteTask: (id: string) => Promise<void>;
  upsertTask: (task: Task) => void;
  clearTasks: () => void;
  clearError: () => void;
}

export const useTaskStore = create<TaskState>((set) => ({
  tasks: [],
  isLoading: false,
  error: null,

  loadTasks: async (projectId) => {
    set({ isLoading: true, error: null });
    try {
      const tasks = await taskApi.list({ project_id: projectId });
      set({ tasks });
    } catch (error: unknown) {
      set({
        error: error instanceof Error ? error.message : "Failed to load tasks",
      });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  createTask: async (data) => {
    set({ error: null });
    try {
      const task = await taskApi.create(data);
      set((state) => ({ tasks: [task, ...state.tasks] }));
      return task;
    } catch (error: unknown) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to create task",
      });
      throw error;
    }
  },

  updateTask: async (id, data) => {
    set({ error: null });
    try {
      const updated = await taskApi.update(id, data);
      set((state) => ({
        tasks: state.tasks.map((task) => (task.id === id ? updated : task)),
      }));
      return updated;
    } catch (error: unknown) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to update task",
      });
      throw error;
    }
  },

  deleteTask: async (id) => {
    set({ error: null });
    try {
      await taskApi.delete(id);
      set((state) => ({
        tasks: state.tasks.filter((task) => task.id !== id),
      }));
    } catch (error: unknown) {
      set({
        error:
          error instanceof Error ? error.message : "Failed to delete task",
      });
      throw error;
    }
  },

  upsertTask: (task) =>
    set((state) => {
      const exists = state.tasks.some((t) => t.id === task.id);
      return {
        tasks: exists
          ? state.tasks.map((t) => (t.id === task.id ? task : t))
          : [task, ...state.tasks],
      };
    }),

  clearTasks: () => set({ tasks: [], error: null }),
  clearError: () => set({ error: null }),
}));
