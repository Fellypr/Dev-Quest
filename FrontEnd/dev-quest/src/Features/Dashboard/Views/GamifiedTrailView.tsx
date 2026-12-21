"use client";

import { motion, useReducedMotion } from "framer-motion";
import { GamifiedTrailViewProps } from "../Types/GamifiedTrail.Type";
import { useGamifiedTrail } from "../Hooks/useGamifiedTrail";
import { BackButton } from "../Components/BackButton";
import { GamifiedTrailUnitHeader } from "../Components/GamifiedTrailUnitHeader";
import { GamifiedTrailPath } from "../Components/GamifiedTrailPath";
import { TrailProfileXpCard } from "../Components/TrailProfileXpCard";
import { TopicBossQuestCard } from "../Components/TopicBossQuestCard";
import { TopicSyllabusCard } from "../Components/TopicSyllabusCard";
import {
  createCardContainerVariants,
  createCardItemVariants,
} from "../Constants/motionPresets";

export function GamifiedTrailView({
  roadmap,
  onBack,
  onStartLesson,
  onOpenChallenge,
}: GamifiedTrailViewProps) {
  const {
    trailData,
    activeLessonId,
    unitProgressPercent,
    overallProgressPercent,
    selectLesson,
    handleStartLesson,
    handleOpenChallenge,
  } = useGamifiedTrail(roadmap, onStartLesson, onOpenChallenge);

  const shouldReduceMotion = Boolean(useReducedMotion());
  const sideContainerVariants = createCardContainerVariants(
    0.045,
    shouldReduceMotion
  );
  const sideItemVariants = createCardItemVariants(shouldReduceMotion);

  return (
    <section
      aria-labelledby="gamified-trail-heading"
      className="flex w-full flex-1 flex-col gap-5 pb-8 pt-1"
    >
      {/* Barra discreta de retorno */}
      <div className="flex items-center justify-between">
        <BackButton onClick={onBack} label="Voltar para roadmaps" />
      </div>

      {/* Workspace em 2 colunas responsivas */}
      <div className="grid w-full grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(340px,1fr)]">
        {/* Coluna Esquerda: Banner da Unidade + Trilha Gamificada */}
        <div className="flex min-w-0 flex-col gap-7">
          <GamifiedTrailUnitHeader
            unit={trailData.unit}
            progressPercent={unitProgressPercent}
          />

          <GamifiedTrailPath
            lessons={trailData.unit.lessons}
            bossQuest={trailData.unit.bossQuest}
            activeLessonId={activeLessonId}
            onSelectLesson={selectLesson}
            onStartLesson={handleStartLesson}
            onOpenChallenge={handleOpenChallenge}
          />
        </div>

        {/* Coluna Direita: Contexto, Desafio do Tópico e Roteiro */}
        <motion.aside
          aria-label="Contexto da trilha e missões"
          variants={sideContainerVariants}
          initial="hidden"
          animate="shown"
          className="flex min-w-0 flex-col gap-4 xl:sticky xl:top-4"
        >
          <motion.div variants={sideItemVariants}>
            <TrailProfileXpCard
              trail={trailData}
              overallProgressPercent={overallProgressPercent}
            />
          </motion.div>

          <motion.div variants={sideItemVariants}>
            <TopicBossQuestCard
              bossQuest={trailData.unit.bossQuest}
              onOpenChallenge={handleOpenChallenge}
            />
          </motion.div>

          <motion.div variants={sideItemVariants}>
            <TopicSyllabusCard
              lessons={trailData.unit.lessons}
              activeLessonId={activeLessonId}
              onSelectLesson={selectLesson}
            />
          </motion.div>
        </motion.aside>
      </div>
    </section>
  );
}

export default GamifiedTrailView;
