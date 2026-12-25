"use client";
import { useState, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Info, Loader2 } from "lucide-react";
import Link from "next/link";
import {
  usePLOs, usePIs, useCourseVersions, useCLOs,
  useCLOPLOMappings, useCreateCLOPLOMapping, useArchiveCLOPLOMapping,
  useCLOPIMappings, useCreateCLOPIMapping, useArchiveCLOPIMapping,
  useCurriculumVersions, usePrograms,
} from "@/lib/hooks/useOBE";
import { EmptyState } from "@/components/ui/Modal";
import type { CLO, PLO, PI, CLOPLOMapping, CLOPIMapping } from "@/types/obe";

type MapMode = "plo" | "pi";

export default function MappingMatrix() {
  const searchParams = useSearchParams();
  const cvId = searchParams.get("cvId") ?? "";

  const [mapMode, setMapMode] = useState<MapMode>("plo");
  const [expandedPLO, setExpandedPLO] = useState<string | null>(null);
  const [toggleLoading, setToggleLoading] = useState<string | null>(null); // "cloId-targetId"

  // ── Data ──────────────────────────────────────────────────────────────
  const { data: plos = [] }          = usePLOs(cvId);
  const { data: courseVersions = [] } = useCourseVersions({ curriculumVersionId: cvId });

  // Load all CLOs for all course versions
  const allCVIds = courseVersions.map((cv) => cv.id);

  // Load all CLO-PLO and CLO-PI mappings for this CV's CLOs  
  const { data: cloPloMappings = [] } = useCLOPLOMappings(cvId ? {} : undefined);
  const { data: cloPiMappings = [] }  = useCLOPIMappings(cvId ? {} : undefined);

  const createCloPlo = useCreateCLOPLOMapping();
  const archiveCloPlo = useArchiveCLOPLOMapping();
  const createCloPi  = useCreateCLOPIMapping();
  const archiveCloPi = useArchiveCLOPIMapping();

  // ── Toggle mapping cell ────────────────────────────────────────────────
  const toggleCloPlo = useCallback(async (cloId: string, ploId: string, existingMap?: CLOPLOMapping) => {
    const key = `${cloId}-${ploId}`;
    setToggleLoading(key);
    try {
      if (existingMap) {
        await archiveCloPlo.mutateAsync(existingMap.id);
      } else {
        await createCloPlo.mutateAsync({ cloId, ploId });
      }
    } finally { setToggleLoading(null); }
  }, [createCloPlo, archiveCloPlo]);

  const toggleCloPi = useCallback(async (cloId: string, piId: string, existingMap?: CLOPIMapping) => {
    const key = `${cloId}-${piId}`;
    setToggleLoading(key);
    try {
      if (existingMap) {
        await archiveCloPi.mutateAsync(existingMap.id);
      } else {
        await createCloPi.mutateAsync({ cloId, piId });
      }
    } finally { setToggleLoading(null); }
  }, [createCloPi, archiveCloPi]);

  // ── Helpers ────────────────────────────────────────────────────────────
  const getCloPloMap = (cloId: string, ploId: string) =>
    cloPloMappings.find((m) => m.cloId === cloId && m.ploId === ploId && m.status === "ACTIVE");
  const getCloPiMap = (cloId: string, piId: string) =>
    cloPiMappings.find((m) => m.cloId === cloId && m.piId === piId && m.status === "ACTIVE");

  const noCV = !cvId;
  const noPLOs = plos.length === 0;

  return (
    <>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <Link href="/obe" className="btn btn-ghost btn-sm" style={{ gap: 6 }}>
            <ArrowLeft size={14} /> Back to Programs
          </Link>
          {cvId && (
            <Link href={`/obe/curriculum/${cvId}`} className="btn btn-ghost btn-sm" style={{ gap: 6 }}>
              PLO/CLO Editor
            </Link>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
          <div>
            <div className="page-eyebrow">OBE Core</div>
            <h1 className="page-title">Mapping Matrix</h1>
            <p className="page-subtitle">Click cells to map CLOs ↔ PLOs/PIs. Each ✓ means the CLO contributes to that outcome.</p>
          </div>
          {/* Mode toggle */}
          <div style={{ display: "flex", background: "hsl(var(--muted))", borderRadius: 8, padding: 3, gap: 2, flexShrink: 0 }}>
            {(["plo", "pi"] as MapMode[]).map((m) => (
              <button key={m} onClick={() => setMapMode(m)} style={{
                padding: "6px 18px", borderRadius: 6, border: "none", cursor: "pointer",
                background: mapMode === m ? "hsl(var(--card))" : "transparent",
                color: mapMode === m ? "hsl(var(--foreground))" : "hsl(var(--muted-foreground))",
                fontWeight: mapMode === m ? 700 : 500, fontSize: 13,
                boxShadow: mapMode === m ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                transition: "all 0.15s",
              }}>
                CLO × {m.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* AI Advisory Banner */}
      <div className="ai-advisory-banner" style={{ marginBottom: 20 }}>
        <Info size={15} />
        <span>
          Mapping must belong to the same <strong>Curriculum Version</strong>. Archived mappings are retained for historical traceability. Select a curriculum version from the Programs page, then use the link above.
        </span>
      </div>

      {/* No CV selected state */}
      {noCV ? (
        <CVSelector />
      ) : noPLOs ? (
        <EmptyState icon="🎯" title="No PLOs in this curriculum"
          desc="Add PLOs first via the Curriculum Editor."
          action={<Link href={`/obe/curriculum/${cvId}`} className="btn btn-primary">Open PLO Editor</Link>}
        />
      ) : (
        <MappingGrid
          cvId={cvId}
          plos={plos}
          courseVersionIds={allCVIds}
          mapMode={mapMode}
          expandedPLO={expandedPLO}
          onExpandPLO={(id) => setExpandedPLO(expandedPLO === id ? null : id)}
          toggleLoading={toggleLoading}
          getCloPloMap={getCloPloMap}
          getCloPiMap={getCloPiMap}
          onToggleCloPlo={toggleCloPlo}
          onToggleCloPi={toggleCloPi}
        />
      )}
    </>
  );
}

// ─── CV Selector ─────────────────────────────────────────────────────────────
function CVSelector() {
  const { data: programs = [] } = usePrograms();
  const [selectedProg, setSelectedProg] = useState("");
  const { data: cvs = [] } = useCurriculumVersions(selectedProg);

  return (
    <div className="panel" style={{ maxWidth: 560 }}>
      <div className="panel-header">
        <div className="card-title">Select Curriculum Version</div>
      </div>
      <div className="panel-body">
        <div className="form-group" style={{ marginBottom: 16 }}>
          <label className="form-label">Program</label>
          <select className="form-input form-select" value={selectedProg} onChange={(e) => setSelectedProg(e.target.value)}>
            <option value="">— Select program —</option>
            {programs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
        {selectedProg && cvs.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {cvs.map((cv) => (
              <Link key={cv.id} href={`/obe/mapping?cvId=${cv.id}`}
                className="btn btn-secondary" style={{ justifyContent: "space-between" }}>
                <span>{cv.name}</span>
                <span className="badge badge-teal">{cv.status}</span>
              </Link>
            ))}
          </div>
        )}
        {selectedProg && cvs.length === 0 && (
          <p style={{ fontSize: 13, color: "hsl(var(--muted-foreground))" }}>No curriculum versions for this program.</p>
        )}
      </div>
    </div>
  );
}

// ─── Main Mapping Grid ────────────────────────────────────────────────────────
interface MappingGridProps {
  cvId: string;
  plos: PLO[];
  courseVersionIds: string[];
  mapMode: MapMode;
  expandedPLO: string | null;
  onExpandPLO: (id: string) => void;
  toggleLoading: string | null;
  getCloPloMap: (cloId: string, ploId: string) => CLOPLOMapping | undefined;
  getCloPiMap: (cloId: string, piId: string) => CLOPIMapping | undefined;
  onToggleCloPlo: (cloId: string, ploId: string, existing?: CLOPLOMapping) => Promise<void>;
  onToggleCloPi: (cloId: string, piId: string, existing?: CLOPIMapping) => Promise<void>;
}

function MappingGrid({
  cvId, plos, courseVersionIds, mapMode,
  expandedPLO, onExpandPLO,
  toggleLoading, getCloPloMap, getCloPiMap,
  onToggleCloPlo, onToggleCloPi,
}: MappingGridProps) {

  if (courseVersionIds.length === 0) {
    return <EmptyState icon="📚" title="No course versions in this curriculum"
      desc="Attach courses to this curriculum version first." />;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {courseVersionIds.map((cvItemId) => (
        <CourseVersionMatrix
          key={cvItemId}
          courseVersionId={cvItemId}
          plos={plos}
          mapMode={mapMode}
          expandedPLO={expandedPLO}
          onExpandPLO={onExpandPLO}
          toggleLoading={toggleLoading}
          getCloPloMap={getCloPloMap}
          getCloPiMap={getCloPiMap}
          onToggleCloPlo={onToggleCloPlo}
          onToggleCloPi={onToggleCloPi}
        />
      ))}
    </div>
  );
}

// ─── Per-Course-Version matrix ─────────────────────────────────────────────────
function CourseVersionMatrix({
  courseVersionId, plos, mapMode, expandedPLO, onExpandPLO,
  toggleLoading, getCloPloMap, getCloPiMap, onToggleCloPlo, onToggleCloPi,
}: Omit<MappingGridProps, "cvId" | "courseVersionIds"> & { courseVersionId: string }) {
  const { data: clos = [], isLoading } = useCLOs(courseVersionId);

  // Columns: PLOs (mode=plo) or PIs grouped by PLO (mode=pi)
  const columns: Array<{ id: string; code: string; type: "plo" | "pi"; parentId?: string }> = [];

  if (mapMode === "plo") {
    plos.filter(p => p.status === "ACTIVE").forEach((plo) => {
      columns.push({ id: plo.id, code: plo.code, type: "plo" });
    });
  }

  if (isLoading) return (
    <div className="panel">
      <div className="panel-body" style={{ display: "flex", gap: 8, alignItems: "center", color: "hsl(var(--muted-foreground))", fontSize: 13 }}>
        <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> Loading CLOs…
      </div>
    </div>
  );

  if (clos.length === 0) return null;

  const activeCLOs = clos.filter(c => c.status === "ACTIVE");

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <div className="section-label">Course Version</div>
          <div className="card-title" style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 13 }}>
            {courseVersionId}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span className="badge badge-ink">{activeCLOs.length} CLOs</span>
          <span className="badge badge-violet">{plos.length} PLOs</span>
        </div>
      </div>
      <div style={{ overflowX: "auto", padding: "0 4px 4px" }}>
        {mapMode === "plo" ? (
          <PLOMappingTable
            clos={activeCLOs} plos={plos.filter(p => p.status === "ACTIVE")}
            toggleLoading={toggleLoading}
            getMap={getCloPloMap}
            onToggle={onToggleCloPlo}
          />
        ) : (
          <PIExpandedMatrix
            clos={activeCLOs} plos={plos.filter(p => p.status === "ACTIVE")}
            expandedPLO={expandedPLO} onExpandPLO={onExpandPLO}
            toggleLoading={toggleLoading}
            getMap={getCloPiMap}
            onToggle={onToggleCloPi}
          />
        )}
      </div>
    </div>
  );
}

// ─── CLO × PLO table ─────────────────────────────────────────────────────────
function PLOMappingTable({ clos, plos, toggleLoading, getMap, onToggle }: {
  clos: CLO[]; plos: PLO[];
  toggleLoading: string | null;
  getMap: (cloId: string, ploId: string) => CLOPLOMapping | undefined;
  onToggle: (cloId: string, ploId: string, existing?: CLOPLOMapping) => Promise<void>;
}) {
  // Count mappings per PLO and CLO for header badges
  const ploCount = (ploId: string) => clos.filter(c => getMap(c.id, ploId)).length;
  const cloCount = (cloId: string) => plos.filter(p => getMap(cloId, p.id)).length;

  return (
    <table style={{ borderCollapse: "separate", borderSpacing: 0, minWidth: "100%", fontSize: 12 }}>
      <thead>
        <tr>
          {/* CLO label column */}
          <th style={{ padding: "10px 16px", textAlign: "left", background: "hsl(var(--muted))", borderRadius: "8px 0 0 0", whiteSpace: "nowrap", minWidth: 200, fontWeight: 700, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", color: "hsl(var(--muted-foreground))" }}>
            CLO \ PLO
          </th>
          {plos.map((plo, i) => (
            <th key={plo.id} style={{
              padding: "10px 8px", textAlign: "center", background: "hsl(var(--muted))",
              borderRadius: i === plos.length - 1 ? "0 8px 0 0" : undefined,
              minWidth: 72,
            }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                <span className="outcome-tag clo" style={{ fontSize: 10.5, padding: "2px 7px" }}>{plo.code}</span>
                <span style={{ fontSize: 10, color: "hsl(var(--muted-foreground))", fontWeight: 500 }}>{ploCount(plo.id)}/{clos.length}</span>
              </div>
            </th>
          ))}
          <th style={{ padding: "10px 12px", textAlign: "center", background: "hsl(var(--muted))", borderRadius: "0 8px 0 0", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.05em", color: "hsl(var(--muted-foreground))", fontWeight: 700, whiteSpace: "nowrap" }}>
            Total
          </th>
        </tr>
      </thead>
      <tbody>
        {clos.map((clo, ri) => (
          <tr key={clo.id} style={{ background: ri % 2 === 0 ? "transparent" : "hsl(var(--muted) / 0.25)" }}>
            <td style={{ padding: "10px 16px", borderBottom: "1px solid hsl(var(--border))", whiteSpace: "nowrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span className="outcome-tag" style={{ fontSize: 10.5, padding: "2px 7px", minWidth: 44, textAlign: "center" }}>{clo.code}</span>
                <span style={{ fontSize: 12.5, color: "hsl(var(--foreground))", maxWidth: 240, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={clo.title}>{clo.title}</span>
              </div>
            </td>
            {plos.map((plo) => {
              const existing = getMap(clo.id, plo.id);
              const mapped = !!existing;
              const key = `${clo.id}-${plo.id}`;
              const loading = toggleLoading === key;
              return (
                <td key={plo.id} style={{ padding: "8px", textAlign: "center", borderBottom: "1px solid hsl(var(--border))" }}>
                  <MappingCell
                    mapped={mapped}
                    loading={loading}
                    onClick={() => onToggle(clo.id, plo.id, existing)}
                    label={`${clo.code} → ${plo.code}`}
                  />
                </td>
              );
            })}
            <td style={{ padding: "8px 12px", textAlign: "center", borderBottom: "1px solid hsl(var(--border))" }}>
              <span style={{
                display: "inline-flex", alignItems: "center", justifyContent: "center",
                width: 26, height: 26, borderRadius: "50%", fontSize: 12, fontWeight: 800,
                background: cloCount(clo.id) > 0 ? "hsl(168 47% 28% / 0.15)" : "hsl(var(--muted))",
                color: cloCount(clo.id) > 0 ? "hsl(168 47% 28%)" : "hsl(var(--muted-foreground))",
              }}>{cloCount(clo.id)}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ─── CLO × PI Expanded Matrix ─────────────────────────────────────────────────
function PIExpandedMatrix({ clos, plos, expandedPLO, onExpandPLO, toggleLoading, getMap, onToggle }: {
  clos: CLO[]; plos: PLO[];
  expandedPLO: string | null; onExpandPLO: (id: string) => void;
  toggleLoading: string | null;
  getMap: (cloId: string, piId: string) => CLOPIMapping | undefined;
  onToggle: (cloId: string, piId: string, existing?: CLOPIMapping) => Promise<void>;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {plos.map((plo) => (
        <PIGroupTable
          key={plo.id}
          plo={plo}
          clos={clos}
          expanded={expandedPLO === plo.id}
          onExpand={() => onExpandPLO(plo.id)}
          toggleLoading={toggleLoading}
          getMap={getMap}
          onToggle={onToggle}
        />
      ))}
    </div>
  );
}

function PIGroupTable({ plo, clos, expanded, onExpand, toggleLoading, getMap, onToggle }: {
  plo: PLO; clos: CLO[]; expanded: boolean; onExpand: () => void;
  toggleLoading: string | null;
  getMap: (cloId: string, piId: string) => CLOPIMapping | undefined;
  onToggle: (cloId: string, piId: string, existing?: CLOPIMapping) => Promise<void>;
}) {
  const { data: pis = [] } = usePIs(expanded ? plo.id : undefined);
  const activePIs = pis.filter(p => p.status === "ACTIVE");

  return (
    <div style={{ border: "1px solid hsl(var(--border))", borderRadius: 8, overflow: "hidden" }}>
      {/* PLO header */}
      <div
        onClick={onExpand}
        style={{
          display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
          cursor: "pointer", background: expanded ? "hsl(var(--primary) / 0.07)" : "hsl(var(--muted) / 0.5)",
          transition: "background 0.15s",
        }}
      >
        <span className="outcome-tag clo" style={{ fontSize: 11 }}>{plo.code}</span>
        <span style={{ flex: 1, fontSize: 13.5, fontWeight: 600 }}>{plo.title}</span>
        <span style={{ fontSize: 11, color: "hsl(var(--muted-foreground))" }}>{expanded ? "▲ Collapse" : "▼ Expand PIs"}</span>
      </div>

      {/* PI Columns */}
      {expanded && (
        activePIs.length === 0 ? (
          <div style={{ padding: "12px 16px", fontSize: 12.5, color: "hsl(var(--muted-foreground))" }}>
            No active PIs in this PLO. Add PIs in the Curriculum Editor.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ borderCollapse: "separate", borderSpacing: 0, minWidth: "100%", fontSize: 12 }}>
              <thead>
                <tr>
                  <th style={{ padding: "8px 16px", textAlign: "left", background: "hsl(var(--muted))", fontWeight: 700, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", color: "hsl(var(--muted-foreground))", minWidth: 200 }}>CLO \ PI</th>
                  {activePIs.map((pi) => (
                    <th key={pi.id} style={{ padding: "8px 8px", textAlign: "center", background: "hsl(var(--muted))", minWidth: 72 }}>
                      <span className="outcome-tag pi" style={{ fontSize: 10, padding: "2px 6px" }}>{pi.code}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {clos.map((clo, ri) => (
                  <tr key={clo.id} style={{ background: ri % 2 === 0 ? "transparent" : "hsl(var(--muted) / 0.25)" }}>
                    <td style={{ padding: "8px 16px", borderBottom: "1px solid hsl(var(--border))", whiteSpace: "nowrap" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span className="outcome-tag" style={{ fontSize: 10.5, padding: "2px 7px", minWidth: 44, textAlign: "center" }}>{clo.code}</span>
                        <span style={{ fontSize: 12, maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={clo.title}>{clo.title}</span>
                      </div>
                    </td>
                    {activePIs.map((pi) => {
                      const existing = getMap(clo.id, pi.id);
                      const mapped = !!existing;
                      const key = `${clo.id}-${pi.id}`;
                      const loading = toggleLoading === key;
                      return (
                        <td key={pi.id} style={{ padding: "6px 8px", textAlign: "center", borderBottom: "1px solid hsl(var(--border))" }}>
                          <MappingCell mapped={mapped} loading={loading}
                            onClick={() => onToggle(clo.id, pi.id, existing)}
                            label={`${clo.code} → ${pi.code}`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
}

// ─── Single Mapping Cell ──────────────────────────────────────────────────────
function MappingCell({ mapped, loading, onClick, label }: {
  mapped: boolean; loading: boolean; onClick: () => void; label: string;
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      disabled={loading}
      style={{
        width: 44, height: 44, borderRadius: 8, cursor: loading ? "wait" : "pointer",
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        background: mapped ? "hsl(168 47% 28% / 0.15)" : "hsl(var(--muted))",
        boxShadow: mapped ? "inset 0 0 0 2px hsl(168 47% 28% / 0.5)" : "inset 0 0 0 2px transparent",
        color: mapped ? "hsl(168 47% 28%)" : "hsl(var(--muted-foreground))",
        fontWeight: 800, fontSize: 16, border: "none",
        transition: "all 0.15s ease",
        outline: "none",
      }}
      onMouseEnter={(e) => {
        if (!mapped) (e.currentTarget as HTMLButtonElement).style.background = "hsl(168 47% 28% / 0.08)";
        (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.08)";
      }}
      onMouseLeave={(e) => {
        if (!mapped) (e.currentTarget as HTMLButtonElement).style.background = "hsl(var(--muted))";
        (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)";
      }}
    >
      {loading ? (
        <Loader2 size={16} style={{ animation: "spin 0.8s linear infinite" }} />
      ) : mapped ? "✓" : ""}
    </button>
  );
}
