"use client";

import { TrailLessonItem, TrailLessonStatus } from "../Types/GamifiedTrail.Type";

interface TopicSyllabusCardProps {
  lessons: TrailLessonItem[];
  activeLessonId: string;
  onSelectLesson: (lesson: TrailLessonItem) => void;
}

const STATUS_BADGE: Record<
  TrailLessonStatus,
  { label: string; badgeClass: string; dotClass: string; textClass: string }
> = {
  completed: {
    label: "CONCLUÍDO",
    badgeClass: "bg-accent-400/15 text-accent-400",
    dotClass: "border-accent-400 bg-accent-400",
    textClass: "font-semibold text-fg-primary",
  },
  available: {
    label: "DISPONÍVEL",
    badgeClass: "bg-primary-400/20 text-accent-400",
    dotClass: "border-accent-400 bg-primary-500",
    textClass: "font-semibold text-fg-primary",
  },
  locked: {
    label: "BLOQUEADO",
    badgeClass: "bg-surface-highlight text-fg-muted",
    dotClass: "border-border-subtle bg-surface-highlight",
    textClass: "font-normal text-fg-muted",
  },
};

export function TopicSyllabusCard({
  lessons,
  activeLessonId,
  onSelectLesson,
}: TopicSyllabusCardProps) {
  return (
    <section
      aria-labelledby="topic-syllabus-heading"
      className="flex w-full flex-col gap-3 rounded-lg border border-border-subtle bg-surface-elevated p-4 sm:p-5"
    >
      <h2
        id="topic-syllabus-heading"
        className="text-caption font-bold uppercase tracking-wider text-fg-muted"
      >
        Roteiro programático do tópico
      </h2>

      <ol className="flex flex-col gap-2">
        {lessons.map((lesson) => {
          const meta = STATUS_BADGE[lesson.status];
          const isLocked = lesson.status === "locked";
          const isSelected = lesson.id === activeLessonId;

          return (
            <li
              key={lesson.id}
              aria-current={isSelected ? "step" : undefined}
              className="w-full"
            >
              <button
                type="button"
                disabled={isLocked}
                aria-disabled={isLocked}
                onClick={() => onSelectLesson(lesson)}
                className={`flex w-full items-center justify-between gap-3 rounded-sm px-2 py-1.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus ${
                  isLocked
                    ? "cursor-not-allowed"
                    : isSelected
                      ? "cursor-pointer bg-surface-hover"
                      : "cursor-pointer hover:bg-surface-hover/70"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className={`size-4 shrink-0 rounded-full border-2 ${meta.dotClass}`}
                  />
                  <span className={`truncate text-body-sm ${meta.textClass}`}>
                    {lesson.order}. {lesson.title}
                  </span>
                </div>

                <span
                  className={`shrink-0 rounded-xs px-2 py-0.5 text-caption font-bold tracking-wide ${meta.badgeClass}`}
                >
                  {meta.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
