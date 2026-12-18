"use client";

import { motion, useReducedMotion } from "framer-motion";
import { SelectStackViewProps } from "../Types/SelectStack.Type";
import { useSelectStack } from "../Hooks/useSelectStack";
import { StackCard } from "../Components/StackCard";
import { BackButton } from "../Components/BackButton";
import { ContinueButton } from "../Components/ContinueButton";
import {
  createCardContainerVariants,
  createCardItemVariants,
} from "../Constants/motionPresets";

export function SelectStackRoadmapView({
  onBack,
  onContinue,
  initialStack = "frontend",
}: SelectStackViewProps) {
  const { selectedStack, selectStack, handleContinue, stacks } = useSelectStack(
    initialStack,
    onContinue
  );
  const shouldReduceMotion = Boolean(useReducedMotion());
  const containerVariants = createCardContainerVariants(0.05, shouldReduceMotion);
  const itemVariants = createCardItemVariants(shouldReduceMotion);

  return (
    <section className="flex w-full flex-1 flex-col items-center justify-center overflow-y-auto px-4 pb-6 pt-4 sm:px-8">
      <div className="flex w-full max-w-[896px] flex-col items-center gap-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-h3 font-bold text-[#f8fafc]">
            Qual é o seu foco de desenvolvimento?
          </h2>

          <p className="max-w-[640px] text-body-md font-normal text-[#a3adc7]">
            Escolha sua stack para calibrar trilhas personalizadas, linguagens e
            desafios práticos voltados à sua atuação.
          </p>
        </div>

        {/* Grid - Stacks (FrontEnd, BackEnd) */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="shown"
          className="grid w-full grid-cols-1 justify-items-center gap-8 lg:grid-cols-2"
        >
          {stacks.map((card) => (
            <motion.div
              key={card.id}
              variants={itemVariants}
              className="flex w-full justify-center"
            >
              <StackCard
                card={card}
                isActive={selectedStack === card.id}
                onClick={() => selectStack(card.id)}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Footer - Ações */}
        <div className="flex w-full flex-col items-center justify-between gap-4 border-t border-[#161f3b] pt-4 sm:flex-row">
          <div className="flex items-center gap-2 text-[12px] text-[#808cad]">
            <span className="text-body-md font-semibold text-[#7d5cff]">ℹ</span>
            <p>
              Você poderá alternar ou adicionar novos roadmaps a qualquer
              momento no seu perfil.
            </p>
          </div>

          <div className="flex w-full sm:w-auto flex-col-reverse sm:flex-row items-center gap-3">
            {onBack && <BackButton onClick={onBack} />}
            <ContinueButton
              onClick={handleContinue}
              label="Continuar para escolha de linguagem"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export const SelectStackView = SelectStackRoadmapView;
