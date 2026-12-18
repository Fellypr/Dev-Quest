"use client";

import React from "react";

export interface ContinueButtonProps {
  onClick?: () => void;
  label: string;
  disabled?: boolean;
  className?: string;
}

export function ContinueButton({
  onClick,
  label,
  disabled = false,
  className = "",
}: ContinueButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`group flex w-full sm:w-auto items-center justify-center gap-2 rounded-[12px] bg-[#7d5cff] px-6 py-3 text-label-lg font-semibold text-white shadow-[0px_0px_16px_0px_rgba(125,92,255,0.4)] transition-[transform,background-color,box-shadow,opacity] duration-150 ease-out hover:bg-[#6c48ff] active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${className}`}
    >
      <span>{label}</span>
      <span
        aria-hidden="true"
        className="font-bold transition-transform duration-150 ease-out [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 motion-reduce:transform-none"
      >
        →
      </span>
    </button>
  );
}
