import { Suspense } from "react";

export default function MappingLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div style={{ padding: 24, color: "hsl(var(--muted-foreground))" }}>Loading matrix…</div>}>
      {children}
    </Suspense>
  );
}
