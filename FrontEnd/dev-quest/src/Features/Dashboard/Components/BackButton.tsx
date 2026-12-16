"use client";

import React from "react";

export interface BackButtonProps {
  onClick: () => void;
  label?: string;
  className?: string;
}

export function BackButton({
  onClick,
  label = "Voltar",
  className = "",
}: BackButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full sm:w-auto items-center justify-center gap-2 rounded-[12px] border border-[#263057] px-5 py-3 text-label-lg font-semibold text-[#aeb8d6] transition-colors hover:border-[#6559ff] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6559ff] cursor-pointer ${className}`}
    >
      <span aria-hidden="true">←</span>
      <span>{label}</span>
    </button>
  );
}
