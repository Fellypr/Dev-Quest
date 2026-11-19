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
    <section className="flex flex-col gap-5">
      {/* Header da View */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9c33ff]">Novo roadmap</p>
          <h1 className="text-[24px] font-bold text-[#f5f5ff]">
            Criar roadmap com IA
          </h1>
        </div>

        <BackButton onClick={onBack} />
      </div>

      {/* Container Principal do Formulário / Wizard */}
      <section className="flex flex-col items-center justify-between gap-8 rounded-xl border border-[#1a2442] bg-[#050914] p-5 sm:px-8 sm:py-6">
        {/* Header - Etapa e Títulos */}
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex items-center gap-2 rounded-full border border-[#1e2756] bg-[#131b3d] px-3 py-1">
            <span className="size-2 rounded-full bg-[#14dbff]" />
            <span className="text-[11px] font-semibold tracking-wider text-[#a3adc7] uppercase">
              ETAPA 03 DE 03 • DIRETRIZ DA TRILHA
            </span>
          </div>

          <h2 className="text-xl font-bold text-[#f8fafc] sm:text-2xl">
            Qual tecnologia você quer praticar?
          </h2>

          <p className="max-w-160 text-xs text-[#a3adc7] sm:text-sm">
            Escolha a linguagem principal para calibrar seus desafios e sua jornada personalizada.
          </p>
        </div>

        {/* Stack Title & Grid de Tecnologias */}
        <div className="flex flex-col items-center gap-6 w-full max-w-4xl py-2">
          <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-wide">
            {stackTitle}
          </h3>

          <TechGrid
            items={techList}
            selectedId={selectedTechId}
            onSelect={selectTech}
            className="max-w-2xl"
          />
        </div>

        {/* Footer - Ações */}
        <div className="flex w-full max-w-288 flex-col items-center justify-between gap-4 border-t border-[#161f3b] pt-4 sm:flex-row">
          <div className="flex items-center gap-2 text-xs text-[#808cad]">
            <span className="text-sm font-semibold text-[#7d5cff]">ℹ</span>
            <p>
              Você poderá alternar ou adicionar novos roadmaps a qualquer momento no seu perfil.
            </p>
          </div>

          <ContinueButton
            onClick={handleContinue}
            disabled={!selectedTechId}
            label="Continuar para calibração de nível"
          />
        </div>
      </section>
    </section>
  );
}

export default SelectTechRoadmapView;
