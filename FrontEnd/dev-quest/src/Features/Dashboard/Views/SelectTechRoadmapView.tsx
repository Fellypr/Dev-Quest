"use client";

import React from "react";
import { SelectTechViewProps } from "../Types/SelectTech.Type";
import { useSelectTech } from "../Hooks/useSelectTech";
import { BackButton } from "../Components/BackButton";
import { ContinueButton } from "../Components/ContinueButton";
import { TechGrid } from "@/components/TechGrid";

export function SelectTechRoadmapView({
  selectedStack = "frontend",
  selectedTrack = "web",
  onBack,
  onContinue,
  initialTechId,
}: SelectTechViewProps) {
  const {
    techList,
    selectedTechId,
    selectTech,
    handleContinue,
    stackTitle,
  } = useSelectTech(selectedStack, selectedTrack, onContinue, initialTechId);

  return (
    <section className="flex w-full flex-1 flex-col items-center justify-center overflow-y-auto px-4 pb-6 pt-4 sm:px-8">
      <div className="flex w-full max-w-[896px] flex-col items-center gap-8">
        {/* Header - Títulos */}
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-h3 font-bold text-[#f8fafc]">
            Qual tecnologia você quer praticar?
          </h2>

          <p className="max-w-[640px] text-body-md font-normal text-[#a3adc7]">
            Escolha a linguagem principal para calibrar seus desafios e sua jornada personalizada.
          </p>
        </div>

        {/* Stack Title & Grid de Tecnologias */}
        <div className="flex w-full max-w-4xl flex-col items-center gap-6 py-2">
          <h3 className="text-h2 font-bold tracking-wide text-white">
            {stackTitle}
          </h3>

          <TechGrid
            key={`techgrid-${selectedTrack}-${selectedStack}`}
            items={techList}
            selectedId={selectedTechId}
            onSelect={selectTech}
            className="max-w-2xl"
          />
        </div>

        {/* Footer - Ações */}
        <div className="flex w-full flex-col items-center justify-between gap-4 border-t border-[#161f3b] pt-4 sm:flex-row">
          <div className="flex items-center gap-2 text-[12px] text-[#808cad]">
            <span className="text-body-md font-semibold text-[#7d5cff]">ℹ</span>
            <p>
              Você poderá alternar ou adicionar novos roadmaps a qualquer momento no seu perfil.
            </p>
          </div>

          <div className="flex w-full sm:w-auto flex-col-reverse sm:flex-row items-center gap-3">
            <BackButton onClick={onBack} />
            <ContinueButton
              onClick={handleContinue}
              disabled={!selectedTechId}
              label="Continuar para calibração de nível"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default SelectTechRoadmapView;
