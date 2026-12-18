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
      className={`group flex w-full sm:w-auto items-center justify-center gap-2 rounded-[12px] border border-[#263057] px-5 py-3 text-label-lg font-semibold text-[#aeb8d6] transition-[transform,border-color,color] duration-150 ease-out hover:border-[#6559ff] hover:text-white active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6559ff] cursor-pointer ${className}`}
    >
      <span
        aria-hidden="true"
        className="transition-transform duration-150 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-x-0.5 motion-reduce:transform-none"
      >
        ←
      </span>
      <span>{label}</span>
    </button>
  );
}
