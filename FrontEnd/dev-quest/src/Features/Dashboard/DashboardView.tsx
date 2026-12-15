"use client";
import { Suspense, useState } from "react";
import { SideBar } from "./Components/SideBar";
import { HeaderDashboard } from "./Components/HeaderDashboard";
import { HomeDashboardView } from "./Views/HomeDashboardView";
import { CriarRoadmapView } from "./Views/CreateRoadmapView";
import { SelectStackRoadmapView } from "./Views/SelectStackRoadmapView";
import { SelectTechRoadmapView } from "./Views/SelectTechRoadmapView";
import { StackOptionId } from "./Types/SelectStack.Type";

type DashboardView = "home" | "criar-roadmap" | "escolher-stack" | "escolher-linguagem";

export function DashboardMain() {
  const [activeView, setActiveView] = useState<DashboardView>("home");
  const [selectedStack, setSelectedStack] = useState<StackOptionId>("frontend");

  return (
    <main className="flex">
      <SideBar />
      <section className="w-full pl-5 pr-5">
        <HeaderDashboard />

        {activeView === "home" && (
          <Suspense fallback={<div className="p-8 text-body-md text-fg-secondary">Carregando trilhas...</div>}>
            <HomeDashboardView
              onCreateRoadmap={() => setActiveView("criar-roadmap")}
            />
          </Suspense>
        )}

        {activeView === "criar-roadmap" && (
          <CriarRoadmapView
            onBack={() => setActiveView("home")}
            onContinue={() => setActiveView("escolher-stack")}
          />
        )}

        {activeView === "escolher-stack" && (
          <SelectStackRoadmapView
            initialStack={selectedStack}
            onBack={() => setActiveView("criar-roadmap")}
            onContinue={(stack) => {
              setSelectedStack(stack);
              setActiveView("escolher-linguagem");
            }}
          />
        )}

        {activeView === "escolher-linguagem" && (
          <SelectTechRoadmapView
            selectedStack={selectedStack}
            onBack={() => setActiveView("escolher-stack")}
            onContinue={(tech) => {
              console.log("Selected tech:", tech);
            }}
          />
        )}
      </section>
    </main>
  );
}
