"use client";
import { useState } from "react";
import { Plus, Archive, ChevronRight, Building2, GraduationCap, BookOpen, RefreshCw } from "lucide-react";
import { useOrganizations, useCreateOrganization, useFaculties, useCreateFaculty,
  useDepartments, useCreateDepartment, usePrograms, useCreateProgram, useArchiveProgram,
  useCurriculumVersions, useCreateCurriculumVersion, useArchiveCurriculumVersion,
} from "@/lib/hooks/useOBE";
import { Modal, FormField, StatusBadge, EmptyState, ConfirmDialog } from "@/components/ui/Modal";
import Link from "next/link";

// ─── OBE Programs Page ───────────────────────────────────────────────────────
export default function OBEPage() {
  const [selectedOrgId, setSelectedOrgId]   = useState<string>("");
  const [selectedFacId, setSelectedFacId]   = useState<string>("");
  const [selectedDepId, setSelectedDepId]   = useState<string>("");
  const [selectedProgId, setSelectedProgId] = useState<string>("");
  const [modal, setModal] = useState<"org" | "faculty" | "dept" | "program" | "curriculum" | null>(null);
  const [archiveTarget, setArchiveTarget]   = useState<{ type: string; id: string; name: string } | null>(null);

  // Queries
  const { data: orgs = [], isLoading: orgsLoading, refetch: refetchOrgs } = useOrganizations();
  const { data: faculties = [], isLoading: facsLoading } = useFaculties(selectedOrgId);
  const { data: departments = [], isLoading: depsLoading } = useDepartments(selectedFacId);
  const { data: programs = [], isLoading: progsLoading } = usePrograms(selectedDepId);
  const { data: currVersions = [], isLoading: cvLoading } = useCurriculumVersions(selectedProgId);

  // Mutations
  const createOrg        = useCreateOrganization();
  const createFac        = useCreateFaculty();
  const createDep        = useCreateDepartment();
  const createProg       = useCreateProgram();
  const archiveProg      = useArchiveProgram();
  const createCV         = useCreateCurriculumVersion();
  const archiveCV        = useArchiveCurriculumVersion();

  // Form state
  const [form, setForm] = useState<Record<string, string>>({});
  const f = (k: string) => form[k] ?? "";
  const setF = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const openModal = (type: typeof modal) => { setForm({}); setModal(type); };
  const closeModal = () => setModal(null);

  // ── Submit handlers ──────────────────────────────────────────────────────
  async function handleSubmit() {
    try {
      if (modal === "org") {
        await createOrg.mutateAsync({ name: f("name"), shortName: f("shortName") || undefined });
      } else if (modal === "faculty" && selectedOrgId) {
        await createFac.mutateAsync({ organizationId: selectedOrgId, name: f("name"), shortName: f("shortName") || undefined });
      } else if (modal === "dept" && selectedFacId) {
        await createDep.mutateAsync({ facultyId: selectedFacId, name: f("name"), shortName: f("shortName") || undefined });
      } else if (modal === "program" && selectedDepId) {
        await createProg.mutateAsync({ departmentId: selectedDepId, name: f("name"), shortName: f("shortName") || undefined, degreeLevel: f("degreeLevel") || undefined });
      } else if (modal === "curriculum" && selectedProgId) {
        await createCV.mutateAsync({ programId: selectedProgId, name: f("name"), cohort: f("cohort") || undefined, academicYear: f("academicYear") || undefined });
      }
      closeModal();
    } catch { /* error toast in real app */ }
  }

  const isPending = createOrg.isPending || createFac.isPending || createDep.isPending || createProg.isPending || createCV.isPending;

  // ── Selected objects ────────────────────────────────────────────────────
  const selOrg  = orgs.find((o) => o.id === selectedOrgId);
  const selFac  = faculties.find((f) => f.id === selectedFacId);
  const selDep  = departments.find((d) => d.id === selectedDepId);
  const selProg = programs.find((p) => p.id === selectedProgId);

  return (
    <>
      {/* ── Page Header ─────────────────────────────────────────────── */}
      <div className="page-header" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div className="page-eyebrow">OBE Core Setup</div>
          <h1 className="page-title">Programs & Curriculum</h1>
          <p className="page-subtitle">Manage your organizational hierarchy, programs, and curriculum versions.</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>
          <Link href="/obe/mapping" className="btn btn-primary">
            <BookOpen size={15} /> Mapping Matrix
          </Link>
        </div>
      </div>

      {/* ── Breadcrumb trail ────────────────────────────────────────── */}
      {(selOrg || selFac || selDep || selProg) && (
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 20, fontSize: 13, flexWrap: "wrap" }}>
          <span style={{ color: "hsl(var(--muted-foreground))", cursor: "pointer", fontWeight: 500 }} onClick={() => { setSelectedOrgId(""); setSelectedFacId(""); setSelectedDepId(""); setSelectedProgId(""); }}>All</span>
          {selOrg && <><ChevronRight size={14} style={{ color: "hsl(var(--muted-foreground))" }} /><span style={{ color: "hsl(var(--primary))", fontWeight: 600 }}>{selOrg.shortName || selOrg.name}</span></>}
          {selFac && <><ChevronRight size={14} style={{ color: "hsl(var(--muted-foreground))" }} /><span style={{ color: "hsl(var(--primary))", fontWeight: 600 }}>{selFac.shortName || selFac.name}</span></>}
          {selDep && <><ChevronRight size={14} style={{ color: "hsl(var(--muted-foreground))" }} /><span style={{ color: "hsl(var(--primary))", fontWeight: 600 }}>{selDep.shortName || selDep.name}</span></>}
          {selProg && <><ChevronRight size={14} style={{ color: "hsl(var(--muted-foreground))" }} /><span style={{ color: "hsl(var(--primary))", fontWeight: 600 }}>{selProg.shortName || selProg.name}</span></>}
        </div>
      )}

      {/* ── 4-column hierarchy ──────────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(220px,1fr))", gap: 16, marginBottom: 24 }}>

        {/* Col 1: Organizations */}
        <HierarchyColumn
          title="Organizations"
          icon={<Building2 size={15} />}
          isLoading={orgsLoading}
          onAdd={() => openModal("org")}
          addDisabled={false}
        >
          {orgs.map((org) => (
            <HierarchyItem
              key={org.id}
              label={org.name}
              sub={org.shortName}
              status={org.status}
              active={org.id === selectedOrgId}
              onClick={() => { setSelectedOrgId(org.id); setSelectedFacId(""); setSelectedDepId(""); setSelectedProgId(""); }}
            />
          ))}
          {!orgsLoading && orgs.length === 0 && <EmptyState icon="🏛" title="No organizations" desc="Add your university or institution" />}
        </HierarchyColumn>

        {/* Col 2: Faculties */}
        <HierarchyColumn
          title="Faculties"
          icon={<Building2 size={15} />}
          isLoading={facsLoading && !!selectedOrgId}
          onAdd={() => openModal("faculty")}
          addDisabled={!selectedOrgId}
          addTooltip="Select an organization first"
        >
          {faculties.map((fac) => (
            <HierarchyItem
              key={fac.id} label={fac.name} sub={fac.shortName} status={fac.status}
              active={fac.id === selectedFacId}
              onClick={() => { setSelectedFacId(fac.id); setSelectedDepId(""); setSelectedProgId(""); }}
            />
          ))}
          {!facsLoading && selectedOrgId && faculties.length === 0 && <EmptyState icon="🏫" title="No faculties" desc="Add faculties to this organization" />}
          {!selectedOrgId && <EmptyState icon="←" title="Select organization" />}
        </HierarchyColumn>

        {/* Col 3: Departments */}
        <HierarchyColumn
          title="Departments"
          icon={<GraduationCap size={15} />}
          isLoading={depsLoading && !!selectedFacId}
          onAdd={() => openModal("dept")}
          addDisabled={!selectedFacId}
          addTooltip="Select a faculty first"
        >
          {departments.map((dep) => (
            <HierarchyItem
              key={dep.id} label={dep.name} sub={dep.shortName} status={dep.status}
              active={dep.id === selectedDepId}
              onClick={() => { setSelectedDepId(dep.id); setSelectedProgId(""); }}
            />
          ))}
          {!depsLoading && selectedFacId && departments.length === 0 && <EmptyState icon="🏢" title="No departments" desc="Add departments to this faculty" />}
          {!selectedFacId && <EmptyState icon="←" title="Select faculty" />}
        </HierarchyColumn>

        {/* Col 4: Programs */}
        <HierarchyColumn
          title="Programs"
          icon={<BookOpen size={15} />}
          isLoading={progsLoading && !!selectedDepId}
          onAdd={() => openModal("program")}
          addDisabled={!selectedDepId}
          addTooltip="Select a department first"
        >
          {programs.map((prog) => (
            <HierarchyItem
              key={prog.id} label={prog.name} sub={prog.degreeLevel} status={prog.status}
              active={prog.id === selectedProgId}
              onClick={() => setSelectedProgId(prog.id)}
              onArchive={() => setArchiveTarget({ type: "program", id: prog.id, name: prog.name })}
            />
          ))}
          {!progsLoading && selectedDepId && programs.length === 0 && <EmptyState icon="🎓" title="No programs" desc="Add degree programs" />}
          {!selectedDepId && <EmptyState icon="←" title="Select department" />}
        </HierarchyColumn>
      </div>

      {/* ── Curriculum Versions Panel ──────────────────────────────── */}
      {selectedProgId && (
        <div className="panel" style={{ marginBottom: 24 }}>
          <div className="panel-header">
            <div>
              <div className="section-label">Curriculum Versions</div>
              <div className="card-title">{selProg?.name} — Curriculum versions</div>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn btn-primary btn-sm" onClick={() => openModal("curriculum")}>
                <Plus size={14} /> Add version
              </button>
            </div>
          </div>
          {cvLoading ? (
            <div className="panel-body" style={{ color: "hsl(var(--muted-foreground))", fontSize: 13 }}>Loading…</div>
          ) : currVersions.length === 0 ? (
            <EmptyState icon="📋" title="No curriculum versions" desc="Create the first version for this program" action={
              <button className="btn btn-primary btn-sm" onClick={() => openModal("curriculum")}><Plus size={14}/> Create version</button>
            } />
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="data-table">
                <thead><tr>
                  <th>Name</th><th>Cohort</th><th>Academic Year</th><th>Status</th><th style={{ width: 120 }}>Actions</th>
                </tr></thead>
                <tbody>
                  {currVersions.map((cv) => (
                    <tr key={cv.id}>
                      <td style={{ fontWeight: 600 }}>{cv.name}</td>
                      <td>{cv.cohort || "—"}</td>
                      <td>{cv.academicYear || "—"}</td>
                      <td><StatusBadge status={cv.status} /></td>
                      <td>
                        <div style={{ display: "flex", gap: 8 }}>
                          <Link href={`/obe/curriculum/${cv.id}`} className="btn btn-secondary btn-sm">Open</Link>
                          {cv.status === "ACTIVE" && (
                            <button className="btn btn-ghost btn-sm" title="Archive"
                              onClick={() => setArchiveTarget({ type: "curriculum", id: cv.id, name: cv.name })}>
                              <Archive size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ── Modals ────────────────────────────────────────────────── */}
      <Modal
        open={!!modal}
        onClose={closeModal}
        title={
          modal === "org" ? "Add Organization" :
          modal === "faculty" ? "Add Faculty" :
          modal === "dept" ? "Add Department" :
          modal === "program" ? "Add Program" : "Add Curriculum Version"
        }
        subtitle={
          modal === "curriculum" ? `Program: ${selProg?.name}` :
          modal === "program" ? `Department: ${selDep?.shortName || selDep?.name}` : undefined
        }
      >
        {(modal === "org" || modal === "faculty" || modal === "dept" || modal === "program") && (
          <>
            <FormField label="Name" required>
              <input className="form-input" placeholder="e.g. Faculty of Architecture" value={f("name")} onChange={(e) => setF("name", e.target.value)} />
            </FormField>
            <FormField label="Short name / abbreviation" hint="Displayed in compact views">
              <input className="form-input" placeholder="e.g. FoA" value={f("shortName")} onChange={(e) => setF("shortName", e.target.value)} />
            </FormField>
            {modal === "program" && (
              <FormField label="Degree level" hint="e.g. Bachelor, Master, PhD">
                <input className="form-input" placeholder="Bachelor" value={f("degreeLevel")} onChange={(e) => setF("degreeLevel", e.target.value)} />
              </FormField>
            )}
          </>
        )}
        {modal === "curriculum" && (
          <>
            <FormField label="Version name" required hint="e.g. Architecture Program 2026">
              <input className="form-input" placeholder="Architecture Program 2026" value={f("name")} onChange={(e) => setF("name", e.target.value)} />
            </FormField>
            <FormField label="Cohort" hint="Student intake cohort, e.g. 2026">
              <input className="form-input" placeholder="2026" value={f("cohort")} onChange={(e) => setF("cohort", e.target.value)} />
            </FormField>
            <FormField label="Academic year">
              <input className="form-input" placeholder="2026-2027" value={f("academicYear")} onChange={(e) => setF("academicYear", e.target.value)} />
            </FormField>
          </>
        )}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={!f("name") || isPending}>
            {isPending ? "Saving…" : "Create"}
          </button>
        </div>
      </Modal>

      {/* Archive confirm */}
      <ConfirmDialog
        open={!!archiveTarget}
        onClose={() => setArchiveTarget(null)}
        title={`Archive ${archiveTarget?.type}`}
        message={`Archive "${archiveTarget?.name}"? Historical data will be preserved. This action can be reviewed in audit logs.`}
        confirmLabel="Archive"
        danger
        loading={archiveProg.isPending || archiveCV.isPending}
        onConfirm={async () => {
          if (!archiveTarget) return;
          if (archiveTarget.type === "program") await archiveProg.mutateAsync(archiveTarget.id);
          if (archiveTarget.type === "curriculum") await archiveCV.mutateAsync(archiveTarget.id);
          setArchiveTarget(null);
        }}
      />
    </>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function HierarchyColumn({ title, icon, isLoading, onAdd, addDisabled, addTooltip, children }: {
  title: string; icon?: React.ReactNode; isLoading?: boolean;
  onAdd: () => void; addDisabled?: boolean; addTooltip?: string; children: React.ReactNode;
}) {
  return (
    <div className="panel" style={{ display: "flex", flexDirection: "column", minHeight: 320 }}>
      <div className="panel-header" style={{ flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <span style={{ color: "hsl(var(--primary))" }}>{icon}</span>
          <span className="card-title">{title}</span>
        </div>
        <button
          className="btn btn-ghost btn-icon"
          onClick={onAdd}
          disabled={addDisabled}
          title={addDisabled ? addTooltip : `Add ${title.slice(0, -1)}`}
        >
          <Plus size={16} />
        </button>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
        {isLoading ? (
          <div style={{ padding: "16px", color: "hsl(var(--muted-foreground))", fontSize: 13 }}>
            <RefreshCw size={14} style={{ animation: "spin 1s linear infinite", marginRight: 6 }} />Loading…
          </div>
        ) : children}
      </div>
    </div>
  );
}

function HierarchyItem({ label, sub, status, active, onClick, onArchive }: {
  label: string; sub?: string; status: string;
  active?: boolean; onClick: () => void; onArchive?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "9px 14px", cursor: "pointer", gap: 8,
        background: active ? "hsl(var(--primary) / 0.1)" : "transparent",
        borderLeft: active ? "3px solid hsl(var(--primary))" : "3px solid transparent",
        transition: "all 0.1s",
      }}
      onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = "hsl(var(--muted) / 0.5)"; }}
      onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = "transparent"; }}
    >
      <div style={{ flex: 1, overflow: "hidden" }}>
        <div style={{ fontSize: 13.5, fontWeight: active ? 700 : 500, color: active ? "hsl(var(--primary))" : "hsl(var(--foreground))", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</div>
        {sub && <div style={{ fontSize: 11.5, color: "hsl(var(--muted-foreground))", marginTop: 1 }}>{sub}</div>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
        {status !== "ACTIVE" && <StatusBadge status={status} />}
        {onArchive && status === "ACTIVE" && (
          <button
            className="btn btn-ghost btn-icon"
            style={{ width: 24, height: 24, padding: 0 }}
            onClick={(e) => { e.stopPropagation(); onArchive(); }}
            title="Archive"
          >
            <Archive size={12} />
          </button>
        )}
        <ChevronRight size={14} style={{ color: "hsl(var(--muted-foreground))", opacity: active ? 1 : 0.5 }} />
      </div>
    </div>
  );
}
