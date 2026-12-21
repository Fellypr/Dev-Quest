"use client";

import { GamifiedTrailUnit } from "../Types/GamifiedTrail.Type";

interface GamifiedTrailUnitHeaderProps {
  unit: GamifiedTrailUnit;
  progressPercent: number;
}

export function GamifiedTrailUnitHeader({
  unit,
  progressPercent,
}: GamifiedTrailUnitHeaderProps) {
  return (
    <header className="flex w-full flex-col gap-3 rounded-lg border border-border-subtle bg-surface-elevated p-5">
      {/* Linha Superior: Badge do Tópico + Meta de XP */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-sm border border-border-subtle bg-surface-highlight px-2.5 py-1 text-caption font-bold tracking-wide text-accent-400">
          {unit.topicBadge}
        </span>

        <span className="inline-flex items-center rounded-sm border border-primary-400/50 bg-primary-400/15 px-2.5 py-1 text-caption font-bold tracking-wide text-primary-300">
          META: {unit.currentXp} / {unit.goalXp} XP
        </span>
      </div>

      {/* Título e Descrição */}
      <div className="flex flex-col gap-1">
        <h1
          id="gamified-trail-heading"
          className="text-h4 font-bold text-fg-primary"
        >
          {unit.title}
        </h1>
        <p className="text-body-sm text-fg-secondary">{unit.description}</p>
      </div>

      {/* Barra de Progresso do Tópico */}
      <div
        role="progressbar"
        aria-label={`Progresso do tópico ${unit.title}: ${progressPercent}%`}
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-1.5 w-full overflow-hidden rounded-full bg-surface-highlight"
      >
        <div
          className="h-full rounded-full bg-primary-400 transition-[width] duration-300 ease-out"
          style={{ width: `${Math.max(progressPercent, 2)}%` }}
        />
      </div>
    </header>
  );
}
