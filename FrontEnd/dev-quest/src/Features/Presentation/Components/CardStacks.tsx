"use client";

import { useState } from "react";
import Image from "next/image";

export interface ExperienceLevel {
  id: string;
  title: string;
  description: string;
  image: string;
}

const EXPERIENCE_LEVELS: ExperienceLevel[] = [
  {
    id: "estagiario",
    title: "Estagiário",
    description:
      "Estou aprendendo os fundamentos da programação e dando meus primeiros passos na área.",
    image: "/images/experience/estagiario-3cc02b.png",
  },
  {
    id: "junior",
    title: "Júnior",
    description:
      "Já desenvolvo funcionalidades e conheço os fundamentos da minha stack.",
    image: "/images/experience/junior-262101.png",
  },
  {
    id: "pleno",
    title: "Pleno",
    description:
      "Tenho autonomia para resolver problemas e estruturar soluções mais complexas.",
    image: "/images/experience/pleno-524f62.png",
  },
  {
    id: "senior",
    title: "Sênior",
    description:
      "Domino decisões técnicas, arquitetura e liderança em projetos desafiadores.",
    image: "/images/experience/senior-732759.png",
  },
];

interface CardStacksProps {
  onContinue?: (selectedLevel: string) => void;
  onBack?: () => void;
  initialLevel?: string;
}

export function CardStacks({
  onContinue,
  onBack,
  initialLevel = "estagiario",
}: CardStacksProps) {
  const [selectedId, setSelectedId] = useState<string>(initialLevel);

  const handleSelect = (id: string) => {
    setSelectedId(id);
  };

  const handleContinue = () => {
    onContinue?.(selectedId);
  };

  return (
    <div className="flex w-full select-none flex-col items-center justify-center px-4 py-8">
      {/* Título e Subtítulo */}
      <div className="mb-8 flex w-full max-w-[750px] flex-col items-center text-center">
        <h2 className="text-h2 text-fg-primary sm:text-h1">
          Qual é o seu nível atual de <br className="hidden sm:inline" />
          experiência?
        </h2>
        <p className="mt-3.5 max-w-[580px] text-body-md font-medium text-fg-secondary sm:text-body-lg">
          Escolha a opção que melhor representa sua experiência <br className="hidden sm:inline" />
          e vamos personalizar sua jornada de aprendizado.
        </p>
      </div>

      {/* Grid de 4 Cards de Experiência */}
      <div className="grid w-full max-w-[882px] grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
        {EXPERIENCE_LEVELS.map((level) => {
          const isSelected = selectedId === level.id;

          return (
            <div
              key={level.id}
              onClick={() => handleSelect(level.id)}
              className={`relative flex h-34 cursor-pointer items-center overflow-hidden rounded-lg bg-surface-elevated/75 p-4 backdrop-blur-md transition-all duration-200 ${
                isSelected
                  ? "border-2 border-selected shadow-glow-sm"
                  : "border border-border-glass hover:border-border-glass-strong"
              }`}
            >
              {/* Imagem Circular 82x82px */}
              <div className="relative ml-1 size-20 shrink-0 overflow-hidden rounded-full">
                <Image
                  src={level.image}
                  alt={level.title}
                  width={82}
                  height={82}
                  className="size-full object-cover"
                />
              </div>

              {/* Informações: Título e Descrição */}
              <div className="ml-5 flex max-w-[252px] flex-col pr-8">
                <h3 className="text-body-lg font-bold leading-tight text-fg-primary">
                  {level.title}
                </h3>
                <p className="mt-2 text-body-sm text-fg-secondary">
                  {level.description}
                </p>
              </div>

              {/* Indicador de Seleção / Check */}
              <div className="absolute top-6 right-5 flex items-center justify-center">
                {isSelected ? (
                  <div className="flex size-6 items-center justify-center rounded-full bg-primary-600 shadow-sm">
                    <Image
                      src="/images/experience/check.svg"
                      alt="Selecionado"
                      width={10}
                      height={10}
                    />
                  </div>
                ) : (
                  <div className="size-5.5 rounded-full border-2 border-border-glass-strong" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Ações Inferiores: Continuar e Voltar */}
      <div className="mt-9 flex w-full max-w-[370px] flex-col items-center">
        {/* Botão Continuar */}
        <button
          onClick={handleContinue}
          className="btn btn-primary h-13 w-full gap-3.5 rounded-full text-body-lg font-semibold shadow-glow-sm"
        >
          <span>Continuar</span>
          <Image
            src="/images/experience/arrow-right.svg"
            alt=""
            width={16}
            height={16}
          />
        </button>

        {/* Botão Voltar */}
        {onBack && (
          <button
            onClick={onBack}
            className="mt-4 flex cursor-pointer items-center justify-center gap-1.5 px-3 py-1 text-body-sm font-medium text-fg-secondary transition-colors hover:text-fg-primary"
          >
            <Image
              src="/images/experience/arrow-left.svg"
              alt=""
              width={14}
              height={14}
            />
            <span>Voltar</span>
          </button>
        )}
      </div>
    </div>
  );
}
