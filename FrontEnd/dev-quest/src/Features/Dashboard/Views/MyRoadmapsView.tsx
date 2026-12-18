"use client";

import { Map, Plus } from "lucide-react";
import { useUserRoadmaps } from "../Hooks/useUserRoadmaps";
import { MyRoadmapsViewProps } from "../Types/RoadmapsList.Type";
import { RoadmapListItemCard } from "../Components/RoadmapListItemCard";
import { RoadmapTrailPanel } from "../Components/RoadmapTrailPanel";

export function MyRoadmapsView({
  onContinueRoadmap,
  onCreateRoadmap,
}: MyRoadmapsViewProps) {
  const { roadmaps, selectedRoadmapId, selectedRoadmap, selectRoadmap } =
    useUserRoadmaps();

  return (
    <section
      aria-labelledby="my-roadmaps-heading"
      className="flex w-full flex-1 flex-col gap-5 pb-8 pt-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1
          id="my-roadmaps-heading"
          className="text-h3 font-bold text-fg-primary"
        >
          Seus roadmaps
        </h1>
      </div>

      {roadmaps.length === 0 || !selectedRoadmap ? (
        <div className="card flex flex-col items-center justify-center gap-4 px-6 py-12 text-center">
          <div className="flex size-12 items-center justify-center rounded-lg border border-border-subtle bg-surface-elevated text-primary-300">
            <Map className="size-6" aria-hidden="true" />
          </div>

          <div className="flex max-w-md flex-col gap-1">
            <h2 className="text-h4 text-fg-primary">
              Você ainda não possui roadmaps ativos
            </h2>
            <p className="text-body-sm text-fg-secondary">
              Crie sua primeira trilha personalizada para acompanhar etapas,
              desafios práticos e conquistas por tecnologia.
            </p>
          </div>

          {onCreateRoadmap && (
            <button
              type="button"
              onClick={onCreateRoadmap}
              className="btn btn-brand mt-1 h-11 gap-2 px-5"
            >
              <Plus className="size-4 shrink-0" aria-hidden="true" />
              <span>Criar novo roadmap</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid w-full grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(360px,1fr)]">
          {/* Coluna Esquerda: Lista de Roadmaps */}
          <div className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface/60 p-3.5 sm:p-4">
            {roadmaps.map((roadmap) => (
              <RoadmapListItemCard
                key={roadmap.id}
                roadmap={roadmap}
                isSelected={roadmap.id === selectedRoadmapId}
                onSelect={selectRoadmap}
                onContinue={onContinueRoadmap}
              />
            ))}
          </div>

          {/* Coluna Direita: Painel de Progresso da Trilha */}
          <div className="xl:sticky xl:top-4">
            <RoadmapTrailPanel
              roadmap={selectedRoadmap}
              onContinue={onContinueRoadmap}
            />
          </div>
        </div>
      )}
    </section>
  );
}

export default MyRoadmapsView;
