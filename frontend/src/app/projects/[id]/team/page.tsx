"use client";

import { useState } from "react";
import { useProjectContext } from "@/components/project/ProjectProvider";
import { ProjectTabs } from "@/components/project/ProjectTabs";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { EmptyState } from "@/components/ui/EmptyState";
import { teamMemberApi } from "@/lib/teamMember";
import { useAuthStore } from "@/store/authStore";

export default function TeamPage() {
  const { project, members, refreshMembers } = useProjectContext();
  const { user } = useAuthStore();
  const [userId, setUserId] = useState(user?.id || "");
  const [skills, setSkills] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addMember = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      await teamMemberApi.create({
        user_id: userId.trim(),
        project_id: project.id,
        skills: skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      });
      await refreshMembers();
      setSkills("");
      setMessage("Team member added.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to add member");
    } finally {
      setBusy(false);
    }
  };

  const removeMember = async (id: string) => {
    setError(null);
    setMessage(null);
    try {
      await teamMemberApi.delete(id);
      await refreshMembers();
      setMessage("Team member removed.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to remove member");
    }
  };

  return (
    <div className="p-4">
      <h1 className="mb-1 text-xl font-semibold text-[#172B4D]">Team</h1>
      <p className="mb-3 text-sm text-[#5E6C84]">
        Roster seats link an existing User to this project. There is no user
        search API yet — paste a user UUID (your own id is prefilled).
      </p>
      <ProjectTabs projectId={project.id} />

      <form
        onSubmit={addMember}
        className="mb-4 grid gap-3 rounded-[3px] border border-[#DFE1E6] bg-white p-3 md:grid-cols-[1fr_1fr_auto]"
      >
        <Input
          label="User ID"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          required
          hint={user ? `Your user id: ${user.id}` : undefined}
        />
        <Input
          label="Skills"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          hint="Comma-separated, e.g. backend, react, sql"
        />
        <div className="flex flex-col gap-1">
          {/* Match Input label height so the button lines up with the fields */}
          <span className="invisible text-sm font-semibold" aria-hidden>
            Add
          </span>
          <Button type="submit" variant="primary" disabled={busy}>
            {busy ? "Adding…" : "Add member"}
          </Button>
        </div>
      </form>

      {message ? (
        <div className="mb-3">
          <Alert tone="success">{message}</Alert>
        </div>
      ) : null}
      {error ? (
        <div className="mb-3">
          <Alert tone="danger">{error}</Alert>
        </div>
      ) : null}

      {members.length === 0 ? (
        <EmptyState
          title="No team members"
          description="Add at least one linked user before Plan Sprint can assign work."
        />
      ) : (
        <div className="overflow-hidden rounded-[3px] border border-[#DFE1E6] bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#FAFBFC] text-xs font-bold uppercase tracking-wide text-[#5E6C84]">
              <tr>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Name</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">Skills</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2">User ID</th>
                <th className="border-b border-[#DFE1E6] px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id} className="hover:bg-[#F4F5F7]">
                  <td className="border-b border-[#DFE1E6] px-3 py-2 font-medium text-[#172B4D]">
                    {member.name}
                  </td>
                  <td className="border-b border-[#DFE1E6] px-3 py-2 text-[#5E6C84]">
                    {member.skills.length > 0
                      ? member.skills.join(", ")
                      : "—"}
                  </td>
                  <td className="border-b border-[#DFE1E6] px-3 py-2 font-mono text-xs text-[#5E6C84]">
                    {member.user_id || "—"}
                  </td>
                  <td className="border-b border-[#DFE1E6] px-3 py-2 text-right">
                    <Button
                      size="sm"
                      variant="subtle"
                      onClick={() => void removeMember(member.id)}
                    >
                      Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
