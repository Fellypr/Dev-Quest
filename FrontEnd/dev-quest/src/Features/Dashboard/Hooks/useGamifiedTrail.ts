"use client";

import { useCallback, useMemo, useState } from "react";
import { useUserPreferences } from "@/Features/Presentation";
import { UserRoadmapItem } from "../Types/RoadmapsList.Type";
import {
  GamifiedTrailData,
  TrailBossQuest,
  TrailLessonItem,
} from "../Types/GamifiedTrail.Type";

const LEVEL_LABELS: Record<string, string> = {
  estagiario: "Estagiário",
  junior: "Júnior",
  pleno: "Pleno",
  senior: "Sênior",
};

const TRAIL_PRESETS: Record<string, Omit<GamifiedTrailData, "levelLabel">> = {
  "c#": {
    id: "trail-csharp",
    areaStackBadge: "DESENVOLVIMENTO WEB // BACKEND",
    technologyBadge: "C# / .NET",
    totalXp: 0,
    goalTotalXp: 780,
    unit: {
      id: "unit-csharp-01",
      topicBadge: "TÓPICO 01 // FUNDAMENTOS DE C#",
      title: "Fundamentos de C#",
      description:
        "Aprenda tipos primitivos, estruturas de decisão, laços e POO para construir seu primeiro CRUD.",
      currentXp: 0,
      goalXp: 80,
      lessons: [
        {
          id: "csharp-lesson-01",
          order: 1,
          title: "Variáveis, Tipos e Operadores",
          shortSubtitle: "int, string, bool, double e operadores",
          description:
            "Aprenda os tipos primitivos (int, string, bool, double), conversão de tipos, operadores aritméticos e lógicos, além de boas práticas.",
          xpReward: 25,
          status: "available",
        },
        {
          id: "csharp-lesson-02",
          order: 2,
          title: "Estruturas de Controle de Fluxo",
          shortSubtitle: "if/else, switch, laços for, while e foreach",
          description:
            "Domine decisões condicionais, pattern matching básico e estruturas de repetição para controlar o fluxo da aplicação.",
          xpReward: 25,
          status: "locked",
        },
        {
          id: "csharp-lesson-03",
          order: 3,
          title: "Programação Orientada a Objetos Básica",
          shortSubtitle: "Classes, objetos, encapsulamento e herança",
          description:
            "Estruture entidades com classes, propriedades, construtores, encapsulamento e herança em C#.",
          xpReward: 30,
          status: "locked",
        },
      ],
      bossQuest: {
        id: "csharp-boss-01",
        kicker: "DESAFIO PRÁTICO DO TÓPICO",
        milestoneKicker: "DESAFIO PRÁTICO DA UNIDADE",
        title: "Construir CRUD em Console (.NET CLI)",
        milestoneTitle: "Aplicativo de Console CRUD (.NET CLI)",
        description:
          "Construir um aplicativo de console que gerencie uma lista de tarefas (CRUD) utilizando apenas recursos da linguagem C# (.NET CLI).",
        xpReward: 80,
        isUnlocked: false,
        lockedReason:
          "Bloqueado • Conclua as 3 lições para desbloquear o desafio",
      },
    },
  },
  javascript: {
    id: "trail-javascript",
    areaStackBadge: "DESENVOLVIMENTO WEB // FRONTEND",
    technologyBadge: "JAVASCRIPT / ES6+",
    totalXp: 25,
    goalTotalXp: 780,
    unit: {
      id: "unit-js-01",
      topicBadge: "TÓPICO 01 // FUNDAMENTOS DE JAVASCRIPT",
      title: "Fundamentos de JavaScript",
      description:
        "Domine variáveis, condicionais, laços e funções modernas para criar lógica interativa na web.",
      currentXp: 25,
      goalXp: 80,
      lessons: [
        {
          id: "js-lesson-01",
          order: 1,
          title: "Sintaxe, Variáveis e Tipos",
          shortSubtitle: "let, const, primitivos e operadores",
          description:
            "Entenda escopo de bloco com let/const, tipos primitivos, coerção e operadores essenciais do JavaScript moderno.",
          xpReward: 25,
          status: "completed",
        },
        {
          id: "js-lesson-02",
          order: 2,
          title: "Condicionais e Tomada de Decisão",
          shortSubtitle: "if/else, ternário, switch e short-circuit",
          description:
            "Aprenda a tomar decisões limpas no seu código usando condicionais, operadores lógicos e avaliação em curto-circuito.",
          xpReward: 25,
          status: "available",
        },
        {
          id: "js-lesson-03",
          order: 3,
          title: "Laços, Arrays e Funções",
          shortSubtitle: "for, map, filter, reduce e arrow functions",
          description:
            "Manipule coleções de dados de forma declarativa e crie funções reutilizáveis com ES6+.",
          xpReward: 30,
          status: "locked",
        },
      ],
      bossQuest: {
        id: "js-boss-01",
        kicker: "DESAFIO PRÁTICO DO TÓPICO",
        milestoneKicker: "DESAFIO PRÁTICO DA UNIDADE",
        title: "Gerenciador de Tarefas em JavaScript",
        milestoneTitle: "Mini App de Tarefas com Filtros (JS)",
        description:
          "Implemente filtros, adição e conclusão de tarefas usando arrays, condicionais e funções puras em JavaScript.",
        xpReward: 80,
        isUnlocked: false,
        lockedReason:
          "Bloqueado • Conclua as 3 lições para desbloquear o desafio",
      },
    },
  },
  typescript: {
    id: "trail-typescript",
    areaStackBadge: "DESENVOLVIMENTO WEB // FRONTEND",
    technologyBadge: "TYPESCRIPT",
    totalXp: 50,
    goalTotalXp: 780,
    unit: {
      id: "unit-ts-01",
      topicBadge: "TÓPICO 01 // TIPAGEM ESTÁTICA",
      title: "Fundamentos de TypeScript",
      description:
        "Modele contratos seguros com interfaces, uniões discriminadas e generics reutilizáveis.",
      currentXp: 50,
      goalXp: 80,
      lessons: [
        {
          id: "ts-lesson-01",
          order: 1,
          title: "Inferência e Tipos Primitivos",
          shortSubtitle: "string, number, boolean, arrays e tuplas",
          description:
            "Configure o compilador strict e use inferência inteligente para eliminar bugs em tempo de desenvolvimento.",
          xpReward: 25,
          status: "completed",
        },
        {
          id: "ts-lesson-02",
          order: 2,
          title: "Interfaces, Types e Uniões",
          shortSubtitle: "Composição de contratos e narrowing",
          description:
            "Crie modelos expressivos com interfaces, type aliases, union types e type guards seguros.",
          xpReward: 25,
          status: "available",
        },
        {
          id: "ts-lesson-03",
          order: 3,
          title: "Generics e Utility Types",
          shortSubtitle: "Partial, Pick, Omit, Record e constraints",
          description:
            "Escreva funções e componentes altamente reutilizáveis preservando 100% da inferência de tipos.",
          xpReward: 30,
          status: "locked",
        },
      ],
      bossQuest: {
        id: "ts-boss-01",
        kicker: "DESAFIO PRÁTICO DO TÓPICO",
        milestoneKicker: "DESAFIO PRÁTICO DA UNIDADE",
        title: "SDK Tipado de Pedidos (TypeScript)",
        milestoneTitle: "Biblioteca Tipada com Generics (TS)",
        description:
          "Crie um módulo de domínio com contratos estritos, validação de estados e helpers genéricos em TypeScript.",
        xpReward: 80,
        isUnlocked: false,
        lockedReason:
          "Bloqueado • Conclua as 3 lições para desbloquear o desafio",
      },
    },
  },
};

function buildDynamicTrail(
  technology: string,
  areaLabel: string,
  stackLabel: string | undefined,
  levelLabel: string
): GamifiedTrailData {
  const cleanTech = technology.trim() || "C#";
  const upperTech = cleanTech.toUpperCase();
  const slug = cleanTech.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const areaStack = stackLabel
    ? `${areaLabel.toUpperCase()} // ${stackLabel.toUpperCase()}`
    : areaLabel.toUpperCase();

  return {
    id: `trail-${slug}`,
    areaStackBadge: areaStack,
    technologyBadge: upperTech,
    levelLabel,
    totalXp: 0,
    goalTotalXp: 780,
    unit: {
      id: `unit-${slug}-01`,
      topicBadge: `TÓPICO 01 // FUNDAMENTOS DE ${upperTech}`,
      title: `Fundamentos de ${cleanTech}`,
      description: `Aprenda a sintaxe essencial, estruturas de controle e organização modular para construir seu primeiro projeto em ${cleanTech}.`,
      currentXp: 0,
      goalXp: 80,
      lessons: [
        {
          id: `${slug}-lesson-01`,
          order: 1,
          title: `Base e Sintaxe de ${cleanTech}`,
          shortSubtitle: "Ambiente, variáveis, tipos e primeiras funções",
          description: `Explore os blocos fundamentais de ${cleanTech}, organização inicial do projeto e boas práticas de escrita.`,
          xpReward: 25,
          status: "available",
        },
        {
          id: `${slug}-lesson-02`,
          order: 2,
          title: "Estruturas de Controle e Fluxo",
          shortSubtitle: "Condicionais, iterações e tratamento de estados",
          description: `Modele fluxos decisórios, listas e transformações de dados com clareza em ${cleanTech}.`,
          xpReward: 25,
          status: "locked",
        },
        {
          id: `${slug}-lesson-03`,
          order: 3,
          title: "Arquitetura e Componentes Reutilizáveis",
          shortSubtitle: "Modularização, abstrações e boas práticas",
          description: `Estruture funcionalidades desacopladas e fáceis de testar aplicando os padrões idiomáticos de ${cleanTech}.`,
          xpReward: 30,
          status: "locked",
        },
      ],
      bossQuest: {
        id: `${slug}-boss-01`,
        kicker: "DESAFIO PRÁTICO DO TÓPICO",
        milestoneKicker: "DESAFIO PRÁTICO DA UNIDADE",
        title: `Projeto Prático Inicial em ${cleanTech}`,
        milestoneTitle: `Aplicação Prática CRUD (${cleanTech})`,
        description: `Construa uma aplicação funcional completa aplicando os fundamentos aprendidos nesta unidade de ${cleanTech}.`,
        xpReward: 80,
        isUnlocked: false,
        lockedReason:
          "Bloqueado • Conclua as 3 lições para desbloquear o desafio",
      },
    },
  };
}

export function useGamifiedTrail(
  roadmap?: UserRoadmapItem | null,
  onStartLessonCallback?: (
    lesson: TrailLessonItem,
    trail: GamifiedTrailData
  ) => void,
  onOpenChallengeCallback?: (
    challenge: TrailBossQuest,
    trail: GamifiedTrailData
  ) => void
) {
  const { preferences } = useUserPreferences();

  const trailData = useMemo<GamifiedTrailData>(() => {
    const rawLevel = preferences?.level?.toLowerCase() || "estagiario";
    const levelLabel = LEVEL_LABELS[rawLevel] || preferences?.level || "Estagiário";
    const technology = roadmap?.technology || preferences?.language || "C#";
    const preset = TRAIL_PRESETS[technology.trim().toLowerCase()];

    if (preset) {
      return {
        ...preset,
        levelLabel,
      };
    }

    const areaLabel = preferences?.area?.label || "Desenvolvimento Web";
    const stackLabel =
      areaLabel.toLowerCase().includes("mobile")
        ? "Mobile"
        : preferences?.stack === "backend"
          ? "Backend"
          : preferences?.stack === "frontend"
            ? "Frontend"
            : undefined;

    return buildDynamicTrail(technology, areaLabel, stackLabel, levelLabel);
  }, [roadmap, preferences]);

  const defaultActiveLessonId = useMemo(() => {
    return (
      trailData.unit.lessons.find((l) => l.status === "available")?.id ||
      trailData.unit.lessons[0]?.id ||
      ""
    );
  }, [trailData]);

  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    defaultActiveLessonId
  );

  const activeLesson = useMemo<TrailLessonItem | null>(() => {
    const found = trailData.unit.lessons.find(
      (lesson) => lesson.id === selectedLessonId && lesson.status !== "locked"
    );
    if (found) return found;
    return (
      trailData.unit.lessons.find((lesson) => lesson.status === "available") ||
      trailData.unit.lessons[0] ||
      null
    );
  }, [trailData, selectedLessonId]);

  const resolvedLessonId = activeLesson?.id ?? "";

  const unitProgressPercent = useMemo(() => {
    if (trailData.unit.goalXp <= 0) return 0;
    return Math.min(
      100,
      Math.round((trailData.unit.currentXp / trailData.unit.goalXp) * 100)
    );
  }, [trailData]);

  const overallProgressPercent = useMemo(() => {
    if (trailData.goalTotalXp <= 0) return 0;
    return Math.min(
      100,
      Math.round((trailData.totalXp / trailData.goalTotalXp) * 100)
    );
  }, [trailData]);

  const selectLesson = useCallback((lesson: TrailLessonItem) => {
    if (lesson.status === "locked") return;
    setSelectedLessonId(lesson.id);
  }, []);

  const handleStartLesson = useCallback(
    (lesson: TrailLessonItem) => {
      if (lesson.status === "locked") return;
      setSelectedLessonId(lesson.id);
      onStartLessonCallback?.(lesson, trailData);
    },
    [onStartLessonCallback, trailData]
  );

  const handleOpenChallenge = useCallback(() => {
    if (!trailData.unit.bossQuest.isUnlocked) return;
    onOpenChallengeCallback?.(trailData.unit.bossQuest, trailData);
  }, [onOpenChallengeCallback, trailData]);

  return {
    trailData,
    activeLesson,
    activeLessonId: resolvedLessonId,
    unitProgressPercent,
    overallProgressPercent,
    selectLesson,
    handleStartLesson,
    handleOpenChallenge,
  };
}
