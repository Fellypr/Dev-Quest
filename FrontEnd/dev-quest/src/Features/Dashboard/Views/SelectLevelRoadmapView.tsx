"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import { ExperienceLevelId } from "@/Features/Presentation";
import {
  ExperienceLevelOption,
  SelectLevelViewProps,
} from "../Types/SelectLevel.Type";
import { BackButton } from "../Components/BackButton";
import { ContinueButton } from "../Components/ContinueButton";
import {
  MOTION_SPRING,
  createCardContainerVariants,
  createCardItemVariants,
} from "../Constants/motionPresets";

export const EXPERIENCE_LEVEL_OPTIONS: ExperienceLevelOption[] = [
  {
    id: "estagiario",
    title: "Estagiário",
    badge: "Iniciante",
    description:
      "Estou aprendendo os fundamentos da programação e dando meus primeiros passos na área.",
    image: "/images/experience/estagiario-3cc02b.png",
  },
  {
    id: "junior",
    title: "Júnior",
    badge: "Base sólida",
    description:
      "Já desenvolvo funcionalidades e conheço os fundamentos da minha stack.",
    image: "/images/experience/junior-262101.png",
  },
  {
    id: "pleno",
    title: "Pleno",
    badge: "Autônomo",
    description:
      "Tenho autonomia para resolver problemas e estruturar soluções mais complexas.",
    image: "/images/experience/pleno-524f62.png",
  },
  {
    id: "senior",
    title: "Sênior",
    badge: "Arquitetura",
    description:
      "Domino decisões técnicas, arquitetura e liderança em projetos desafiadores.",
    image: "/images/experience/senior-732759.png",
  },
];

export function SelectLevelRoadmapView({
  initialLevel = "estagiario",
  selectedTechnology,
  onBack,
  onContinue,
}: SelectLevelViewProps) {
  const [selectedLevel, setSelectedLevel] =
    useState<ExperienceLevelId>(initialLevel);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const containerVariants = createCardContainerVariants(0.045, shouldReduceMotion);
  const itemVariants = createCardItemVariants(shouldReduceMotion);

  return (
    <section className="flex w-full flex-1 flex-col items-center justify-center overflow-y-auto px-4 pb-6 pt-4 sm:px-8">
      <div className="flex w-full max-w-[896px] flex-col items-center gap-8">
        {/* Header - Títulos */}
        <div className="flex flex-col items-center gap-2 text-center">
          {selectedTechnology && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-tertiary-700 bg-tertiary-900/70 px-3 py-1 text-label-sm text-tertiary-300">
              <span
                className="size-1.5 rounded-full bg-tertiary-400"
                aria-hidden="true"
              />
              {`Calibração • ${selectedTechnology}`}
            </span>
          )}

          <h2 className="text-h3 font-bold text-fg-primary">
            Qual é o seu nível atual de experiência?
          </h2>

          <p className="max-w-[640px] text-body-md font-normal text-fg-secondary">
            Escolha a opção que melhor representa sua experiência para ajustar a
            profundidade dos desafios e da sua árvore de habilidades.
          </p>
        </div>

        {/* Grid de 4 Níveis de Experiência */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="shown"
          className="grid w-full grid-cols-1 gap-4 md:grid-cols-2"
        >
          {EXPERIENCE_LEVEL_OPTIONS.map((level) => {
            const isSelected = selectedLevel === level.id;

            return (
              <motion.button
                key={level.id}
                type="button"
                variants={itemVariants}
                aria-pressed={isSelected}
                onClick={() => setSelectedLevel(level.id)}
                className={`group relative flex min-h-34 w-full cursor-pointer items-center gap-4 overflow-hidden rounded-lg border p-4 text-left transition-[transform,border-color,background-color,box-shadow] duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 active:scale-[0.985] motion-reduce:transform-none motion-reduce:active:scale-100 ${
                  isSelected
                    ? "border-selected bg-surface-elevated ring-2 ring-selected/70 shadow-glow-sm"
                    : "border-border-subtle bg-surface hover:border-border-strong hover:bg-surface-hover"
                }`}
              >
                {/* Avatar Circular */}
                <div
                  className={`relative size-18 shrink-0 overflow-hidden rounded-full border transition-colors duration-150 sm:size-20 ${
                    isSelected
                      ? "border-primary-400"
                      : "border-border-subtle group-hover:border-border-strong"
                  }`}
                >
                  <Image
                    src={level.image}
                    alt={level.title}
                    width={82}
                    height={82}
                    className="size-full object-cover"
                  />
                </div>

                {/* Conteúdo */}
                <div className="flex min-w-0 flex-1 flex-col gap-1.5 pr-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-h4 font-bold leading-tight text-fg-primary">
                      {level.title}
                    </h3>
                    <span
                      className={`rounded-xs border px-1.5 py-0.5 text-caption ${
                        isSelected
                          ? "border-primary-500/40 bg-primary-950 text-primary-300"
                          : "border-border-subtle bg-surface-muted text-fg-muted"
                      }`}
                    >
                      {level.badge}
                    </span>
                  </div>

                  <p className="text-body-sm text-fg-secondary">
                    {level.description}
                  </p>
                </div>

                {/* Indicador de Seleção */}
                <div
                  className="absolute top-4 right-4 flex items-center justify-center"
                  aria-hidden="true"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {isSelected ? (
                      <motion.span
                        key="selected"
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85 }}
                        transition={MOTION_SPRING.check}
                        className="flex size-6 items-center justify-center rounded-full bg-primary-600 shadow-sm"
                      >
                        <Check
                          className="size-3.5 text-on-primary"
                          strokeWidth={2.8}
                        />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="unselected"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.12 }}
                        className="size-5.5 rounded-full border border-border bg-surface-muted transition-colors duration-150 group-hover:border-border-strong"
                      />
                    )}
                  </AnimatePresence>
                </div>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Footer - Ações */}
        <div className="flex w-full flex-col items-center justify-between gap-4 border-t border-border-subtle pt-4 sm:flex-row">
          <div className="flex items-center gap-2 text-label-sm font-normal text-fg-muted">
            <span
              className="text-body-md font-semibold text-primary-400"
              aria-hidden="true"
            >
              ℹ
            </span>
            <p>
              Você poderá recalibrar seu nível ou criar novos roadmaps a
              qualquer momento no seu perfil.
            </p>
          </div>

          <div className="flex w-full flex-col-reverse items-center gap-3 sm:w-auto sm:flex-row">
            <BackButton onClick={onBack} />
            <ContinueButton
              onClick={() => onContinue(selectedLevel)}
              label="Criar roadmap"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default SelectLevelRoadmapView;
