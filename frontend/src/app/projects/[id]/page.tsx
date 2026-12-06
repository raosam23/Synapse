"use client";

import { useProjectContext } from "@/components/project/ProjectProvider";
import { ProjectTabs } from "@/components/project/ProjectTabs";
import { AgentActions } from "@/components/project/AgentActions";
import { ProjectStatusLozenge } from "@/components/ui/StatusLozenge";
import { formatDate } from "@/lib/format";

export default function ProjectOverviewPage() {
  const { project, tasks, members, sprints } = useProjectContext();

  return (
    <div className="p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h1 className="text-xl font-semibold text-[#172B4D]">{project.name}</h1>
        <ProjectStatusLozenge status={project.status} />
      </div>
      <ProjectTabs projectId={project.id} />

      <div className="mb-4 grid gap-3 md:grid-cols-4">
        {[
          ["Duration", `${project.duration_weeks} weeks`],
          ["Sprint length", `${project.sprint_length_weeks} weeks`],
          ["Team", `${members.length} members`],
          ["Issues", `${tasks.length} total`],
        ].map(([label, value]) => (
          <div
            key={label}
            className="rounded-[3px] border border-[#DFE1E6] bg-white px-3 py-2"
          >
            <div className="text-[11px] font-bold uppercase tracking-wide text-[#5E6C84]">
              {label}
            </div>
            <div className="mt-1 text-sm font-semibold text-[#172B4D]">
              {value}
            </div>
          </div>
        ))}
      </div>

      <div className="mb-4">
        <AgentActions project={project} />
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <section className="rounded-[3px] border border-[#DFE1E6] bg-white p-3">
          <h2 className="mb-2 text-sm font-semibold text-[#172B4D]">
            Requirements
          </h2>
          <pre className="whitespace-pre-wrap font-sans text-sm text-[#172B4D]">
            {project.requirements}
          </pre>
        </section>

        <section className="rounded-[3px] border border-[#DFE1E6] bg-white p-3">
          <h2 className="mb-2 text-sm font-semibold text-[#172B4D]">
            AI opinion
          </h2>
          {project.ai_opinion ? (
            <pre className="whitespace-pre-wrap font-sans text-sm text-[#172B4D]">
              {project.ai_opinion}
            </pre>
          ) : (
            <p className="text-sm text-[#5E6C84]">
              Not analyzed yet. Run Analyze Requirements to generate an opinion
              and backlog tickets.
            </p>
          )}
        </section>
      </div>

      <div className="mt-3 text-xs text-[#5E6C84]">
        {sprints.length} sprint{sprints.length === 1 ? "" : "s"} · Updated{" "}
        {formatDate(project.updated_at)}
      </div>
    </div>
  );
}
