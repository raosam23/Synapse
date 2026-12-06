"use client";

import { useState } from "react";
import { useProjectContext } from "@/components/project/ProjectProvider";
import { ProjectTabs } from "@/components/project/ProjectTabs";
import { UserSearchField } from "@/components/team/UserSearchField";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Alert } from "@/components/ui/Alert";
import { EmptyState } from "@/components/ui/EmptyState";
import { teamMemberApi } from "@/lib/teamMember";
import { useAuthStore } from "@/store/authStore";
import type { UserSearchResult } from "@/types/auth";

export default function TeamPage() {
  const { project, members, refreshMembers } = useProjectContext();
  const { user } = useAuthStore();
  const [selectedUser, setSelectedUser] = useState<UserSearchResult | null>(
    null,
  );
  const [skills, setSkills] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selfUser: UserSearchResult | null = user
    ? { id: user.id, email: user.email, name: user.name }
    : null;

  const addMember = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedUser) {
      setError("Pick a user from the search suggestions first.");
      return;
    }
    setBusy(true);
    setMessage(null);
    setError(null);
    try {
      await teamMemberApi.create({
        user_id: selectedUser.id,
        project_id: project.id,
        skills: skills
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean),
      });
      await refreshMembers();
      setSkills("");
      setSelectedUser(null);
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
        Search registered Synapse users by name or email, then add them to this
        project roster with skills.
      </p>
      <ProjectTabs projectId={project.id} />

      <form
        onSubmit={(event) => void addMember(event)}
        className="mb-4 grid gap-3 rounded-[3px] border border-[#DFE1E6] bg-white p-3 md:grid-cols-[1fr_1fr_auto]"
      >
        <UserSearchField
          selected={selectedUser}
          onSelect={setSelectedUser}
          selfUser={selfUser}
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
          <Button
            type="submit"
            variant="primary"
            disabled={busy || !selectedUser}
          >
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
