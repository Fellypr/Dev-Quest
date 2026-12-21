import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useGamifiedTrail } from "../useGamifiedTrail";
import {
  clearPreferences,
  DEFAULT_PRACTICE_CARDS,
  savePreferences,
} from "@/Features/Presentation";
import type { UserRoadmapItem } from "../../Types/RoadmapsList.Type";

function makeRoadmapStub(technology: string): UserRoadmapItem {
  return {
    id: `stub-${technology.toLowerCase()}`,
    technology,
    shortLabel: technology.slice(0, 3).toUpperCase(),
    badgeTone: "purple",
    trailTitle: `Seu caminho em ${technology}`,
    trailSubtitle: "Subtítulo",
    nextStepTitle: "Próximo passo",
    nextStepDescription: "Descrição",
    nextAchievementTitle: "Conquista",
    progress: 20,
    lastActivity: "Agora",
    steps: [],
  };
}

describe("useGamifiedTrail", () => {
  beforeEach(() => {
    clearPreferences();
  });

  it("resolve presets conhecidos (C#, JavaScript, TypeScript) com XP e percentuais corretos", () => {
    const { result: csResult } = renderHook(() =>
      useGamifiedTrail(makeRoadmapStub("C#"))
    );
    expect(csResult.current.trailData.id).toBe("trail-csharp");
    expect(csResult.current.trailData.technologyBadge).toBe("C# / .NET");
    expect(csResult.current.unitProgressPercent).toBe(0);
    expect(csResult.current.overallProgressPercent).toBe(0);
    expect(csResult.current.activeLessonId).toBe("csharp-lesson-01");

    const { result: jsResult } = renderHook(() =>
      useGamifiedTrail(makeRoadmapStub("JavaScript"))
    );
    expect(jsResult.current.trailData.id).toBe("trail-javascript");
    expect(jsResult.current.unitProgressPercent).toBe(31); // Math.round(25 / 80 * 100)
    expect(jsResult.current.overallProgressPercent).toBe(3); // Math.round(25 / 780 * 100)
    expect(jsResult.current.activeLessonId).toBe("js-lesson-02");

    const { result: tsResult } = renderHook(() =>
      useGamifiedTrail(makeRoadmapStub("TypeScript"))
    );
    expect(tsResult.current.trailData.id).toBe("trail-typescript");
    expect(tsResult.current.unitProgressPercent).toBe(63); // Math.round(50 / 80 * 100)
    expect(tsResult.current.overallProgressPercent).toBe(6); // Math.round(50 / 780 * 100)
    expect(tsResult.current.activeLessonId).toBe("ts-lesson-02");
  });

  it("gera trilha dinâmica para tecnologia customizada (ex.: Flutter) usando preferências do usuário", () => {
    const mobileCard = DEFAULT_PRACTICE_CARDS.find((c) =>
      c.label.toLowerCase().includes("mobile")
    )!;
    savePreferences({
      area: mobileCard,
      level: "pleno",
      language: "Flutter",
      completedAt: new Date().toISOString(),
    });

    const { result } = renderHook(() => useGamifiedTrail(null));

    expect(result.current.trailData.id).toBe("trail-flutter");
    expect(result.current.trailData.areaStackBadge).toBe(
      "DESENVOLVIMENTO MOBILE // MOBILE"
    );
    expect(result.current.trailData.technologyBadge).toBe("FLUTTER");
    expect(result.current.trailData.levelLabel).toBe("Pleno");
    expect(result.current.trailData.unit.title).toBe("Fundamentos de Flutter");
    expect(result.current.trailData.unit.lessons).toHaveLength(3);
    expect(result.current.trailData.unit.lessons[0].status).toBe("available");
    expect(result.current.trailData.unit.lessons[1].status).toBe("locked");
    expect(result.current.trailData.unit.lessons[2].status).toBe("locked");
    expect(result.current.trailData.unit.bossQuest.title).toBe(
      "Projeto Prático Inicial em Flutter"
    );
  });

  it("selectLesson permite selecionar lições desbloqueadas e ignora lições bloqueadas", () => {
    const { result } = renderHook(() =>
      useGamifiedTrail(makeRoadmapStub("JavaScript"))
    );

    // Padrão: lição 2 (available)
    expect(result.current.activeLessonId).toBe("js-lesson-02");

    // Tenta selecionar lição 3 (locked) -> deve ignorar
    const lockedLesson = result.current.trailData.unit.lessons[2];
    act(() => {
      result.current.selectLesson(lockedLesson);
    });
    expect(result.current.activeLessonId).toBe("js-lesson-02");

    // Seleciona lição 1 (completed) -> deve atualizar
    const completedLesson = result.current.trailData.unit.lessons[0];
    act(() => {
      result.current.selectLesson(completedLesson);
    });
    expect(result.current.activeLessonId).toBe("js-lesson-01");
    expect(result.current.activeLesson?.title).toBe(
      "Sintaxe, Variáveis e Tipos"
    );
  });

  it("handleStartLesson dispara callback apenas para lições desbloqueadas e handleOpenChallenge respeita bloqueio", () => {
    const onStartLesson = vi.fn();
    const onOpenChallenge = vi.fn();

    const { result } = renderHook(() =>
      useGamifiedTrail(
        makeRoadmapStub("C#"),
        onStartLesson,
        onOpenChallenge
      )
    );

    const [availableLesson, lockedLesson] = result.current.trailData.unit.lessons;

    act(() => {
      result.current.handleStartLesson(lockedLesson);
    });
    expect(onStartLesson).not.toHaveBeenCalled();

    act(() => {
      result.current.handleStartLesson(availableLesson);
    });
    expect(onStartLesson).toHaveBeenCalledTimes(1);
    expect(onStartLesson).toHaveBeenCalledWith(
      availableLesson,
      result.current.trailData
    );

    // Boss quest bloqueada não deve disparar onOpenChallenge
    act(() => {
      result.current.handleOpenChallenge();
    });
    expect(onOpenChallenge).not.toHaveBeenCalled();
  });
});
