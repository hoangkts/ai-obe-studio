import type { RoleWorkspace } from "@ai-obe/shared";

type WorkspacePanelProps = {
  workspace: RoleWorkspace;
};

export function WorkspacePanel({ workspace }: WorkspacePanelProps) {
  return (
    <article className="panel">
      <div className="workspace-role">
        <h3>{workspace.role}</h3>
        <span>workspace</span>
      </div>
      <ul className="focus-list">
        {workspace.focus.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  );
}
