"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import SpotlightCard from "@/components/SpotlightCard/SpotlightCard";
import { MOTION_SPRING } from "../Constants/motionPresets";

export interface SpecialtyCardProps {
  title: string;
  badgeText: string;
  badgeVariant?: "cyan" | "purple";
  description: string;
  icon: React.ReactNode;
  pillars: string[];
  isActive?: boolean;
  activeColor?: "cyan" | "purple";
  onClick?: () => void;
  className?: string;
}

const SPOTLIGHT_SURFACE_RESET = {
  "--spotlight-card-surface": "transparent",
  "--spotlight-card-border": "transparent",
  "--spotlight-card-shadow": "none",
} as React.CSSProperties;

export function SpecialtyCard({
  title,
  badgeText,
  badgeVariant = "cyan",
  description,
  icon,
  pillars,
  isActive = false,
  activeColor = "cyan",
  onClick,
  className = "",
}: SpecialtyCardProps) {
  const isCyan = activeColor === "cyan";

  return (
    <SpotlightCard
      spotlightColor={
        isCyan ? "rgba(20, 219, 255, 0.35)" : "rgba(156, 61, 255, 0.35)"
      }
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
            ? isCyan
              ? "border-[#14dbff] bg-[#10173d]/90 ring-2 ring-[#14dbff]/70 shadow-[0px_0px_24px_-4px_rgba(20,219,255,0.22)]"
              : "border-[#9c3dff] bg-[#10173d]/90 ring-2 ring-[#9c3dff]/70 shadow-[0px_0px_24px_-4px_rgba(156,61,255,0.22)]"
            : "border-[#1e2756] bg-[#090e24]/90 hover:border-[#2a3875]"
        }`}
      >
        {/* Top Row: Icon Box & Radio Button */}
        <div className="flex w-full items-center justify-between">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-md border border-[#1e2756] bg-[#090e24] p-2.5">
            <span
              className={`text-h4 leading-none ${
                badgeVariant === "cyan" ? "text-[#14dbff]" : "text-[#9c3dff]"
              }`}
            >
              {icon}
            </span>
          </div>

          <div
            className={`flex size-6 shrink-0 items-center justify-center rounded-full transition-colors duration-150 ${
              isActive
                ? isCyan
                  ? "bg-[#14dbff] text-[#020618]"
                  : "bg-[#9c3dff] text-[#020618]"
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
              {title}
            </h3>

            <span
              className={`rounded-xs px-1.5 py-0.5 text-[10px] font-bold tracking-wider uppercase border ${
                badgeVariant === "cyan"
                  ? "border-[rgba(20,219,255,0.4)] bg-[rgba(20,219,255,0.15)] text-[#14dbff]"
                  : "border-[rgba(156,61,255,0.4)] bg-[rgba(156,61,255,0.15)] text-[#9c3dff]"
              }`}
            >
              {badgeText}
            </span>
          </div>

          <p className="max-w-96 text-[12px] leading-relaxed text-[#a3adc7]">
            {description}
          </p>
        </div>

        {/* Divider */}
        <div className="h-px w-full shrink-0 bg-[#161f3b]" />

        {/* Stacks / Pillars Block */}
        <div className="flex w-full flex-col gap-2 items-start">
          <p className="text-[10px] font-semibold tracking-wider text-[#808cad] uppercase">
            PILARES DO ROADMAP:
          </p>

          <div className="flex flex-wrap gap-1.5 items-start">
            {pillars.map((tag) => (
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

export interface SpecialtyCardSimpleProps {
  isActive?: boolean;
  onClick?: () => void;
  className?: string;
}

export function CardDesenvolvimentoWeb({
  isActive = false,
  onClick,
  className,
}: SpecialtyCardSimpleProps) {
  return (
    <SpecialtyCard
      title="Desenvolvimento Web"
      badgeText="POPULAR"
      badgeVariant="cyan"
      activeColor="cyan"
      description="Aplicações modernas, ecossistemas SPA/SSR, APIs distribuídas e interfaces com foco em web standards e performance."
      icon="🌐"
      pillars={["React / Next.js", "TypeScript", "Node.js", "APIs REST/GraphQL"]}
      isActive={isActive}
      onClick={onClick}
      className={className}
    />
  );
}

export function CardDesenvolvimentoMobile({
  isActive = false,
  onClick,
  className,
}: SpecialtyCardSimpleProps) {
  return (
    <SpecialtyCard
      title="Desenvolvimento Mobile"
      badgeText="EM ALTA"
      badgeVariant="purple"
      activeColor="purple"
      description="Aplicações nativas e híbridas de alta fluidez para iOS e Android, aproveitando sensores, arquitetura local e modo offline."
      icon="📱"
      pillars={["React Native", "Flutter", "Swift / Kotlin", "Offline-First"]}
      isActive={isActive}
      onClick={onClick}
      className={className}
    />
  );
}
