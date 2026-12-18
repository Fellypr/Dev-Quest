"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import SpotlightCard from "@/components/SpotlightCard/SpotlightCard";
import { StackCardData } from "../Types/SelectStack.Type";
import { MOTION_SPRING } from "../Constants/motionPresets";

export interface StackCardProps {
  card: StackCardData;
  isActive?: boolean;
  onClick?: () => void;
  className?: string;
}

const SPOTLIGHT_SURFACE_RESET = {
  "--spotlight-card-surface": "transparent",
  "--spotlight-card-border": "transparent",
  "--spotlight-card-shadow": "none",
} as React.CSSProperties;

const COLOR_STYLES = {
  cyan: {
    spotlight: "rgba(20, 219, 255, 0.35)",
    activeBorder: "border-[#14dbff] ring-2 ring-[#14dbff]/70",
    activeBg: "bg-[#10173d]/90",
    activeShadow: "shadow-[0px_4px_20px_-2px_rgba(20,219,255,0.25)]",
    radioActive: "bg-[#14dbff] text-[#020618]",
    iconColor: "text-[#14dbff]",
    badge:
      "border-[rgba(20,219,255,0.4)] bg-[rgba(20,219,255,0.15)] text-[#14dbff]",
  },
  green: {
    spotlight: "rgba(16, 185, 129, 0.35)",
    activeBorder: "border-[#10b981] ring-2 ring-[#10b981]/70",
    activeBg: "bg-[#0a1828]/90",
    activeShadow: "shadow-[0px_4px_20px_-2px_rgba(16,185,129,0.25)]",
    radioActive: "bg-[#10b981] text-[#020618]",
    iconColor: "text-[#10b981]",
    badge:
      "border-[rgba(16,185,129,0.4)] bg-[rgba(16,185,129,0.15)] text-[#10b981]",
  },
};

export function StackCard({
  card,
  isActive = false,
  onClick,
  className = "",
}: StackCardProps) {
  const styles = COLOR_STYLES[card.color];

  return (
    <SpotlightCard
      spotlightColor={styles.spotlight}
      intensity={0.18}
      borderGlow={0.45}
      spotlightSize={280}
      style={SPOTLIGHT_SURFACE_RESET}
      className={`w-full max-w-[432px] rounded-xl ${className}`}
    >
      <article
        onClick={onClick}
        role="button"
        tabIndex={0}
        aria-pressed={isActive}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick?.();
          }
        }}
        className={`group relative flex w-full min-h-[330px] flex-col items-start gap-3.5 rounded-xl border p-6 transition-[transform,border-color,background-color,box-shadow] duration-150 ease-out select-none cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 active:scale-[0.985] motion-reduce:transform-none motion-reduce:active:scale-100 ${
          isActive
            ? `${styles.activeBorder} ${styles.activeBg} ${styles.activeShadow}`
            : "border-[#1e2756] bg-[#090e24]/90 hover:border-[#2a3875]"
        }`}
      >
        {/* Top Row: Icon Box & Radio Indicator */}
        <div className="flex w-full items-center justify-between">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-md border border-[#1e2756] bg-[#090e24] p-2.5">
            <span className={`text-h4 leading-none ${styles.iconColor}`}>
              {card.icon}
            </span>
          </div>

          <div
            className={`flex size-6 shrink-0 items-center justify-center rounded-full transition-colors duration-150 ${
              isActive
                ? styles.radioActive
                : "border border-[#1e2756] bg-[#090e24]"
            }`}
          >
            <AnimatePresence initial={false}>
              {isActive && (
                <motion.span
                  key="check"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={MOTION_SPRING.check}
                  className="text-[13px] font-bold leading-none"
                >
                  ✓
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Body Info */}
        <div className="flex w-full flex-col gap-1.5 items-start">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-h4 font-bold text-[#f8fafc] whitespace-nowrap">
              {card.title}
            </h3>

            <span
              className={`rounded-xs px-1.5 py-0.5 text-[10px] font-bold tracking-wider uppercase border ${styles.badge}`}
            >
              {card.badgeText}
            </span>
          </div>

          <p className="max-w-96 text-[12px] leading-relaxed text-[#a3adc7]">
            {card.description}
          </p>
        </div>

        {/* Divider */}
        <div className="h-px w-full shrink-0 bg-[#161f3b]" />

        {/* Pilares Block */}
        <div className="flex w-full flex-col gap-2 items-start">
          <p className="text-[10px] font-semibold tracking-wider text-[#808cad] uppercase">
            PILARES DO ROADMAP:
          </p>

          <div className="flex flex-wrap gap-1.5 items-start">
            {card.pillars.map((tag) => (
              <span
                key={tag}
                className="rounded-sm border border-[#1e2756] bg-[#090e24] px-2 py-1 text-[11px] font-medium text-[#f8fafc] whitespace-nowrap"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </article>
    </SpotlightCard>
  );
}
