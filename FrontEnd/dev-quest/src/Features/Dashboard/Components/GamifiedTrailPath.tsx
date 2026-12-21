"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Lock, Play } from "lucide-react";
import {
  TrailBossQuest,
  TrailLessonItem,
} from "../Types/GamifiedTrail.Type";
import {
  createCardContainerVariants,
  createCardItemVariants,
} from "../Constants/motionPresets";

interface GamifiedTrailPathProps {
  lessons: TrailLessonItem[];
  bossQuest: TrailBossQuest;
  activeLessonId: string;
  onSelectLesson: (lesson: TrailLessonItem) => void;
  onStartLesson: (lesson: TrailLessonItem) => void;
  onOpenChallenge?: () => void;
}

const STEP_OFFSETS = [
  "md:pl-4",
  "md:pl-20",
  "md:pl-8",
  "md:pl-24",
];

function TreasureChestSvg() {
  return (
    <svg
      width="32"
      height="28"
      viewBox="0 0 32 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {/* Base do baú */}
      <rect
        x="1.5"
        y="10.5"
        width="29"
        height="15"
        rx="3.5"
        className="fill-warning-950 stroke-warning-500"
        strokeWidth="1.5"
      />
      {/* Tampa do baú */}
      <rect
        x="0.75"
        y="2.5"
        width="30.5"
        height="10.5"
        rx="4.5"
        className="fill-warning-500 stroke-warning-400"
        strokeWidth="1.2"
      />
      {/* Faixas douradas laterais */}
      <rect x="6" y="10.5" width="3" height="15" className="fill-warning-400/90" />
      <rect x="23" y="10.5" width="3" height="15" className="fill-warning-400/90" />
      {/* Fecho central */}
      <rect
        x="12"
        y="8.5"
        width="8"
        height="6.5"
        rx="1.5"
        className="fill-warning-400 stroke-warning-950"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function GamifiedTrailPath({
  lessons,
  bossQuest,
  activeLessonId,
  onSelectLesson,
  onStartLesson,
  onOpenChallenge,
}: GamifiedTrailPathProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const containerVariants = createCardContainerVariants(
    0.045,
    shouldReduceMotion
  );
  const itemVariants = createCardItemVariants(shouldReduceMotion);

  const totalLessons = String(lessons.length).padStart(2, "0");

  return (
    <motion.ol
      aria-label="Caminho gamificado de lições da unidade"
      variants={containerVariants}
      initial="hidden"
      animate="shown"
      className="flex w-full flex-col gap-5 py-1"
    >
      {lessons.map((lesson, index) => {
        const isSelected = lesson.id === activeLessonId;
        const isLocked = lesson.status === "locked";
        const isCompleted = lesson.status === "completed";
        const lessonNum = String(lesson.order).padStart(2, "0");
        const offsetClass = STEP_OFFSETS[index % STEP_OFFSETS.length];

        return (
          <motion.li
            key={lesson.id}
            variants={itemVariants}
            aria-current={isSelected ? "step" : undefined}
            className={`flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:gap-5 ${offsetClass}`}
          >
            {/* Botão Circular 3D do Nó */}
            <button
              type="button"
              disabled={isLocked}
              aria-disabled={isLocked}
              aria-label={
                isLocked
                  ? `Lição ${lessonNum}: ${lesson.title} (Bloqueada)`
                  : `Lição ${lessonNum}: ${lesson.title}`
              }
              onClick={() => onSelectLesson(lesson)}
              className={`relative flex shrink-0 items-center justify-center rounded-full transition-[transform,border-color,background-color,box-shadow] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transform-none ${
                isSelected
                  ? "size-16 cursor-pointer border-2 border-accent-400 bg-primary-600 text-on-primary shadow-[0_6px_0_0_var(--color-primary-700),0_0_24px_color-mix(in_oklab,var(--color-accent-400)_35%,transparent)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 active:translate-y-0.5"
                  : isCompleted
                    ? "size-14 cursor-pointer border-2 border-accent-400 bg-accent-400/20 text-accent-400 shadow-[0_5px_0_0_var(--color-ink-600)] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 active:translate-y-0.5"
                    : "size-14 cursor-not-allowed border border-border bg-surface-highlight text-fg-muted shadow-[0_5px_0_0_var(--color-canvas)]"
              }`}
            >
              {isSelected ? (
                <Play
                  className="size-6 translate-x-0.5 fill-current"
                  aria-hidden="true"
                />
              ) : isCompleted ? (
                <Check className="size-5.5" strokeWidth={2.6} aria-hidden="true" />
              ) : (
                <Lock className="size-4.5" strokeWidth={2} aria-hidden="true" />
              )}
            </button>

            {/* Card Associado ao Nó */}
            {isSelected ? (
              <div className="flex w-full max-w-md flex-col gap-2.5 rounded-lg border border-selected bg-surface-elevated p-4 ring-1 ring-selected/40 shadow-glow-sm">
                <p className="text-caption font-bold uppercase tracking-wider text-accent-400">
                  LIÇÃO {lessonNum} DE {totalLessons} •{" "}
                  {lesson.title.toUpperCase()}
                </p>

                <p className="text-body-sm text-fg-secondary">
                  {lesson.description}
                </p>

                <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-caption font-bold uppercase tracking-wide text-accent-400">
                    +{lesson.xpReward} XP AO CONCLUIR
                  </span>

                  <button
                    type="button"
                    onClick={() => onStartLesson(lesson)}
                    className="group inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-sm bg-primary-600 px-3.5 text-caption font-bold uppercase tracking-wide text-on-primary shadow-sm transition-[transform,background-color,box-shadow] duration-150 ease-out hover:bg-primary-500 active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <span>{isCompleted ? "Revisar" : "Começar"}</span>
                    <ArrowRight
                      className="size-3.5 shrink-0 transition-transform duration-150 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`flex w-full max-w-sm flex-col gap-0.5 rounded-md border px-3.5 py-2.5 ${
                  isCompleted
                    ? "border-accent-400/30 bg-surface-elevated"
                    : "border-border-subtle bg-surface"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p
                    className={`text-body-sm font-semibold ${
                      isCompleted ? "text-fg-primary" : "text-fg-secondary"
                    }`}
                  >
                    Lição {lessonNum} • {lesson.title}
                  </p>
                  {isCompleted && (
                    <span className="shrink-0 text-caption font-semibold text-accent-400">
                      Concluída
                    </span>
                  )}
                </div>
                <p className="text-caption text-fg-muted">
                  {lesson.shortSubtitle}
                </p>
              </div>
            )}
          </motion.li>
        );
      })}

      {/* Nó Marco Final: Baú do Desafio Prático da Unidade */}
      <motion.li
        variants={itemVariants}
        className={`flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:gap-5 ${
          STEP_OFFSETS[lessons.length % STEP_OFFSETS.length]
        }`}
      >
        <button
          type="button"
          disabled={!bossQuest.isUnlocked}
          aria-disabled={!bossQuest.isUnlocked}
          aria-label={
            bossQuest.isUnlocked
              ? `Abrir desafio prático: ${bossQuest.milestoneTitle}`
              : `Desafio prático bloqueado: ${bossQuest.milestoneTitle}`
          }
          onClick={onOpenChallenge}
          className={`flex size-15 shrink-0 items-center justify-center rounded-lg border-2 border-warning-500 bg-primary-950 shadow-[0_4px_16px_0_color-mix(in_oklab,var(--color-warning-500)_30%,transparent)] transition-[transform,box-shadow] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus motion-reduce:transform-none ${
            bossQuest.isUnlocked
              ? "cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 active:translate-y-0.5"
              : "cursor-not-allowed opacity-90"
          }`}
        >
          <TreasureChestSvg />
        </button>

        <div className="flex w-full max-w-sm flex-col gap-1 rounded-md border border-warning-500/60 bg-surface-elevated px-3.5 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-caption font-bold uppercase tracking-wide text-warning-fg">
              {bossQuest.milestoneKicker}
            </span>
            <span className="text-caption font-bold uppercase tracking-wide text-accent-400">
              +{bossQuest.xpReward} XP TOTAL
            </span>
          </div>
          <p className="text-body-sm font-semibold text-fg-primary">
            {bossQuest.milestoneTitle}
          </p>
        </div>
      </motion.li>
    </motion.ol>
  );
}
