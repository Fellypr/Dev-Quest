"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { createTechGridItemVariants } from "@/Features/Dashboard/Constants/motionPresets";
import {
  SiSpringboot,
  SiDotnet,
  SiNodedotjs,
  SiFastapi,
  SiDjango,
  SiLaravel,
  SiGo,
  SiRubyonrails,
  SiElixir,
  SiRust,
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiTailwindcss,
  SiHtml5,
  SiCss,
  SiVuedotjs,
  SiAngular,
  SiBootstrap,
  SiFlutter,
  SiDart,
  SiSwift,
  SiKotlin,
} from "react-icons/si";

export interface TechItem {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  paddingClass?: string;
  color?: string;
}

export const DEFAULT_BACKEND_TECH_LIST: TechItem[] = [
  {
    id: "spring-boot",
    name: "Spring Boot",
    icon: SiSpringboot,
    paddingClass: "py-4 px-[2px]",
    color: "#6DB33F",
  },
  {
    id: "aspnet-core",
    name: "ASP.NET Core",
    icon: SiDotnet,
    paddingClass: "py-4 px-[2px]",
    color: "#512BD4",
  },
  {
    id: "nodejs",
    name: "Node.js",
    icon: SiNodedotjs,
    paddingClass: "py-[11px] px-[2px]",
    color: "#5FA04E",
  },
  {
    id: "fastapi",
    name: "FastAPI",
    icon: SiFastapi,
    paddingClass: "py-4 px-[2px]",
    color: "#009688",
  },
  {
    id: "django",
    name: "Django",
    icon: SiDjango,
    paddingClass: "py-4 px-[2px]",
    color: "#092E20",
  },
  {
    id: "laravel",
    name: "Laravel",
    icon: SiLaravel,
    paddingClass: "py-4 px-[2px]",
    color: "#FF2D20",
  },
  {
    id: "go",
    name: "Go",
    icon: SiGo,
    paddingClass: "py-[11px] px-[2px]",
    color: "#00ADD8",
  },
  {
    id: "ruby-on-rails",
    name: "Ruby on Rails",
    icon: SiRubyonrails,
    paddingClass: "py-4 px-[2px]",
    color: "#D30001",
  },
  {
    id: "elixir-phoenix",
    name: "Elixir / Phoenix",
    icon: SiElixir,
    paddingClass: "py-4 px-[2px]",
    color: "#4B275F",
  },
  {
    id: "rust",
    name: "Rust",
    icon: SiRust,
    paddingClass: "py-4 px-[2px]",
    color: "#DEA584",
  },
];

export const DEFAULT_FRONTEND_TECH_LIST: TechItem[] = [
  {
    id: "react",
    name: "React",
    icon: SiReact,
    paddingClass: "py-4 px-[2px]",
    color: "#61DAFB",
  },
  {
    id: "nextjs",
    name: "Next.js",
    icon: SiNextdotjs,
    paddingClass: "py-4 px-[2px]",
    color: "#FFFFFF",
  },
  {
    id: "html5",
    name: "HTML5",
    icon: SiHtml5,
    paddingClass: "py-4 px-[2px]",
    color: "#E34F26",
  },
  {
    id: "vuejs",
    name: "Vue.js",
    icon: SiVuedotjs,
    paddingClass: "py-4 px-[2px]",
    color: "#4FC08D",
  },
  {
    id: "angular",
    name: "Angular",
    icon: SiAngular,
    paddingClass: "py-4 px-[2px]",
    color: "#DD0031",
  },
];

export const DEFAULT_MOBILE_TECH_LIST: TechItem[] = [
  {
    id: "flutter",
    name: "Flutter",
    icon: SiFlutter,
    paddingClass: "py-4 px-[2px]",
    color: "#02569B",
  },
  {
    id: "react-native",
    name: "React Native",
    icon: SiReact,
    paddingClass: "py-4 px-[2px]",
    color: "#61DAFB",
  },
  {
    id: "swift",
    name: "Swift",
    icon: SiSwift,
    paddingClass: "py-4 px-[2px]",
    color: "#F05138",
  },
  {
    id: "kotlin",
    name: "Kotlin",
    icon: SiKotlin,
    paddingClass: "py-4 px-[2px]",
    color: "#7F52FF",
  },
  {
    id: "dart",
    name: "Dart",
    icon: SiDart,
    paddingClass: "py-4 px-[2px]",
    color: "#0175C2",
  },
];

export function getTechListByArea(
  areaLabel: string,
  stack?: "frontend" | "backend" | "fullstack",
  fullstackPhase: "frontend" | "backend" = "frontend"
): TechItem[] {
  const normalized = areaLabel.toLowerCase();

  if (normalized.includes("mobile")) {
    return DEFAULT_MOBILE_TECH_LIST;
  }

  // Desenvolvimento Web
  if (stack === "frontend" || (stack === "fullstack" && fullstackPhase === "frontend")) {
    return DEFAULT_FRONTEND_TECH_LIST;
  }

  if (stack === "backend" || (stack === "fullstack" && fullstackPhase === "backend")) {
    return DEFAULT_BACKEND_TECH_LIST;
  }

  return DEFAULT_FRONTEND_TECH_LIST;
}

export interface TechGridProps {
  items?: TechItem[];
  selectedId?: string | string[];
  onSelect?: (item: TechItem) => void;
  className?: string;
  cardClassName?: string;
}

export function TechGrid({
  items = DEFAULT_BACKEND_TECH_LIST,
  selectedId,
  onSelect,
  className,
  cardClassName,
}: TechGridProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());

  const isSelected = (item: TechItem) => {
    if (!selectedId) return false;
    if (Array.isArray(selectedId)) {
      return selectedId.includes(item.id) || selectedId.includes(item.name);
    }
    return selectedId === item.id || selectedId === item.name;
  };

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-center gap-4 w-full max-w-[706px]",
        className
      )}
    >
      {items.map((item, index) => {
        const Icon = item.icon;
        const active = isSelected(item);

        return (
          <motion.div
            key={item.id}
            variants={createTechGridItemVariants(index, shouldReduceMotion)}
            initial="hidden"
            animate="shown"
            role={onSelect ? "button" : undefined}
            tabIndex={onSelect ? 0 : undefined}
            aria-pressed={onSelect ? active : undefined}
            onClick={() => onSelect?.(item)}
            onKeyDown={(e) => {
              if (onSelect && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                onSelect(item);
              }
            }}
            className={cn(
              "w-[100px] flex flex-col items-center justify-center gap-1.5",
              "rounded-xl bg-surface-glass border border-border-glass",
              "shadow-sm",
              "transition-[transform,border-color,background-color,box-shadow] duration-150 ease-out backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus motion-reduce:transform-none",
              item.paddingClass || "py-4 px-0.5",
              onSelect &&
                "cursor-pointer [@media(hover:hover)_and_(pointer:fine)]:hover:scale-[1.03] [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-0.5 hover:bg-surface-glass-hover hover:border-border-glass-strong active:scale-[0.97] motion-reduce:active:scale-100",
              active && "border-selected bg-surface-glass-hover ring-2 ring-selected/50 shadow-glow-sm",
              cardClassName
            )}
          >
            <div className="w-[50px] h-[40px] flex items-center justify-center">
              <Icon
                className="w-full h-full object-contain transition-colors duration-150"
                style={{ color: active ? item.color || "var(--color-fg-primary)" : "var(--color-fg-primary)" }}
              />
            </div>
            <span className="text-body-sm font-bold text-fg-primary text-center select-none px-1">
              {item.name}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

export default TechGrid;
