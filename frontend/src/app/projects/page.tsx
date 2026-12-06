"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useProjectStore } from "@/store/projectStore";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageLoader } from "@/components/ui/Spinner";
import { Alert } from "@/components/ui/Alert";
import { ProjectStatusLozenge } from "@/components/ui/StatusLozenge";
import { CreateMenu } from "@/components/create/CreateMenu";
import { formatDate } from "@/lib/format";

export default function ProjectsPage() {
  const { projects, isLoading, error, loadProjects } = useProjectStore();
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  return (
    <div className="p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#172B4D]">Projects</h1>
          <p className="text-sm text-[#5E6C84]">
            Projects you own. Paste requirements, run agents, manage the board.
          </p>
        </div>
        <Button variant="primary" onClick={() => setCreateOpen(true)}>
          Create project
        </Button>
      </div>

      {error ? (
        <div className="mb-3">
          <Alert tone="danger">{error}</Alert>
        </div>
      ) : null}

      {isLoading ? <PageLoader label="Loading projects…" /> : null}

      {!isLoading && projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Create a project and paste requirements to get started."
          action={
            <Button variant="primary" onClick={() => setCreateOpen(true)}>
              Create project
            </Button>
          }
        />
      ) : null}

      {!isLoading && projects.length > 0 ? (
        <div className="overflow-hidden rounded-[3px] border border-[#DFE1E6] bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#FAFBFC] text-xs font-bold uppercase tracking-wide text-[#5E6C84]">
              <tr>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Name</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Status</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Duration</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Analysis</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Updated</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id} className="hover:bg-[#F4F5F7]">
                  <td className="border-b border-[#DFE1E6] px-3 py-2">
                    <Link
                      href={`/projects/${project.id}`}
                      className="font-medium text-[#0052CC] hover:underline"
                    >
                      {project.name}
                    </Link>
                  </td>
                  <td className="border-b border-[#DFE1E6] px-3 py-2">
                    <ProjectStatusLozenge status={project.status} />
                  </td>
                  <td className="border-b border-[#DFE1E6] px-3 py-2 text-[#5E6C84]">
                    {project.duration_weeks} weeks
                  </td>
                  <td className="border-b border-[#DFE1E6] px-3 py-2 text-[#5E6C84]">
                    {project.ai_opinion ? "Analyzed" : "Not analyzed"}
                  </td>
                  <td className="border-b border-[#DFE1E6] px-3 py-2 text-[#5E6C84]">
                    {formatDate(project.updated_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <CreateMenu open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}
