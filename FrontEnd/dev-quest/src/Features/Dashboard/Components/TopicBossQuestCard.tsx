"use client";

import { ArrowRight, Lock } from "lucide-react";
import { TrailBossQuest } from "../Types/GamifiedTrail.Type";

interface TopicBossQuestCardProps {
  bossQuest: TrailBossQuest;
  onOpenChallenge?: () => void;
}

export function TopicBossQuestCard({
  bossQuest,
  onOpenChallenge,
}: TopicBossQuestCardProps) {
  return (
    <section
      aria-labelledby="boss-quest-heading"
      className="flex w-full flex-col gap-2.5 rounded-lg border border-selected bg-surface-elevated p-4 ring-1 ring-selected/30 shadow-glow-sm sm:p-5"
    >
      {/* Header: Kicker + Recompensa */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-caption font-bold uppercase tracking-wider text-primary-300">
          {bossQuest.kicker}
        </span>

        <span className="rounded-xs border border-accent-400/40 bg-accent-400/15 px-2 py-0.5 text-caption font-bold text-accent-400">
          +{bossQuest.xpReward} XP
        </span>
      </div>

      {/* Título e Descrição */}
      <h2
        id="boss-quest-heading"
        className="text-body-md font-bold text-fg-primary"
      >
        {bossQuest.title}
      </h2>

      <p className="text-body-sm text-fg-secondary">{bossQuest.description}</p>

      {/* Status Pill ou CTA */}
      {bossQuest.isUnlocked ? (
        <button
          type="button"
          onClick={onOpenChallenge}
          className="group mt-1 inline-flex h-9 w-fit cursor-pointer items-center gap-2 rounded-md bg-primary-600 px-4 text-label-sm font-semibold text-on-primary transition-[transform,background-color] duration-150 ease-out hover:bg-primary-500 active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <span>Iniciar desafio</span>
          <ArrowRight
            className="size-4 shrink-0 transition-transform duration-150 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 motion-reduce:transform-none"
            aria-hidden="true"
          />
        </button>
      ) : (
        <div className="mt-1 inline-flex w-fit items-center gap-2 rounded-xs bg-surface-highlight px-2.5 py-1.5 text-caption font-medium text-fg-muted">
          <Lock className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
          <span>{bossQuest.lockedReason}</span>
        </div>
      )}
    </section>
  );
}
