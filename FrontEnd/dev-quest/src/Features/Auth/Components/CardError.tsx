"use client";

import React, { useEffect, useState } from "react";
import { AlertCircle, X } from "lucide-react";

export interface CardErrorProps {
  title?: string;
  message?: string;
  errorMessage?: string;
  onClose?: () => void;
  autoCloseDuration?: number; 
  showProgressBar?: boolean;
  className?: string;
}

export function CardError({
  title = "Falha na autenticação",
  message,
  errorMessage,
  onClose,
  autoCloseDuration = 4000,
  showProgressBar = true,
  className = "",
}: CardErrorProps) {
  const displayMessage =
    errorMessage || message || "Email ou senha incorretos. Tente novamente.";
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
      aria-live="assertive"
      className={`glass-panel relative flex min-h-28 max-h-40 w-full min-w-[300px] max-w-[380px] flex-col justify-between overflow-hidden border-error/30 bg-surface-elevated/90 p-5 transition-all duration-300 animate-in fade-in zoom-in-95 ${className}`}
    >
      <div className="pointer-events-none absolute -top-10 -right-8 size-28 rounded-full bg-error/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-8 size-28 rounded-full bg-primary-500/20 blur-2xl" />

      <div className="relative z-10 flex items-start gap-3.5">
        <div className="relative flex size-10 shrink-0 items-center justify-center rounded-lg bg-error text-on-primary shadow-sm ring-4 ring-error/15">
          <AlertCircle className="size-5 stroke-[2.4]" />
        </div>

        <div className="min-w-0 flex-1 pr-1">
          <h4 className="text-label-lg font-bold tracking-tight text-fg-primary">
            {title}
          </h4>
          <p className="mt-1 break-words text-body-sm text-fg-secondary">
            {displayMessage}
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar notificação de erro"
            className="btn-icon -mr-1.5 -mt-1.5 size-7"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {showProgressBar && autoCloseDuration > 0 && (
        <div className="relative z-10 mt-3 h-1 w-full overflow-hidden rounded-full bg-surface-glass">
          <div
            className="h-full rounded-full bg-error transition-[width] duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}

export default CardError;
