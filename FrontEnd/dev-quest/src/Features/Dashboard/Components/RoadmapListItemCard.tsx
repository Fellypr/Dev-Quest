"use client";

import { ArrowRight } from "lucide-react";
import {
  RoadmapBadgeTone,
  UserRoadmapItem,
} from "../Types/RoadmapsList.Type";

interface RoadmapListItemCardProps {
  roadmap: UserRoadmapItem;
  isSelected: boolean;
  onSelect: (roadmapId: string) => void;
  onContinue?: (roadmap: UserRoadmapItem) => void;
}

const BADGE_TONE_CLASSES: Record<RoadmapBadgeTone, string> = {
  yellow: "border-warning-500/40 bg-warning-400 text-canvas",
  purple: "border-primary-400/50 bg-primary-600 text-on-primary",
  cyan: "border-accent-500/50 bg-accent-400 text-canvas",
  emerald: "border-success-400/40 bg-success-500 text-canvas",
};

export function RoadmapListItemCard({
  roadmap,
  isSelected,
  onSelect,
  onContinue,
}: RoadmapListItemCardProps) {
  const badgeClasses = BADGE_TONE_CLASSES[roadmap.badgeTone];

  return (
    <article
      className={`flex w-full flex-col gap-4 rounded-md border p-4 transition-all duration-200 sm:flex-row sm:items-center sm:justify-between ${
        isSelected
          ? "border-selected bg-surface-elevated shadow-glow-sm ring-1 ring-selected/30"
          : "border-border-subtle bg-surface hover:border-border-strong hover:bg-surface-hover"
      }`}
    >
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={() => onSelect(roadmap.id)}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
      >
        {/* Badge da Tecnologia */}
        <div
          className={`flex size-13 shrink-0 items-center justify-center rounded-md border text-h4 font-bold tracking-tight ${badgeClasses}`}
        >
          {roadmap.shortLabel}
        </div>

        {/* Divisor Vertical */}
        <div
          className="hidden h-20 w-px shrink-0 bg-border-subtle sm:block"
          aria-hidden="true"
        />

        {/* Conteúdo da Próxima Etapa e Progresso */}
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="text-caption font-semibold text-accent-400">
            Próxima etapa
          </span>

          <h2 className="truncate text-body-md font-bold text-fg-primary">
            {roadmap.nextStepTitle}
          </h2>

          <p className="line-clamp-2 text-caption text-fg-secondary">
            {roadmap.nextStepDescription}
          </p>

          <div className="mt-1 flex w-full max-w-64 items-center gap-3">
            <div
              role="progressbar"
              aria-label={`Progresso do roadmap ${roadmap.technology}: ${roadmap.progress}%`}
              aria-valuenow={roadmap.progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2 flex-1 overflow-hidden rounded-full bg-surface-highlight"
            >
              <div
                className="h-full rounded-full bg-primary-400 transition-all duration-500"
                style={{ width: `${roadmap.progress}%` }}
              />
            </div>

            <span className="shrink-0 text-caption font-bold text-primary-300">
              {roadmap.progress}%
            </span>
          </div>

          <p className="text-caption text-fg-muted">
            Última atividade: {roadmap.lastActivity}
          </p>
        </div>
      </button>

      {/* Botão CTA Continuar */}
      <button
        type="button"
        onClick={() => {
          onSelect(roadmap.id);
          onContinue?.(roadmap);
        }}
        className="flex h-9 w-full shrink-0 cursor-pointer items-center justify-between gap-2 rounded-md border border-primary-400/60 bg-primary-400/15 px-4 text-label-sm font-semibold text-fg-primary transition-colors hover:border-primary-400 hover:bg-primary-400/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:w-32"
      >
        <span>Continuar</span>
        <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
      </button>
    </article>
  );
}
