"use client";

import { GamifiedTrailData } from "../Types/GamifiedTrail.Type";

interface TrailProfileXpCardProps {
  trail: GamifiedTrailData;
  overallProgressPercent: number;
}

export function TrailProfileXpCard({
  trail,
  overallProgressPercent,
}: TrailProfileXpCardProps) {
  return (
    <section
      aria-label="Perfil da trilha e progresso de XP"
      className="flex w-full flex-col gap-3 rounded-lg border border-border-subtle bg-surface-elevated p-4 sm:p-5"
    >
      {/* Badges de Área/Stack e Tecnologia */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-xs border border-primary-400/40 bg-primary-400/15 px-2 py-0.5 text-caption font-bold tracking-wide text-primary-300">
          {trail.areaStackBadge}
        </span>

        <span className="rounded-xs border border-accent-400/40 bg-accent-400/15 px-2 py-0.5 text-caption font-bold tracking-wide text-accent-400">
          {trail.technologyBadge}
        </span>
      </div>

      {/* Linha de Nível e XP */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-body-sm font-bold text-fg-primary">
          Nível: {trail.levelLabel}
        </p>
        <p className="text-body-sm font-bold text-accent-400">
          {trail.totalXp} / {trail.goalTotalXp} XP ({overallProgressPercent}%)
        </p>
      </div>

      {/* Barra de Progresso Geral */}
      <div
        role="progressbar"
        aria-label={`Progresso geral da trilha: ${overallProgressPercent}%`}
        aria-valuenow={overallProgressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-1.5 w-full overflow-hidden rounded-full bg-surface-highlight"
      >
        <div
          className="h-full rounded-full bg-accent-400 transition-[width] duration-300 ease-out"
          style={{ width: `${Math.max(overallProgressPercent, 2)}%` }}
        />
      </div>
    </section>
  );
}
