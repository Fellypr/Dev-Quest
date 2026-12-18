"use client";

import { useState } from "react";
import {
  CriarRoadmapViewProps,
  TrackOptionId,
} from "../Types/CreateRoadmap.Type";
import {
  CardDesenvolvimentoWeb,
  CardDesenvolvimentoMobile,
} from "../Components/SpecialtyCard";
import { BackButton } from "../Components/BackButton";
import { ContinueButton } from "../Components/ContinueButton";

export function CriarRoadmapView({
  initialTrack = "web",
  onBack,
  onContinue,
}: CriarRoadmapViewProps) {
  const [selectedTrack, setSelectedTrack] =
    useState<TrackOptionId>(initialTrack);

  const continueLabel =
    selectedTrack === "mobile"
      ? "Continuar para escolha de tecnologia"
      : "Continuar para escolha de stack";

  return (
    <section className="flex w-full flex-1 flex-col items-center justify-center overflow-y-auto px-4 pb-6 pt-4 sm:px-8">
      <div className="flex w-full max-w-[896px] flex-col items-center gap-8">
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-h3 font-bold text-[#f8fafc]">
            Em qual área você deseja focar seus estudos?
          </h2>

          <p className="max-w-[640px] text-body-md font-normal text-[#a3adc7]">
            Seu roadmap será calibrado com desafios práticos, projetos do mundo
            real e árvores de habilidades sob medida.
          </p>
        </div>

        <div className="grid w-full grid-cols-1 justify-items-center gap-8 lg:grid-cols-2">
          <CardDesenvolvimentoWeb
            isActive={selectedTrack === "web"}
            onClick={() => setSelectedTrack("web")}
          />
          <CardDesenvolvimentoMobile
            isActive={selectedTrack === "mobile"}
            onClick={() => setSelectedTrack("mobile")}
          />
        </div>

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
              onClick={() => onContinue?.(selectedTrack)}
              label={continueLabel}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export const CreateRoadmapView = CriarRoadmapView;
