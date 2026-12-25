"use client";
import { useState, use } from "react";
import { Plus, Archive, ChevronDown, ChevronRight, BookOpen, Map, ArrowLeft } from "lucide-react";
import Link from "next/link";
import {
  useCurriculumVersion, usePLOs, useCreatePLO, useUpdatePLO, useArchivePLO,
  usePIs, useCreatePI, useArchivePI,
  useCourseVersions, useCLOs, useCreateCLO, useArchiveCLO,
} from "@/lib/hooks/useOBE";
import { Modal, FormField, StatusBadge, EmptyState, ConfirmDialog } from "@/components/ui/Modal";
import type { PLO } from "@/types/obe";

export default function CurriculumDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: cv, isLoading: cvLoading } = useCurriculumVersion(id);
  const { data: plos = [], isLoading: plosLoading } = usePLOs(id);
  const [expandedPlo, setExpandedPlo] = useState<string | null>(null);
  const [selectedCVId] = useState(id); // for course versions
  const { data: courseVersions = [] } = useCourseVersions({ curriculumVersionId: id });

  const [modal, setModal] = useState<"plo" | "pi" | "clo" | null>(null);
  const [editingPLO, setEditingPLO] = useState<PLO | null>(null);
  const [selectedPLOId, setSelectedPLOId] = useState<string>("");
  const [selectedCVForCLO, setSelectedCVForCLO] = useState<string>("");
  const [archiveTarget, setArchiveTarget] = useState<{ type: string; id: string; name: string } | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const f = (k: string) => form[k] ?? "";
  const setF = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const createPLO = useCreatePLO();
  const updatePLO = useUpdatePLO();
  const archivePLO = useArchivePLO();
  const createPI = useCreatePI();
  const archivePI = useArchivePI();
  const createCLO = useCreateCLO();
  const archiveCLO = useArchiveCLO();

  const isPending = createPLO.isPending || updatePLO.isPending || createPI.isPending || createCLO.isPending;

  const openModal = (type: typeof modal, extra?: Record<string, string>) => {
    setForm(extra ?? {});
    setModal(type);
  };
  const closeModal = () => { setModal(null); setEditingPLO(null); };

  async function handleSubmit() {
    try {
      if (modal === "plo") {
        if (editingPLO) {
          await updatePLO.mutateAsync({ id: editingPLO.id, code: f("code"), title: f("title"), description: f("description") || undefined });
        } else {
          await createPLO.mutateAsync({ curriculumVersionId: id, code: f("code"), title: f("title"), description: f("description") || undefined });
        }
      } else if (modal === "pi") {
        await createPI.mutateAsync({ ploId: selectedPLOId, code: f("code"), title: f("title"), description: f("description") || undefined });
      } else if (modal === "clo") {
        await createCLO.mutateAsync({ courseVersionId: selectedCVForCLO, code: f("code"), title: f("title"), description: f("description") || undefined });
      }
      closeModal();
    } catch { /* toast */ }
  }

  if (cvLoading) return <div style={{ padding: 24, color: "hsl(var(--muted-foreground))" }}>Loading curriculum…</div>;
  if (!cv) return <div style={{ padding: 24 }}>Curriculum version not found.</div>;

  return (
    <>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <Link href="/obe" className="btn btn-ghost btn-sm" style={{ gap: 6 }}><ArrowLeft size={14} /> Back to Programs</Link>
        </div>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
          <div>
            <div className="page-eyebrow">Curriculum Version</div>
            <h1 className="page-title">{cv.name}</h1>
            <div style={{ display: "flex", gap: 10, marginTop: 6, flexWrap: "wrap" }}>
              <StatusBadge status={cv.status} />
              {cv.cohort && <span className="badge badge-blue">Cohort {cv.cohort}</span>}
              {cv.academicYear && <span className="badge badge-ink">AY {cv.academicYear}</span>}
            </div>
          </div>
          <Link href={`/obe/mapping?cvId=${id}`} className="btn btn-primary">
            <Map size={15} /> Mapping Matrix
          </Link>
        </div>
      </div>

      {/* Two-column layout: PLOs | Course Versions/CLOs */}
      <div style={{ display: "grid", gridTemplateColumns: "minmax(380px, 0.85fr) minmax(360px, 1fr)", gap: 20 }}>

        {/* ── PLO/PI Column ──────────────────────────────────────── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="panel">
            <div className="panel-header">
              <div>
                <div className="section-label">Program Learning Outcomes</div>
                <div className="card-title">PLO / PI Library</div>
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => openModal("plo")}>
                <Plus size={14} /> Add PLO
              </button>
            </div>

            {plosLoading ? (
              <div style={{ padding: 16, color: "hsl(var(--muted-foreground))", fontSize: 13 }}>Loading PLOs…</div>
            ) : plos.length === 0 ? (
              <EmptyState icon="🎯" title="No PLOs yet"
                desc="Program Learning Outcomes define what students achieve by graduation."
                action={<button className="btn btn-primary btn-sm" onClick={() => openModal("plo")}><Plus size={14}/> Add first PLO</button>}
              />
            ) : (
              <div style={{ padding: "8px 0" }}>
                {plos.map((plo) => (
                  <PLORow
                    key={plo.id}
                    plo={plo}
                    cvId={id}
                    expanded={expandedPlo === plo.id}
                    onExpand={() => setExpandedPlo(expandedPlo === plo.id ? null : plo.id)}
                    onEdit={() => { setEditingPLO(plo); setForm({ code: plo.code, title: plo.title, description: plo.description ?? "" }); setModal("plo"); }}
                    onArchive={() => setArchiveTarget({ type: "plo", id: plo.id, name: plo.code })}
                    onAddPI={(ploId) => { setSelectedPLOId(ploId); openModal("pi"); }}
                    onArchivePI={(piId, piCode) => setArchiveTarget({ type: "pi", id: piId, name: piCode })}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Course Versions / CLO Column ───────────────────────── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="panel">
            <div className="panel-header">
              <div>
                <div className="section-label">Course Versions & CLOs</div>
                <div className="card-title">Course Learning Outcomes</div>
              </div>
            </div>

            {courseVersions.length === 0 ? (
              <EmptyState icon="📚" title="No course versions"
                desc="Attach courses to this curriculum version from the Programs page." />
            ) : (
              <div style={{ padding: "8px 0" }}>
                {courseVersions.map((cv_item) => (
                  <CourseVersionRow
                    key={cv_item.id}
                    courseVersionId={cv_item.id}
                    label={`Course Version: ${cv_item.id.slice(0, 8)}…`}
                    onAddCLO={() => { setSelectedCVForCLO(cv_item.id); openModal("clo"); }}
                    onArchiveCLO={(cloId, code) => setArchiveTarget({ type: "clo", id: cloId, name: code })}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Modals ──────────────────────────────────────────────── */}
      <Modal
        open={modal === "plo"}
        onClose={closeModal}
        title={editingPLO ? "Edit PLO" : "Add Program Learning Outcome"}
        subtitle={`Curriculum: ${cv.name}`}
      >
        <FormField label="PLO Code" required hint="e.g. PLO1, PLO2">
          <input className="form-input" placeholder="PLO1" value={f("code")} onChange={(e) => setF("code", e.target.value)} />
        </FormField>
        <FormField label="Title" required>
          <input className="form-input" placeholder="Analyze natural, social, climate, and urban context" value={f("title")} onChange={(e) => setF("title", e.target.value)} />
        </FormField>
        <FormField label="Description">
          <textarea className="form-input form-textarea" placeholder="Detailed description…" value={f("description")} onChange={(e) => setF("description", e.target.value)} />
        </FormField>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={!f("code") || !f("title") || isPending}>
            {isPending ? "Saving…" : editingPLO ? "Update PLO" : "Create PLO"}
          </button>
        </div>
      </Modal>

      <Modal open={modal === "pi"} onClose={closeModal} title="Add Performance Indicator"
        subtitle={`PLO: ${plos.find(p => p.id === selectedPLOId)?.code ?? ""}`}>
        <FormField label="PI Code" required hint="e.g. PI1.1, PI1.2">
          <input className="form-input" placeholder="PI1.1" value={f("code")} onChange={(e) => setF("code", e.target.value)} />
        </FormField>
        <FormField label="Title" required>
          <input className="form-input" placeholder="Collect and interpret site data" value={f("title")} onChange={(e) => setF("title", e.target.value)} />
        </FormField>
        <FormField label="Description">
          <textarea className="form-input form-textarea" value={f("description")} onChange={(e) => setF("description", e.target.value)} />
        </FormField>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={!f("code") || !f("title") || isPending}>
            {isPending ? "Saving…" : "Create PI"}
          </button>
        </div>
      </Modal>

      <Modal open={modal === "clo"} onClose={closeModal} title="Add Course Learning Outcome">
        <FormField label="CLO Code" required hint="e.g. CLO1, CLO2">
          <input className="form-input" placeholder="CLO1" value={f("code")} onChange={(e) => setF("code", e.target.value)} />
        </FormField>
        <FormField label="Title" required>
          <input className="form-input" placeholder="Analyze design brief, users, and site context" value={f("title")} onChange={(e) => setF("title", e.target.value)} />
        </FormField>
        <FormField label="Description">
          <textarea className="form-input form-textarea" value={f("description")} onChange={(e) => setF("description", e.target.value)} />
        </FormField>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <button className="btn btn-secondary" onClick={closeModal}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={!f("code") || !f("title") || isPending}>
            {isPending ? "Saving…" : "Create CLO"}
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!archiveTarget}
        onClose={() => setArchiveTarget(null)}
        title={`Archive ${archiveTarget?.type?.toUpperCase()}`}
        message={`Archive "${archiveTarget?.name}"? Historical evidence and mapping data will be preserved.`}
        confirmLabel="Archive"
        danger
        loading={archivePLO.isPending || archivePI.isPending || archiveCLO.isPending}
        onConfirm={async () => {
          if (!archiveTarget) return;
          if (archiveTarget.type === "plo") await archivePLO.mutateAsync(archiveTarget.id);
          if (archiveTarget.type === "pi")  await archivePI.mutateAsync(archiveTarget.id);
          if (archiveTarget.type === "clo") await archiveCLO.mutateAsync(archiveTarget.id);
          setArchiveTarget(null);
        }}
      />
    </>
  );
}

// ─── PLO Row (expandable with PIs) ───────────────────────────────────────────
function PLORow({ plo, cvId, expanded, onExpand, onEdit, onArchive, onAddPI, onArchivePI }: {
  plo: PLO; cvId: string; expanded: boolean;
  onExpand: () => void; onEdit: () => void; onArchive: () => void;
  onAddPI: (ploId: string) => void;
  onArchivePI: (piId: string, code: string) => void;
}) {
  const { data: pis = [], isLoading } = usePIs(expanded ? plo.id : undefined);

  return (
    <div style={{ borderBottom: "1px solid hsl(var(--border))" }}>
      {/* PLO header */}
      <div
        onClick={onExpand}
        style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "12px 16px", cursor: "pointer",
          background: expanded ? "hsl(var(--primary) / 0.06)" : "transparent",
          transition: "background 0.1s",
        }}
      >
        <span className="outcome-tag clo" style={{ flexShrink: 0, minWidth: 52, textAlign: "center" }}>{plo.code}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13.5, fontWeight: 600 }}>{plo.title}</div>
          {plo.description && <div style={{ fontSize: 12, color: "hsl(var(--muted-foreground))", marginTop: 2 }}>{plo.description}</div>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          <StatusBadge status={plo.status} />
          <button className="btn btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); onEdit(); }}>Edit</button>
          {plo.status === "ACTIVE" && (
            <button className="btn btn-ghost btn-icon" onClick={(e) => { e.stopPropagation(); onArchive(); }} title="Archive">
              <Archive size={13} />
            </button>
          )}
          {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
        </div>
      </div>

      {/* PIs */}
      {expanded && (
        <div style={{ background: "hsl(var(--muted) / 0.3)", padding: "8px 16px 12px 16px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <span className="section-label" style={{ marginBottom: 0 }}>Performance Indicators</span>
            <button className="btn btn-ghost btn-sm" onClick={() => onAddPI(plo.id)} style={{ fontSize: 12 }}>
              <Plus size={13} /> Add PI
            </button>
          </div>
          {isLoading ? (
            <div style={{ fontSize: 12, color: "hsl(var(--muted-foreground))" }}>Loading PIs…</div>
          ) : pis.length === 0 ? (
            <div style={{ fontSize: 12, color: "hsl(var(--muted-foreground))", padding: "6px 0" }}>No performance indicators yet.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {pis.map((pi) => (
                <div key={pi.id} style={{
                  display: "flex", alignItems: "center", gap: 10,
                  background: "hsl(var(--card))", borderRadius: 7,
                  padding: "8px 12px", border: "1px solid hsl(var(--border))",
                }}>
                  <span className="outcome-tag pi" style={{ flexShrink: 0, minWidth: 52, textAlign: "center", fontSize: 11 }}>{pi.code}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{pi.title}</div>
                  </div>
                  <StatusBadge status={pi.status} />
                  {pi.status === "ACTIVE" && (
                    <button className="btn btn-ghost btn-icon" style={{ width: 22, height: 22, padding: 0 }}
                      onClick={() => onArchivePI(pi.id, pi.code)} title="Archive PI">
                      <Archive size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Course Version Row (expandable with CLOs) ────────────────────────────────
function CourseVersionRow({ courseVersionId, label, onAddCLO, onArchiveCLO }: {
  courseVersionId: string; label: string;
  onAddCLO: () => void;
  onArchiveCLO: (id: string, code: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const { data: clos = [], isLoading } = useCLOs(expanded ? courseVersionId : undefined);

  return (
    <div style={{ borderBottom: "1px solid hsl(var(--border))" }}>
      <div
        onClick={() => setExpanded(!expanded)}
        style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 16px", cursor: "pointer" }}
      >
        <span className="badge badge-teal" style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 10 }}>{courseVersionId.slice(0, 8)}</span>
        <span style={{ flex: 1, fontSize: 13.5, fontWeight: 600 }}>{label}</span>
        <button className="btn btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); onAddCLO(); }}>
          <Plus size={13} /> CLO
        </button>
        {expanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
      </div>

      {expanded && (
        <div style={{ padding: "0 16px 12px 16px", background: "hsl(var(--muted) / 0.3)" }}>
          {isLoading ? (
            <div style={{ fontSize: 12, color: "hsl(var(--muted-foreground))" }}>Loading CLOs…</div>
          ) : clos.length === 0 ? (
            <div style={{ fontSize: 12, color: "hsl(var(--muted-foreground))", padding: "8px 0" }}>
              No CLOs yet. <button className="btn btn-ghost btn-sm" onClick={onAddCLO} style={{ fontSize: 12, padding: "2px 6px" }}>Add CLO</button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 6, paddingTop: 8 }}>
              {clos.map((clo) => (
                <div key={clo.id} style={{
                  display: "flex", alignItems: "center", gap: 10,
                  background: "hsl(var(--card))", borderRadius: 7,
                  padding: "8px 12px", border: "1px solid hsl(var(--border))",
                }}>
                  <span className="outcome-tag" style={{ minWidth: 52, textAlign: "center", flexShrink: 0 }}>{clo.code}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{clo.title}</div>
                  </div>
                  <StatusBadge status={clo.status} />
                  {clo.status === "ACTIVE" && (
                    <button className="btn btn-ghost btn-icon" style={{ width: 22, height: 22, padding: 0 }}
                      onClick={() => onArchiveCLO(clo.id, clo.code)} title="Archive CLO">
                      <Archive size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
