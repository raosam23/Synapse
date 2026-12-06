"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, TextArea, Select } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { useProjectStore } from "@/store/projectStore";
import { useTaskStore } from "@/store/taskStore";
import type { TaskStatus } from "@/types/task";

type Mode = "menu" | "project" | "task";

export function CreateMenu({
  open,
  onClose,
  projectId,
}: {
  open: boolean;
  onClose: () => void;
  projectId?: string;
}) {
  const router = useRouter();
  const { createProject } = useProjectStore();
  const { createTask } = useTaskStore();
  const [mode, setMode] = useState<Mode>("menu");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [projectForm, setProjectForm] = useState({
    name: "",
    requirements: "",
    duration_weeks: 4,
  });

  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    status: "backlog" as TaskStatus,
    story_points: "",
  });

  const reset = () => {
    setMode("menu");
    setError(null);
    setSaving(false);
    setProjectForm({ name: "", requirements: "", duration_weeks: 4 });
    setTaskForm({
      title: "",
      description: "",
      status: "backlog",
      story_points: "",
    });
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const submitProject = async () => {
    setSaving(true);
    setError(null);
    try {
      const project = await createProject({
        name: projectForm.name.trim(),
        requirements: projectForm.requirements.trim(),
        duration_weeks: Number(projectForm.duration_weeks),
      });
      handleClose();
      router.push(`/projects/${project.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create project");
    } finally {
      setSaving(false);
    }
  };

  const submitTask = async () => {
    if (!projectId) {
      setError("Open a project before creating a task.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const task = await createTask({
        title: taskForm.title.trim(),
        description: taskForm.description.trim() || null,
        status: taskForm.status,
        story_points: taskForm.story_points
          ? Number(taskForm.story_points)
          : null,
        project_id: projectId,
      });
      handleClose();
      router.push(`/projects/${projectId}/board?task=${task.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create task");
    } finally {
      setSaving(false);
    }
  };

  const title =
    mode === "project"
      ? "Create project"
      : mode === "task"
        ? "Create issue"
        : "Create";

  return (
    <Modal
      open={open}
      title={title}
      onClose={handleClose}
      width={mode === "menu" ? "sm" : "md"}
      footer={
        mode === "menu" ? (
          <Button variant="subtle" onClick={handleClose}>
            Cancel
          </Button>
        ) : (
          <>
            <Button
              variant="subtle"
              onClick={() => {
                setMode("menu");
                setError(null);
              }}
            >
              Back
            </Button>
            <Button
              variant="primary"
              disabled={saving}
              onClick={mode === "project" ? submitProject : submitTask}
            >
              {saving ? "Creating…" : "Create"}
            </Button>
          </>
        )
      }
    >
      {error ? (
        <div className="mb-3">
          <Alert tone="danger">{error}</Alert>
        </div>
      ) : null}

      {mode === "menu" ? (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            className="rounded-[3px] border border-[#DFE1E6] px-3 py-2 text-left hover:bg-[#F4F5F7]"
            onClick={() => setMode("project")}
          >
            <div className="text-sm font-semibold text-[#172B4D]">Project</div>
            <div className="text-xs text-[#5E6C84]">
              Paste requirements and set duration
            </div>
          </button>
          <button
            type="button"
            className="rounded-[3px] border border-[#DFE1E6] px-3 py-2 text-left hover:bg-[#F4F5F7] disabled:opacity-50"
            disabled={!projectId}
            onClick={() => setMode("task")}
          >
            <div className="text-sm font-semibold text-[#172B4D]">Issue</div>
            <div className="text-xs text-[#5E6C84]">
              {projectId
                ? "Create a task in this project"
                : "Open a project to create an issue"}
            </div>
          </button>
        </div>
      ) : null}

      {mode === "project" ? (
        <div className="flex flex-col gap-3">
          <Input
            label="Name"
            value={projectForm.name}
            onChange={(e) =>
              setProjectForm((s) => ({ ...s, name: e.target.value }))
            }
            required
          />
          <TextArea
            label="Requirements"
            value={projectForm.requirements}
            onChange={(e) =>
              setProjectForm((s) => ({ ...s, requirements: e.target.value }))
            }
            hint="Include team, duration context, and project details."
            required
          />
          <Input
            label="Duration (weeks)"
            type="number"
            min={1}
            value={projectForm.duration_weeks}
            onChange={(e) =>
              setProjectForm((s) => ({
                ...s,
                duration_weeks: Number(e.target.value),
              }))
            }
            required
          />
        </div>
      ) : null}

      {mode === "task" ? (
        <div className="flex flex-col gap-3">
          <Input
            label="Summary"
            value={taskForm.title}
            onChange={(e) =>
              setTaskForm((s) => ({ ...s, title: e.target.value }))
            }
            required
          />
          <TextArea
            label="Description"
            value={taskForm.description}
            onChange={(e) =>
              setTaskForm((s) => ({ ...s, description: e.target.value }))
            }
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Status"
              value={taskForm.status}
              onChange={(e) =>
                setTaskForm((s) => ({
                  ...s,
                  status: e.target.value as TaskStatus,
                }))
              }
              options={[
                { value: "backlog", label: "Backlog" },
                { value: "todo", label: "To Do" },
                { value: "doing", label: "Doing" },
                { value: "done", label: "Done" },
              ]}
            />
            <Input
              label="Story points"
              type="number"
              min={1}
              value={taskForm.story_points}
              onChange={(e) =>
                setTaskForm((s) => ({ ...s, story_points: e.target.value }))
              }
            />
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
