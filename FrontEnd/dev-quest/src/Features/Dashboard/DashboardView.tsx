"use client";
import { Suspense, useState } from "react";
import { SideBar } from "./Components/SideBar";
import { HeaderDashboard } from "./Components/HeaderDashboard";
import { HomeDashboardView } from "./Views/HomeDashboardView";
import { CriarRoadmapView } from "./Views/CreateRoadmapView";
import { SelectStackRoadmapView } from "./Views/SelectStackRoadmapView";
import { SelectTechRoadmapView } from "./Views/SelectTechRoadmapView";
import { SelectLevelRoadmapView } from "./Views/SelectLevelRoadmapView";
import { TrackOptionId } from "./Types/CreateRoadmap.Type";
import { StackOptionId } from "./Types/SelectStack.Type";
import { TechItem } from "@/components/TechGrid";
import {
  DEFAULT_PRACTICE_CARDS,
  ExperienceLevelId,
  useUserPreferences,
} from "@/Features/Presentation";

type DashboardView =
  | "home"
  | "criar-roadmap"
  | "escolher-stack"
  | "escolher-linguagem"
  | "calibrar-nivel";

export function DashboardMain() {
  const [activeView, setActiveView] = useState<DashboardView>("home");
  const [selectedTrack, setSelectedTrack] = useState<TrackOptionId>("web");
  const [selectedStack, setSelectedStack] = useState<StackOptionId>("frontend");
  const [selectedTech, setSelectedTech] = useState<TechItem | null>(null);
  const [selectedLevel, setSelectedLevel] =
    useState<ExperienceLevelId>("estagiario");
  const { setPreferences } = useUserPreferences();

  return (
    <main className="flex h-screen overflow-hidden">
      <SideBar />
      <section className="flex h-screen min-w-0 flex-1 flex-col overflow-y-auto px-5">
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
            initialTrack={selectedTrack}
            onBack={() => setActiveView("home")}
            onContinue={(track) => {
              setSelectedTrack(track);
              setActiveView(
                track === "mobile" ? "escolher-linguagem" : "escolher-stack"
              );
            }}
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
            selectedTrack={selectedTrack}
            initialTechId={selectedTech?.id}
            onBack={() =>
              setActiveView(
                selectedTrack === "mobile" ? "criar-roadmap" : "escolher-stack"
              )
            }
            onContinue={(tech) => {
              setSelectedTech(tech);
              setActiveView("calibrar-nivel");
            }}
          />
        )}

        {activeView === "calibrar-nivel" && (
          <SelectLevelRoadmapView
            initialLevel={selectedLevel}
            selectedTechnology={selectedTech?.name}
            onBack={() => setActiveView("escolher-linguagem")}
            onContinue={(level) => {
              setSelectedLevel(level);
              const areaCard =
                DEFAULT_PRACTICE_CARDS.find((card) =>
                  selectedTrack === "mobile"
                    ? card.label.toLowerCase().includes("mobile")
                    : card.label.toLowerCase().includes("web")
                ) || DEFAULT_PRACTICE_CARDS[0];

              setPreferences({
                area: areaCard,
                level,
                stack: selectedTrack === "web" ? selectedStack : undefined,
                language:
                  selectedTech?.name ||
                  (selectedTrack === "mobile" ? "Flutter" : "React"),
                completedAt: new Date().toISOString(),
              });
              setActiveView("home");
            }}
          />
        )}
      </section>
    </main>
  );
}
