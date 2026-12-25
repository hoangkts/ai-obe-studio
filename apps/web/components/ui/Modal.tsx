"use client";
import { useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
}

export function Modal({ open, onClose, title, subtitle, children, size = "md" }: ModalProps) {
  if (!open) return null;
  const widths = { sm: 420, md: 560, lg: 720 };
  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 200,
        background: "rgba(0,0,0,0.45)", backdropFilter: "blur(3px)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        background: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
        borderRadius: 14, width: "100%", maxWidth: widths[size],
        boxShadow: "0 24px 64px rgba(0,0,0,0.2)", animation: "fadeIn 0.18s ease-out",
      }}>
        <div style={{
          padding: "20px 24px 16px", borderBottom: "1px solid hsl(var(--border))",
          display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12,
        }}>
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>{title}</h2>
            {subtitle && <p style={{ fontSize: 13, color: "hsl(var(--muted-foreground))", marginTop: 3, marginBottom: 0 }}>{subtitle}</p>}
          </div>
          <button onClick={onClose} className="btn btn-ghost btn-icon" style={{ flexShrink: 0 }}>
            <X size={16} />
          </button>
        </div>
        <div style={{ padding: "20px 24px 24px" }}>{children}</div>
      </div>
    </div>
  );
}

// ─── FormField ──────────────────────────────────────────────────────────────
interface FieldProps {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

export function FormField({ label, required, error, hint, children }: FieldProps) {
  return (
    <div className="form-group" style={{ marginBottom: 16 }}>
      <label className="form-label">
        {label}{required && <span style={{ color: "hsl(var(--destructive))", marginLeft: 3 }}>*</span>}
      </label>
      {children}
      {hint && !error && <span className="form-hint">{hint}</span>}
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}

// ─── StatusBadge ────────────────────────────────────────────────────────────
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    ACTIVE: "badge-green", ARCHIVED: "badge-rose",
    SUPERSEDED: "badge-gold", INACTIVE: "badge-ink",
  };
  return <span className={cn("badge", map[status] ?? "badge-muted")}>{status}</span>;
}

// ─── EmptyState ─────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, desc, action }: {
  icon?: string; title: string; desc?: string; action?: React.ReactNode;
}) {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      padding: "48px 24px", gap: 12, textAlign: "center",
    }}>
      {icon && <div style={{ fontSize: 36, marginBottom: 4 }}>{icon}</div>}
      <div style={{ fontSize: 15, fontWeight: 700 }}>{title}</div>
      {desc && <div style={{ fontSize: 13, color: "hsl(var(--muted-foreground))", maxWidth: 320 }}>{desc}</div>}
      {action && <div style={{ marginTop: 8 }}>{action}</div>}
    </div>
  );
}

// ─── LoadingRows ─────────────────────────────────────────────────────────────
export function LoadingRows({ cols = 4, rows = 5 }: { cols?: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i}>
          {Array.from({ length: cols }).map((_, j) => (
            <td key={j} style={{ padding: "12px 16px" }}>
              <div style={{
                height: 14, borderRadius: 6,
                background: "hsl(var(--muted))",
                width: j === 0 ? "60%" : j === cols - 1 ? "40%" : "80%",
                animation: "pulse 1.5s ease-in-out infinite",
              }} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

// ─── ConfirmDialog ────────────────────────────────────────────────────────────
interface ConfirmProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = "Confirm", danger, loading }: ConfirmProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <p style={{ fontSize: 13.5, color: "hsl(var(--muted-foreground))", marginBottom: 20 }}>{message}</p>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button
          className={`btn ${danger ? "btn-danger" : "btn-primary"}`}
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? "Processing…" : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
