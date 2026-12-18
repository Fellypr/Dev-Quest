"use client";
import { Suspense, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "framer-motion";
import { SideBar } from "./Components/SideBar";
import { HeaderDashboard } from "./Components/HeaderDashboard";
import { HomeDashboardView } from "./Views/HomeDashboardView";
import { CriarRoadmapView } from "./Views/CreateRoadmapView";
import { SelectStackRoadmapView } from "./Views/SelectStackRoadmapView";
import { SelectTechRoadmapView } from "./Views/SelectTechRoadmapView";
import { SelectLevelRoadmapView } from "./Views/SelectLevelRoadmapView";
import { MyRoadmapsView } from "./Views/MyRoadmapsView";
import { TrackOptionId } from "./Types/CreateRoadmap.Type";
import { StackOptionId } from "./Types/SelectStack.Type";
import { UserRoadmapItem } from "./Types/RoadmapsList.Type";
import {
  NavigationDirection,
  createStepVariants,
} from "./Constants/motionPresets";
import { TechItem } from "@/components/TechGrid";
import {
  DEFAULT_PRACTICE_CARDS,
  ExperienceLevelId,
  useUserPreferences,
} from "@/Features/Presentation";

type DashboardView =
  | "home"
  | "meus-roadmaps"
  | "criar-roadmap"
  | "escolher-stack"
  | "escolher-linguagem"
  | "calibrar-nivel";

export function DashboardMain() {
  const [activeView, setActiveView] = useState<DashboardView>("home");
  const [direction, setDirection] = useState<NavigationDirection>(1);
  const [selectedTrack, setSelectedTrack] = useState<TrackOptionId>("web");
  const [selectedStack, setSelectedStack] = useState<StackOptionId>("frontend");
  const [selectedTech, setSelectedTech] = useState<TechItem | null>(null);
  const [selectedLevel, setSelectedLevel] =
    useState<ExperienceLevelId>("estagiario");
  const { setPreferences } = useUserPreferences();
  const shouldReduceMotion = Boolean(useReducedMotion());
  const stepVariants = createStepVariants(shouldReduceMotion);

  const navigateTo = (
    nextView: DashboardView,
    navDirection: NavigationDirection = 1
  ) => {
    setDirection(navDirection);
    setActiveView(nextView);
  };

  const handleContinueRoadmap = (_roadmap: UserRoadmapItem) => {
    void _roadmap;
    // Preparado para futura navegação à tela de estudo/lições do roadmap selecionado.
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="flex h-screen overflow-hidden">
        <SideBar
          activeSection={activeView === "meus-roadmaps" ? "roadmaps" : "home"}
          onNavigate={(section) =>
            navigateTo(
              section === "roadmaps" ? "meus-roadmaps" : "home",
              section === "roadmaps" ? 1 : -1
            )
          }
        />
        <section className="flex h-screen min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto px-5">
          <HeaderDashboard />

          <AnimatePresence mode="wait" initial={false} custom={direction}>
            {activeView === "home" && (
              <motion.div
                key="home"
                custom={direction}
                variants={stepVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="flex flex-1 flex-col"
              >
                <Suspense
                  fallback={
                    <div className="p-8 text-body-md text-fg-secondary">
                      Carregando trilhas...
                    </div>
                  }
                >
                  <HomeDashboardView
                    onCreateRoadmap={() => navigateTo("criar-roadmap", 1)}
                  />
                </Suspense>
              </motion.div>
            )}

            {activeView === "meus-roadmaps" && (
              <motion.div
                key="meus-roadmaps"
                custom={direction}
                variants={stepVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="flex flex-1 flex-col"
              >
                <MyRoadmapsView
                  onCreateRoadmap={() => navigateTo("criar-roadmap", 1)}
                  onContinueRoadmap={handleContinueRoadmap}
                />
              </motion.div>
            )}

            {activeView === "criar-roadmap" && (
              <motion.div
                key="criar-roadmap"
                custom={direction}
                variants={stepVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="flex flex-1 flex-col"
              >
                <CriarRoadmapView
                  initialTrack={selectedTrack}
                  onBack={() => navigateTo("home", -1)}
                  onContinue={(track) => {
                    setSelectedTrack(track);
                    navigateTo(
                      track === "mobile"
                        ? "escolher-linguagem"
                        : "escolher-stack",
                      1
                    );
                  }}
                />
              </motion.div>
            )}

            {activeView === "escolher-stack" && (
              <motion.div
                key="escolher-stack"
                custom={direction}
                variants={stepVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="flex flex-1 flex-col"
              >
                <SelectStackRoadmapView
                  initialStack={selectedStack}
                  onBack={() => navigateTo("criar-roadmap", -1)}
                  onContinue={(stack) => {
                    setSelectedStack(stack);
                    navigateTo("escolher-linguagem", 1);
                  }}
                />
              </motion.div>
            )}

            {activeView === "escolher-linguagem" && (
              <motion.div
                key="escolher-linguagem"
                custom={direction}
                variants={stepVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="flex flex-1 flex-col"
              >
                <SelectTechRoadmapView
                  selectedStack={selectedStack}
                  selectedTrack={selectedTrack}
                  initialTechId={selectedTech?.id}
                  onBack={() =>
                    navigateTo(
                      selectedTrack === "mobile"
                        ? "criar-roadmap"
                        : "escolher-stack",
                      -1
                    )
                  }
                  onContinue={(tech) => {
                    setSelectedTech(tech);
                    navigateTo("calibrar-nivel", 1);
                  }}
                />
              </motion.div>
            )}

            {activeView === "calibrar-nivel" && (
              <motion.div
                key="calibrar-nivel"
                custom={direction}
                variants={stepVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="flex flex-1 flex-col"
              >
                <SelectLevelRoadmapView
                  initialLevel={selectedLevel}
                  selectedTechnology={selectedTech?.name}
                  onBack={() => navigateTo("escolher-linguagem", -1)}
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
                      stack:
                        selectedTrack === "web" ? selectedStack : undefined,
                      language:
                        selectedTech?.name ||
                        (selectedTrack === "mobile" ? "Flutter" : "React"),
                      completedAt: new Date().toISOString(),
                    });
                    navigateTo("home", 1);
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>
    </MotionConfig>
  );
}
