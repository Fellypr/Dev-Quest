"use client";

import { useState } from "react";
import Image from "next/image";
import {
  STACK_OPTIONS,
  StackOptionId,
} from "../Types/Presentation.types";

interface StackSelectionProps {
  initialStack?: StackOptionId;
  onContinue?: (selectedStack: StackOptionId) => void;
  onBack?: () => void;
  onSelectStack?: (stackId: StackOptionId) => void;
}

export function StackSelection({
  initialStack = "frontend",
  onContinue,
  onBack,
  onSelectStack,
}: StackSelectionProps) {
  const [selectedId, setSelectedId] = useState<StackOptionId>(initialStack);

  const handleSelect = (id: StackOptionId) => {
    setSelectedId(id);
    onSelectStack?.(id);
  };

  const handleContinue = () => {
    onContinue?.(selectedId);
  };

  return (
    <div className="flex w-full select-none flex-col items-center justify-center px-4 py-6">
      {/* Top Brand Logo */}
      <div className="mb-3 flex items-center gap-2.5">
        <div className="flex size-8 items-center justify-center rounded-md bg-gradient-brand shadow-glow-sm">
          <svg
            className="size-4 text-on-primary"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m16 18 6-6-6-6" />
            <path d="m8 6-6 6 6 6" />
          </svg>
        </div>
        <span className="flex items-center text-h4 font-bold tracking-tight text-fg-primary">
          Dev<span className="text-primary-300">Quest</span>
        </span>
      </div>

      {/* Título e Subtítulo */}
      <div className="mb-6 flex w-full max-w-[750px] flex-col items-center text-center">
        <h2 className="text-h2 text-fg-primary sm:text-h1">
          Qual é a sua stack de interesse?
        </h2>
        <p className="mt-3.5 max-w-[580px] text-body-md font-medium text-fg-secondary sm:text-body-lg">
          Escolha a área que deseja focar para personalizarmos os seus desafios de programação.
        </p>
      </div>

      {/* Grid com 2 Cards em Glassmorphism - Front-End, Back-End */}
      <div className="w-full max-w-[680px] grid grid-cols-1 md:grid-cols-2 gap-6 my-4 items-stretch">
        {STACK_OPTIONS.map((stack) => {
          const isSelected = selectedId === stack.id;

          return (
            <div
              key={stack.id}
              onClick={() => handleSelect(stack.id)}
              className={`relative flex cursor-pointer flex-col items-center overflow-hidden rounded-xl p-7 text-center backdrop-blur-md transition-all duration-300 ${
                isSelected
                  ? "border-2 border-selected bg-surface-elevated/85 shadow-glow-sm"
                  : "border border-border-glass bg-surface-elevated/55 hover:border-border-glass-strong hover:bg-surface-elevated/70"
              }`}
            >
              {/* Checkmark no canto superior direito para o card selecionado */}
              {isSelected && (
                <div className="animate-in fade-in zoom-in-75 absolute top-4 right-4 flex size-6 items-center justify-center rounded-full bg-primary-600 shadow-sm duration-200">
                  <Image
                    src="/images/experience/check.svg"
                    alt="Selecionado"
                    width={11}
                    height={11}
                  />
                </div>
              )}

              {/* Box de Ícone Estilizado */}
              <div
                className={`mb-5 flex size-14 items-center justify-center rounded-lg border transition-transform duration-300 ${
                  isSelected ? "scale-105" : "scale-100"
                } ${
                  stack.id === "frontend"
                    ? "border-primary-500/40 bg-primary-500/15 text-primary-300"
                    : stack.id === "backend"
                      ? "border-accent-500/40 bg-accent-500/15 text-accent-500"
                      : "border-tertiary-400/40 bg-tertiary-400/15 text-tertiary-300"
                }`}
                style={{
                  backgroundColor:
                    stack.id === "frontend"
                      ? "rgba(108, 99, 255, 0.15)"
                      : "rgba(0, 210, 223, 0.15)",
                  border: `1px solid ${
                    stack.id === "frontend"
                      ? "rgba(108, 99, 255, 0.4)"
                      : "rgba(0, 210, 223, 0.4)"
                  }`,
                }}
              >
                {stack.id === "frontend" && (
                  <svg
                    className="size-7"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="16 18 22 12 16 6" />
                    <polyline points="8 6 2 12 8 18" />
                  </svg>
                )}

                {stack.id === "backend" && (
                  <svg
                    className="size-7"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <ellipse cx="12" cy="5" rx="9" ry="3" />
                    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                  </svg>
                )}
              </div>

              {/* Título da Stack */}
              <h3 className="mb-2 text-h4 font-bold tracking-tight text-fg-primary">
                {stack.title}
              </h3>

              {/* Descrição */}
              <p className="text-body-sm text-fg-secondary">
                {stack.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Ações Inferiores: Continuar e Voltar */}
      <div className="mt-8 flex w-full max-w-[370px] flex-col items-center">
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

export default StackSelection;
