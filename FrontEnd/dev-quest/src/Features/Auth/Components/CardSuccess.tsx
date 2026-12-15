"use client";

import React, { useEffect, useState } from "react";
import { Check, X } from "lucide-react";

export interface CardSuccessProps {
  title?: string;
  message?: string;
  onClose?: () => void;
  autoCloseDuration?: number; // em milissegundos (ex: 3500)
  showProgressBar?: boolean;
  className?: string;
}

export function CardSuccess({
  title = "Login realizado com sucesso!",
  message = "Redirecionando para o seu dashboard...",
  onClose,
  autoCloseDuration = 3500,
  showProgressBar = true,
  className = "",
}: CardSuccessProps) {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!autoCloseDuration || autoCloseDuration <= 0) return;

    const intervalTime = 40;
    const totalSteps = autoCloseDuration / intervalTime;
    const decrement = 100 / totalSteps;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev <= decrement) {
          clearInterval(timer);
          onClose?.();
          return 0;
        }
        return prev - decrement;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [autoCloseDuration, onClose]);

  return (
    <div
      role="alert"
      aria-live="polite"
      className={`glass-panel relative flex min-h-28 max-h-40 w-full min-w-[300px] max-w-[380px] flex-col justify-between overflow-hidden border-success/30 bg-surface-elevated/90 p-5 transition-all duration-300 animate-in fade-in zoom-in-95 ${className}`}
    >
      {/* Iluminação de fundo (Radial Glows) */}
      <div className="pointer-events-none absolute -top-10 -right-8 size-28 rounded-full bg-success/15 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-8 size-28 rounded-full bg-primary-500/20 blur-2xl" />

      {/* Conteúdo Principal */}
      <div className="relative z-10 flex items-start gap-3.5">
        {/* Ícone de Sucesso */}
        <div className="relative flex size-10 shrink-0 items-center justify-center rounded-lg bg-success text-on-primary shadow-sm ring-4 ring-success/15">
          <Check className="size-5 stroke-[2.8]" />
        </div>

        {/* Textos */}
        <div className="min-w-0 flex-1 pr-1">
          <h4 className="text-label-lg font-bold tracking-tight text-fg-primary">
            {title}
          </h4>
          <p className="mt-1 break-words text-body-sm text-fg-secondary">
            {message}
          </p>
        </div>

        {/* Botão de Fechar */}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar notificação"
            className="btn-icon -mr-1.5 -mt-1.5 size-7"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* Barra de Progresso Fluida */}
      {showProgressBar && autoCloseDuration > 0 && (
        <div className="relative z-10 mt-3 h-1 w-full overflow-hidden rounded-full bg-surface-glass">
          <div
            className="h-full rounded-full bg-success transition-[width] duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}

export default CardSuccess;
