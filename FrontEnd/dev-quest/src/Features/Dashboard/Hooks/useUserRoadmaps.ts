"use client";

import { useCallback, useMemo, useState } from "react";
import { useUserPreferences } from "@/Features/Presentation";
import {
  RoadmapBadgeTone,
  RoadmapStep,
  UserRoadmapItem,
} from "../Types/RoadmapsList.Type";

const DEFAULT_ROADMAPS: UserRoadmapItem[] = [
  {
    id: "javascript",
    technology: "JavaScript",
    shortLabel: "JS",
    badgeTone: "yellow",
    trailTitle: "Seu caminho no JavaScript",
    trailSubtitle: "Avance etapa por etapa até concluir o roadmap.",
    nextStepTitle: "Condicionais",
    nextStepDescription: "Aprenda a tomar decisões no seu código.",
    nextAchievementTitle: "Dominar condicionais",
    progress: 25,
    lastActivity: "1 dia atrás",
    steps: [
      {
        id: "js-fundamentos",
        title: "Fundamentos",
        description: "Sintaxe, variáveis e tipos",
        status: "completed",
      },
      {
        id: "js-condicionais",
        title: "Condicionais",
        description: "if, else e tomada de decisão",
        status: "in_progress",
      },
      {
        id: "js-lacos",
        title: "Laços de repetição",
        description: "for, while e iterações",
        status: "next",
      },
      {
        id: "js-funcoes",
        title: "Funções",
        description: "Parâmetros, retorno e escopo",
        status: "locked",
      },
      {
        id: "js-arrays-objetos",
        title: "Arrays e objetos",
        description: "Coleções e manipulação de dados",
        status: "locked",
      },
    ],
  },
  {
    id: "csharp",
    technology: "C#",
    shortLabel: "C#",
    badgeTone: "purple",
    trailTitle: "Seu caminho no C#",
    trailSubtitle: "Avance etapa por etapa até concluir o roadmap.",
    nextStepTitle: "Condicionais",
    nextStepDescription: "Aprenda a tomar decisões no seu código.",
    nextAchievementTitle: "Dominar estruturas condicionais em C#",
    progress: 25,
    lastActivity: "1 dia atrás",
    steps: [
      {
        id: "cs-fundamentos",
        title: "Fundamentos do .NET",
        description: "Tipos primitivos, variáveis e sintaxe",
        status: "completed",
      },
      {
        id: "cs-condicionais",
        title: "Condicionais",
        description: "if, else, switch e pattern matching",
        status: "in_progress",
      },
      {
        id: "cs-lacos",
        title: "Laços de repetição",
        description: "for, foreach e while",
        status: "next",
      },
      {
        id: "cs-poo",
        title: "Orientação a Objetos",
        description: "Classes, interfaces e encapsulamento",
        status: "locked",
      },
      {
        id: "cs-linq",
        title: "Coleções e LINQ",
        description: "Listas, dicionários e consultas",
        status: "locked",
      },
    ],
  },
  {
    id: "typescript",
    technology: "TypeScript",
    shortLabel: "TS",
    badgeTone: "cyan",
    trailTitle: "Seu caminho no TypeScript",
    trailSubtitle: "Avance etapa por etapa até concluir o roadmap.",
    nextStepTitle: "Interfaces e Types",
    nextStepDescription: "Modele contratos seguros para suas aplicações.",
    nextAchievementTitle: "Dominar tipagem estática",
    progress: 40,
    lastActivity: "2 dias atrás",
    steps: [
      {
        id: "ts-fundamentos",
        title: "Tipos básicos",
        description: "Inferência, primitivos e arrays",
        status: "completed",
      },
      {
        id: "ts-funcoes",
        title: "Funções tipadas",
        description: "Parâmetros opcionais e retornos",
        status: "completed",
      },
      {
        id: "ts-interfaces",
        title: "Interfaces e Types",
        description: "Composição, uniões e interseções",
        status: "in_progress",
      },
      {
        id: "ts-generics",
        title: "Generics",
        description: "Componentes e utilitários reutilizáveis",
        status: "next",
      },
      {
        id: "ts-utility-types",
        title: "Utility Types",
        description: "Partial, Pick, Omit e Record",
        status: "locked",
      },
    ],
  },
];

function getShortLabel(technology: string): string {
  const normalized = technology.trim().toLowerCase();
  const map: Record<string, string> = {
    javascript: "JS",
    typescript: "TS",
    "c#": "C#",
    "node.js": "Node",
    "next.js": "Next",
    "react native": "RN",
    "spring boot": "SB",
    "asp.net core": ".NET",
    "ruby on rails": "RoR",
    "elixir / phoenix": "Ex",
  };
  if (map[normalized]) return map[normalized];
  return technology.slice(0, 3).toUpperCase();
}

function getBadgeTone(technology: string): RoadmapBadgeTone {
  const normalized = technology.trim().toLowerCase();
  if (normalized.includes("javascript")) return "yellow";
  if (
    normalized.includes("flutter") ||
    normalized.includes("react") ||
    normalized.includes("typescript") ||
    normalized.includes("go") ||
    normalized.includes("dart")
  ) {
    return "cyan";
  }
  if (
    normalized.includes("node") ||
    normalized.includes("spring") ||
    normalized.includes("django") ||
    normalized.includes("fastapi")
  ) {
    return "emerald";
  }
  return "purple";
}

function buildStepsForTechnology(technology: string): RoadmapStep[] {
  const slug = technology.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return [
    {
      id: `${slug}-setup`,
      title: "Fundamentos",
      description: `Ambiente, sintaxe e base de ${technology}`,
      status: "completed",
    },
    {
      id: `${slug}-estruturas`,
      title: "Estruturas essenciais",
      description: "Fluxo de controle, componentes e boas práticas",
      status: "in_progress",
    },
    {
      id: `${slug}-padroes`,
      title: "Padrões de projeto",
      description: "Organização modular e reutilização",
      status: "next",
    },
    {
      id: `${slug}-testes`,
      title: "Testes e qualidade",
      description: "Validação automatizada e depuração",
      status: "locked",
    },
    {
      id: `${slug}-projeto`,
      title: "Projeto prático",
      description: `Aplicação completa com ${technology}`,
      status: "locked",
    },
  ];
}

export function useUserRoadmaps() {
  const { preferences } = useUserPreferences();

  const roadmaps = useMemo<UserRoadmapItem[]>(() => {
    if (!preferences?.language) {
      return DEFAULT_ROADMAPS;
    }

    const prefLang = preferences.language.trim();
    const existingIndex = DEFAULT_ROADMAPS.findIndex(
      (item) => item.technology.toLowerCase() === prefLang.toLowerCase()
    );

    if (existingIndex !== -1) {
      const existing = DEFAULT_ROADMAPS[existingIndex];
      const others = DEFAULT_ROADMAPS.filter((_, idx) => idx !== existingIndex);
      return [
        {
          ...existing,
          lastActivity: "Agora mesmo",
        },
        ...others,
      ];
    }

    const customRoadmap: UserRoadmapItem = {
      id: `user-${prefLang.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      technology: prefLang,
      shortLabel: getShortLabel(prefLang),
      badgeTone: getBadgeTone(prefLang),
      trailTitle: `Seu caminho em ${prefLang}`,
      trailSubtitle: "Avance etapa por etapa até concluir o roadmap.",
      nextStepTitle: "Estruturas essenciais",
      nextStepDescription: `Domine os pilares práticos de ${prefLang} na sua trilha.`,
      nextAchievementTitle: `Dominar fundamentos de ${prefLang}`,
      progress: 20,
      lastActivity: "Agora mesmo",
      steps: buildStepsForTechnology(prefLang),
    };

    return [customRoadmap, ...DEFAULT_ROADMAPS];
  }, [preferences]);

  const [selectedRoadmapId, setSelectedRoadmapId] = useState<string>(
    () => roadmaps[0]?.id ?? ""
  );

  const selectedRoadmap = useMemo<UserRoadmapItem | null>(() => {
    if (roadmaps.length === 0) return null;
    return (
      roadmaps.find((item) => item.id === selectedRoadmapId) ?? roadmaps[0]
    );
  }, [roadmaps, selectedRoadmapId]);

  const resolvedSelectedId = selectedRoadmap?.id ?? "";

  const selectRoadmap = useCallback((roadmapId: string) => {
    setSelectedRoadmapId(roadmapId);
  }, []);

  return {
    roadmaps,
    selectedRoadmapId: resolvedSelectedId,
    selectedRoadmap,
    selectRoadmap,
  };
}
