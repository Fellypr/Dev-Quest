"use client";

import { useState } from "react";
import { Map } from "lucide-react";

export type SideBarSection = "home" | "roadmaps";

export interface SideBarProps {
  activeSection?: SideBarSection;
  onNavigate?: (section: SideBarSection) => void;
}

function HomeIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4.5 shrink-0"
      fill="none"
      viewBox="0 0 18 18"
    >
      <path
        d="M3.75 7.5 9 3l5.25 4.5v6.75H3.75V7.5Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}



function DevQuestLogo({ isOpen }: { isOpen: boolean }) {
  return (
    <div aria-label="DevQuest" className="flex h-10 items-center gap-2 overflow-hidden">
      <span className="relative block size-9 shrink-0 bg-primary-500 [clip-path:polygon(28%_0,100%_0,100%_100%,28%_100%,0_72%,0_28%)]">
        <span className="absolute inset-2 bg-canvas [clip-path:polygon(35%_0,100%_0,65%_55%,100%_55%,100%_100%,0_100%,0_35%)]" />
      </span>
      <span
        className={`flex items-baseline text-h3 whitespace-nowrap transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0"}`}
      >
        <span className="text-fg-primary">Dev</span>
        <span className="text-primary-500">Quest</span>
      </span>
    </div>
  );
}

function LogoutIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-4.5 shrink-0"
      fill="none"
      viewBox="0 0 18 18"
    >
      <path
        d="M7.5 3.75H4.25a1 1 0 0 0-1 1v8.5a1 1 0 0 0 1 1H7.5M10.5 6l3 3-3 3M13.5 9H7"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function SideBar({
  activeSection = "home",
  onNavigate,
}: SideBarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const navItemBaseClass =
    "flex h-12 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus";

  return (
    <aside
      aria-label="Navegação principal"
      className={`flex min-h-screen flex-col gap-4 border-r border-border-subtle bg-canvas px-3 pb-5 pt-7 transition-all duration-300 ease-in-out ${
        isOpen ? "w-60" : "w-16"
      }`}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <div className="overflow-hidden">
        <DevQuestLogo isOpen={isOpen} />
      </div>

      <nav className="flex w-full flex-col gap-1.5 overflow-hidden">
        <button
          type="button"
          aria-current={activeSection === "home" ? "page" : undefined}
          onClick={() => onNavigate?.("home")}
          className={`${navItemBaseClass} ${
            activeSection === "home"
              ? "bg-surface-hover text-fg-primary"
              : "text-fg-secondary hover:bg-surface-hover hover:text-fg-primary"
          }`}
        >
          <HomeIcon />
          <span
            className={`text-body-md whitespace-nowrap transition-opacity duration-300 ${
              isOpen ? "opacity-100" : "opacity-0"
            }`}
          >
            Início
          </span>
        </button>

        <button
          type="button"
          aria-current={activeSection === "roadmaps" ? "page" : undefined}
          onClick={() => onNavigate?.("roadmaps")}
          className={`${navItemBaseClass} ${
            activeSection === "roadmaps"
              ? "bg-surface-hover text-fg-primary"
              : "text-fg-secondary hover:bg-surface-hover hover:text-fg-primary"
          }`}
        >
          <Map className="size-4.5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
          <span
            className={`text-body-md whitespace-nowrap transition-opacity duration-300 ${
              isOpen ? "opacity-100" : "opacity-0"
            }`}
          >
            Roadmaps
          </span>
        </button>
      </nav>

      <div className="min-h-px flex-1" />

      <section
        aria-label="Perfil do jogador"
        className={`${isOpen ? "card flex w-full shrink-0 flex-col gap-3 overflow-hidden p-2.5" : "flex flex-col justify-center -mr-1 gap-3"}`}
      >
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-secondary-600 bg-primary-950">
            <span className="text-h3 font-bold leading-none text-accent-400">
              L
            </span>
          </div>
          <span
            className={`text-label-lg text-fg-primary whitespace-nowrap transition-opacity duration-300 ${
              isOpen ? "opacity-100" : "opacity-0"
            }`}
          >
            Luiz
          </span>
        </div>

        {isOpen && (
          <button
            className="btn btn-danger h-9 w-full justify-start gap-2.5 px-3"
            type="button"
          >
            <span className="relative size-4.5 shrink-0 overflow-hidden">
              <LogoutIcon />
            </span>
            <span className="text-label-sm">Sair</span>
          </button>
        )}

        {!isOpen && (
          <button
            aria-label="Sair"
            className="btn btn-danger size-9 px-0"
            type="button"
          >
            <LogoutIcon />
          </button>
        )}
      </section>
    </aside>
  );
}