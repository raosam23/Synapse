"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PageLoader } from "@/components/ui/Spinner";
import { Alert } from "@/components/ui/Alert";
import { useProjectStore } from "@/store/projectStore";
import { useTaskStore } from "@/store/taskStore";
import { teamMemberApi } from "@/lib/teamMember";
import { sprintApi } from "@/lib/sprint";
import type { TeamMember } from "@/types/teamMember";
import type { Sprint } from "@/types/sprint";
import type { Project } from "@/types/project";
import type { Task } from "@/types/task";

interface ProjectContextValue {
  project: Project;
  tasks: Task[];
  members: TeamMember[];
  sprints: Sprint[];
  refreshMembers: () => Promise<void>;
  refreshSprints: () => Promise<void>;
  refreshAll: () => Promise<void>;
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

export function useProjectContext() {
  const value = useContext(ProjectContext);
  if (!value) {
    throw new Error("useProjectContext must be used inside ProjectProvider");
  }
  return value;
}

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const params = useParams<{ id: string }>();
  const projectId = params.id;
  const { currentProject, loadProject, isLoading, error } = useProjectStore();
  const { tasks, loadTasks, clearTasks } = useTaskStore();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [sprints, setSprints] = useState<Sprint[]>([]);
  const [bootError, setBootError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const refreshMembers = useCallback(async () => {
    const list = await teamMemberApi.list(projectId);
    setMembers(list);
  }, [projectId]);

  const refreshSprints = useCallback(async () => {
    const list = await sprintApi.list(projectId);
    setSprints(list);
  }, [projectId]);

  const refreshAll = useCallback(async () => {
    await Promise.all([
      loadProject(projectId),
      loadTasks(projectId),
      refreshMembers(),
      refreshSprints(),
    ]);
  }, [projectId, loadProject, loadTasks, refreshMembers, refreshSprints]);

  useEffect(() => {
    let cancelled = false;
    const boot = async () => {
      setReady(false);
      setBootError(null);
      clearTasks();
      try {
        await refreshAll();
        if (!cancelled) setReady(true);
      } catch (err: unknown) {
        if (!cancelled) {
          setBootError(
            err instanceof Error ? err.message : "Failed to load project",
          );
          setReady(true);
        }
      }
    };
    void boot();
    return () => {
      cancelled = true;
    };
  }, [projectId, refreshAll, clearTasks]);

  const value = useMemo(() => {
    if (!currentProject) return null;
    return {
      project: currentProject,
      tasks,
      members,
      sprints,
      refreshMembers,
      refreshSprints,
      refreshAll,
    };
  }, [
    currentProject,
    tasks,
    members,
    sprints,
    refreshMembers,
    refreshSprints,
    refreshAll,
  ]);

  if (!ready || isLoading) {
    return (
      <AppShell>
        <PageLoader label="Loading project…" />
      </AppShell>
    );
  }

  if (bootError || error || !value) {
    return (
      <AppShell>
        <div className="p-4">
          <Alert tone="danger">{bootError || error || "Project not found"}</Alert>
        </div>
      </AppShell>
    );
  }

  return (
    <ProjectContext.Provider value={value}>
      <AppShell projectId={value.project.id} projectName={value.project.name}>
        {children}
      </AppShell>
    </ProjectContext.Provider>
  );
}
