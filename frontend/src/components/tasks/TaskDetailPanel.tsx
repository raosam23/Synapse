"use client";

import { useEffect, useState } from "react";
import type { Task, TaskStatus } from "@/types/task";
import type { TeamMember } from "@/types/teamMember";
import type { Sprint } from "@/types/sprint";
import type { Comment } from "@/types/comment";
import type { TaskDependency } from "@/types/taskDependency";
import { Button } from "@/components/ui/Button";
import { Input, Select, TextArea } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { Spinner } from "@/components/ui/Spinner";
import { TaskStatusLozenge } from "@/components/ui/StatusLozenge";
import { commentApi } from "@/lib/comment";
import { taskDependencyApi } from "@/lib/taskDependency";
import { formatDateTime } from "@/lib/format";

export function TaskDetailPanel({
  task,
  members,
  sprints,
  projectTasks,
  onClose,
  onUpdate,
}: {
  task: Task;
  members: TeamMember[];
  sprints: Sprint[];
  projectTasks: Task[];
  onClose: () => void;
  onUpdate: (taskId: string, data: Partial<Task>) => Promise<Task>;
}) {
  const [draft, setDraft] = useState({
    title: task.title,
    description: task.description || "",
    status: task.status,
    assignee_id: task.assignee_id || "",
    sprint_id: task.sprint_id || "",
    story_points: task.story_points?.toString() || "",
    risk_flag:
      task.risk_flag === null || task.risk_flag === undefined
        ? ""
        : task.risk_flag
          ? "true"
          : "false",
  });
  const [comments, setComments] = useState<Comment[]>([]);
  const [deps, setDeps] = useState<TaskDependency[]>([]);
  const [commentBody, setCommentBody] = useState("");
  const [depFromId, setDepFromId] = useState("");
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setDraft({
      title: task.title,
      description: task.description || "",
      status: task.status,
      assignee_id: task.assignee_id || "",
      sprint_id: task.sprint_id || "",
      story_points: task.story_points?.toString() || "",
      risk_flag:
        task.risk_flag === null || task.risk_flag === undefined
          ? ""
          : task.risk_flag
            ? "true"
            : "false",
    });
  }, [task]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoadingMeta(true);
      setError(null);
      try {
        const [commentList, fromDeps, toDeps] = await Promise.all([
          commentApi.list(task.id),
          taskDependencyApi.list({ from_task_id: task.id }),
          taskDependencyApi.list({ to_task_id: task.id }),
        ]);
        if (cancelled) return;
        const merged = [...fromDeps, ...toDeps].filter(
          (dep, index, arr) => arr.findIndex((d) => d.id === dep.id) === index,
        );
        setComments(commentList);
        setDeps(merged);
      } catch (err: unknown) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load task details",
          );
        }
      } finally {
        if (!cancelled) setLoadingMeta(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [task.id]);

  const save = async () => {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      await onUpdate(task.id, {
        title: draft.title.trim(),
        description: draft.description.trim() || null,
        status: draft.status as TaskStatus,
        assignee_id: draft.assignee_id || null,
        sprint_id: draft.sprint_id || null,
        story_points: draft.story_points ? Number(draft.story_points) : null,
        risk_flag:
          draft.risk_flag === ""
            ? null
            : draft.risk_flag === "true",
      });
      setMessage("Issue updated");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to update issue");
    } finally {
      setSaving(false);
    }
  };

  const addComment = async () => {
    if (!commentBody.trim()) return;
    setError(null);
    try {
      const created = await commentApi.create({
        task_id: task.id,
        body: commentBody.trim(),
      });
      setComments((current) => [created, ...current]);
      setCommentBody("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add comment");
    }
  };

  const addDependency = async () => {
    if (!depFromId) return;
    setError(null);
    try {
      const created = await taskDependencyApi.create({
        from_task_id: depFromId,
        to_task_id: task.id,
      });
      setDeps((current) => [...current, created]);
      setDepFromId("");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to add dependency",
      );
    }
  };

  const removeDependency = async (id: string) => {
    try {
      await taskDependencyApi.delete(id);
      setDeps((current) => current.filter((dep) => dep.id !== id));
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to remove dependency",
      );
    }
  };

  const titleById = Object.fromEntries(
    projectTasks.map((item) => [item.id, item.title]),
  );

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/30">
      <button
        type="button"
        className="h-full flex-1 cursor-default"
        aria-label="Close panel"
        onClick={onClose}
      />
      <aside className="flex h-full w-full max-w-xl flex-col border-l border-[#DFE1E6] bg-white shadow-sm">
        <div className="flex items-start justify-between gap-3 border-b border-[#DFE1E6] px-4 py-3">
          <div className="min-w-0">
            <div className="mb-1">
              <TaskStatusLozenge status={task.status} />
            </div>
            <h2 className="truncate text-base font-semibold text-[#172B4D]">
              {task.title}
            </h2>
          </div>
          <Button variant="subtle" size="sm" onClick={onClose}>
            ✕
          </Button>
        </div>

        <div className="flex-1 space-y-4 overflow-auto px-4 py-4">
          {error ? <Alert tone="danger">{error}</Alert> : null}
          {message ? <Alert tone="success">{message}</Alert> : null}

          <Input
            label="Summary"
            value={draft.title}
            onChange={(e) =>
              setDraft((s) => ({ ...s, title: e.target.value }))
            }
          />
          <TextArea
            label="Description"
            value={draft.description}
            onChange={(e) =>
              setDraft((s) => ({ ...s, description: e.target.value }))
            }
            className="min-h-40 font-mono text-xs"
          />

          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Status"
              value={draft.status}
              onChange={(e) =>
                setDraft((s) => ({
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
            <Select
              label="Assignee"
              value={draft.assignee_id}
              onChange={(e) =>
                setDraft((s) => ({ ...s, assignee_id: e.target.value }))
              }
              options={[
                { value: "", label: "Unassigned" },
                ...members.map((m) => ({ value: m.id, label: m.name })),
              ]}
            />
            <Select
              label="Sprint"
              value={draft.sprint_id}
              onChange={(e) =>
                setDraft((s) => ({ ...s, sprint_id: e.target.value }))
              }
              options={[
                { value: "", label: "None (backlog)" },
                ...sprints.map((s) => ({
                  value: s.id,
                  label: `Sprint ${s.index}`,
                })),
              ]}
            />
            <Input
              label="Story points"
              type="number"
              min={1}
              value={draft.story_points}
              onChange={(e) =>
                setDraft((s) => ({ ...s, story_points: e.target.value }))
              }
            />
            <Select
              label="Risk flag"
              value={draft.risk_flag}
              onChange={(e) =>
                setDraft((s) => ({ ...s, risk_flag: e.target.value }))
              }
              options={[
                { value: "", label: "Unset" },
                { value: "true", label: "At risk" },
                { value: "false", label: "On track" },
              ]}
            />
          </div>

          <div className="flex justify-end">
            <Button variant="primary" disabled={saving} onClick={save}>
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>

          <section className="border-t border-[#DFE1E6] pt-4">
            <h3 className="mb-2 text-sm font-semibold text-[#172B4D]">
              Dependencies
            </h3>
            {loadingMeta ? (
              <Spinner label="Loading…" />
            ) : (
              <>
                <ul className="mb-3 space-y-1">
                  {deps.length === 0 ? (
                    <li className="text-sm text-[#5E6C84]">No dependencies</li>
                  ) : (
                    deps.map((dep) => (
                      <li
                        key={dep.id}
                        className="flex items-center justify-between gap-2 rounded-[3px] border border-[#DFE1E6] px-2 py-1.5 text-sm"
                      >
                        <span className="truncate text-[#172B4D]">
                          {dep.from_task_id === task.id
                            ? `Blocks: ${titleById[dep.to_task_id] || dep.to_task_id}`
                            : `Blocked by: ${titleById[dep.from_task_id] || dep.from_task_id}`}
                        </span>
                        <Button
                          variant="subtle"
                          size="sm"
                          onClick={() => void removeDependency(dep.id)}
                        >
                          Remove
                        </Button>
                      </li>
                    ))
                  )}
                </ul>
                <div className="flex gap-2">
                  <Select
                    value={depFromId}
                    onChange={(e) => setDepFromId(e.target.value)}
                    options={[
                      { value: "", label: "Blocked by…" },
                      ...projectTasks
                        .filter((item) => item.id !== task.id)
                        .map((item) => ({
                          value: item.id,
                          label: item.title,
                        })),
                    ]}
                  />
                  <Button onClick={() => void addDependency()}>Add</Button>
                </div>
              </>
            )}
          </section>

          <section className="border-t border-[#DFE1E6] pt-4">
            <h3 className="mb-2 text-sm font-semibold text-[#172B4D]">
              Comments
            </h3>
            <TextArea
              value={commentBody}
              onChange={(e) => setCommentBody(e.target.value)}
              placeholder="Add a comment…"
              className="min-h-20"
            />
            <div className="mt-2 flex justify-end">
              <Button variant="primary" size="sm" onClick={() => void addComment()}>
                Comment
              </Button>
            </div>
            <ul className="mt-3 space-y-2">
              {comments.map((comment) => (
                <li
                  key={comment.id}
                  className="rounded-[3px] border border-[#DFE1E6] bg-[#FAFBFC] px-3 py-2"
                >
                  <div className="mb-1 flex items-center justify-between gap-2 text-xs text-[#5E6C84]">
                    <span>
                      {comment.is_ai
                        ? "AI"
                        : comment.user_id
                          ? `User ${comment.user_id.slice(0, 8)}`
                          : "Unknown"}
                    </span>
                    <span>{formatDateTime(comment.created_at)}</span>
                  </div>
                  <p className="whitespace-pre-wrap text-sm text-[#172B4D]">
                    {comment.body}
                  </p>
                </li>
              ))}
              {!loadingMeta && comments.length === 0 ? (
                <li className="text-sm text-[#5E6C84]">No comments yet</li>
              ) : null}
            </ul>
          </section>
        </div>
      </aside>
    </div>
  );
}
