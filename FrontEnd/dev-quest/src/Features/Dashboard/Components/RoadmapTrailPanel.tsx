"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import {
  RoadmapStepStatus,
  UserRoadmapItem,
} from "../Types/RoadmapsList.Type";
import { createTrailPanelVariants } from "../Constants/motionPresets";

interface RoadmapTrailPanelProps {
  roadmap: UserRoadmapItem;
  onContinue?: (roadmap: UserRoadmapItem) => void;
}

const STATUS_META: Record<
  RoadmapStepStatus,
  {
    label: string;
    labelClass: string;
    titleClass: string;
    descClass: string;
  }
> = {
  completed: {
    label: "Concluído",
    labelClass: "font-semibold text-accent-400",
    titleClass: "font-semibold text-fg-primary",
    descClass: "text-fg-secondary",
  },
  in_progress: {
    label: "Em andamento",
    labelClass: "font-semibold text-primary-300",
    titleClass: "font-bold text-fg-primary",
    descClass: "text-fg-secondary",
  },
  next: {
    label: "Próximo",
    labelClass: "font-normal text-fg-muted",
    titleClass: "font-medium text-fg-secondary",
    descClass: "text-fg-muted",
  },
  locked: {
    label: "Bloqueado",
    labelClass: "font-normal text-fg-muted",
    titleClass: "font-normal text-fg-muted",
    descClass: "text-fg-muted",
  },
};

export function RoadmapTrailPanel({
  roadmap,
  onContinue,
}: RoadmapTrailPanelProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const trailVariants = createTrailPanelVariants(shouldReduceMotion);

  return (
    <aside
      aria-labelledby="roadmap-trail-heading"
      className="relative flex w-full flex-col overflow-hidden rounded-lg border border-border-subtle bg-surface-elevated p-5 sm:p-6"
    >
      {/* Brilho radial decorativo sutil no canto superior direito */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 size-64 rounded-full bg-primary-500/15 blur-3xl"
      />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={roadmap.id}
          variants={trailVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="relative flex w-full flex-col"
        >
          {/* Cabeçalho do Painel */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-caption font-bold uppercase tracking-wider text-accent-400">
                Progresso da trilha
              </span>
              <h2
                id="roadmap-trail-heading"
                className="text-h4 font-bold text-fg-primary"
              >
                {roadmap.trailTitle}
              </h2>
              <p className="text-body-sm text-fg-secondary">
                {roadmap.trailSubtitle}
              </p>
            </div>

            <span className="shrink-0 rounded-sm border border-primary-400/50 bg-primary-400/15 px-3 py-1 text-caption font-bold text-primary-300">
              {roadmap.progress}% feito
            </span>
          </div>

          {/* Timeline Vertical de Etapas */}
          <ol className="relative mt-6 flex flex-col">
            {roadmap.steps.map((step, index) => {
              const isLast = index === roadmap.steps.length - 1;
              const meta = STATUS_META[step.status];
              const isSegmentCompleted = step.status === "completed";

              return (
                <li
                  key={step.id}
                  aria-current={
                    step.status === "in_progress" ? "step" : undefined
                  }
                  className="flex items-stretch gap-4"
                >
                  {/* Coluna do Ponto e Linha Vertical */}
                  <div
                    aria-hidden="true"
                    className="flex w-6 shrink-0 flex-col items-center"
                  >
                    <div className="flex h-6 items-center justify-center">
                      {step.status === "completed" && (
                        <span className="size-4 rounded-full bg-accent-400 shadow-sm" />
                      )}

                      {step.status === "in_progress" && (
                        <span className="flex size-5.5 items-center justify-center rounded-full bg-primary-500/25 ring-2 ring-accent-400 shadow-glow-sm">
                          <span className="size-2 rounded-full bg-white" />
                        </span>
                      )}

                      {(step.status === "next" || step.status === "locked") && (
                        <span className="size-4 rounded-full border border-border bg-surface-muted" />
                      )}
                    </div>

                    {!isLast && (
                      <div
                        className={`w-0.5 flex-1 rounded-full ${
                          isSegmentCompleted
                            ? "bg-accent-400"
                            : "bg-border-subtle"
                        }`}
                      />
                    )}
                  </div>

                  {/* Conteúdo da Etapa */}
                  <div
                    className={`flex min-w-0 flex-1 items-start justify-between gap-3 ${
                      isLast ? "pb-1" : "pb-6"
                    }`}
                  >
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <p className={`text-body-sm ${meta.titleClass}`}>
                        {step.title}
                      </p>
                      <p className={`text-caption ${meta.descClass}`}>
                        {step.description}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 pt-0.5 text-caption ${meta.labelClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* CTA Inferior - Próxima Conquista */}
          <button
            type="button"
            onClick={() => onContinue?.(roadmap)}
            className="group mt-6 flex w-full cursor-pointer items-center justify-between gap-4 rounded-md border border-border-subtle bg-surface px-4 py-3 text-left transition-[transform,border-color,background-color] duration-150 ease-out hover:border-primary-400/60 hover:bg-surface-hover active:scale-[0.99] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-caption font-medium text-fg-muted">
                Próxima conquista
              </span>
              <span className="truncate text-body-md font-bold text-fg-primary">
                {roadmap.nextAchievementTitle}
              </span>
            </div>

            <ArrowRight
              className="size-4.5 shrink-0 text-primary-400 transition-transform duration-150 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 motion-reduce:transform-none"
              aria-hidden="true"
            />
          </button>
        </motion.div>
      </AnimatePresence>
    </aside>
  );
}
