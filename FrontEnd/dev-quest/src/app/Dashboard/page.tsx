import { Suspense } from "react";
import { DashboardMain } from "@/Features/Dashboard";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen w-full items-center justify-center bg-canvas text-fg-primary">
          <div className="flex flex-col items-center gap-3">
            <div className="size-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
            <p className="text-body-md text-fg-muted">Carregando Dashboard...</p>
          </div>
        </div>
      }
    >
      <DashboardMain />
    </Suspense>
  );
}