import { describe, it, expect, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useSelectTech } from "../useSelectTech";
import {
  DEFAULT_BACKEND_TECH_LIST,
  DEFAULT_FRONTEND_TECH_LIST,
  DEFAULT_MOBILE_TECH_LIST,
} from "@/components/TechGrid";
import type { StackOptionId } from "../../Types/SelectStack.Type";
import type { TrackOptionId } from "../../Types/CreateRoadmap.Type";

describe("useSelectTech", () => {
  it("retorna lista e título de FrontEnd por padrão (web + frontend)", () => {
    const { result } = renderHook(() => useSelectTech());

    expect(result.current.stackTitle).toBe("FrontEnd");
    expect(result.current.techList).toEqual(DEFAULT_FRONTEND_TECH_LIST);
    expect(result.current.selectedTechId).toBe(DEFAULT_FRONTEND_TECH_LIST[0].id);
    expect(result.current.selectedTech).toEqual(DEFAULT_FRONTEND_TECH_LIST[0]);
  });

  it("retorna lista e título de BackEnd quando selectedTrack='web' e selectedStack='backend'", () => {
    const { result } = renderHook(() => useSelectTech("backend", "web"));

    expect(result.current.stackTitle).toBe("BackEnd");
    expect(result.current.techList).toEqual(DEFAULT_BACKEND_TECH_LIST);
    expect(result.current.selectedTechId).toBe(DEFAULT_BACKEND_TECH_LIST[0].id);
    expect(result.current.selectedTech).toEqual(DEFAULT_BACKEND_TECH_LIST[0]);
  });

  it("retorna lista Mobile e título 'Mobile' quando selectedTrack='mobile', independente do selectedStack", () => {
    const { result } = renderHook(() => useSelectTech("backend", "mobile"));

    expect(result.current.stackTitle).toBe("Mobile");
    expect(result.current.techList).toEqual(DEFAULT_MOBILE_TECH_LIST);
    expect(result.current.techList.map((t) => t.name)).toEqual([
      "Flutter",
      "React Native",
      "Swift",
      "Kotlin",
      "Dart",
    ]);
    expect(result.current.selectedTechId).toBe("flutter");
    expect(result.current.selectedTech?.name).toBe("Flutter");
  });

  it("respeita initialTechId válido e faz fallback para o primeiro item quando inválido", () => {
    const { result: validResult } = renderHook(() =>
      useSelectTech("frontend", "mobile", undefined, "kotlin")
    );
    expect(validResult.current.selectedTechId).toBe("kotlin");
    expect(validResult.current.selectedTech?.name).toBe("Kotlin");

    const { result: invalidResult } = renderHook(() =>
      useSelectTech("frontend", "mobile", undefined, "nextjs")
    );
    expect(invalidResult.current.selectedTechId).toBe("flutter");
    expect(invalidResult.current.selectedTech?.name).toBe("Flutter");
  });

  it("garante selectedTechId e selectedTech válidos ao alternar selectedTrack entre 'web' e 'mobile'", () => {
    const onContinue = vi.fn();
    const { result, rerender } = renderHook(
      ({ stack, track }: { stack: StackOptionId; track: TrackOptionId }) =>
        useSelectTech(stack, track, onContinue),
      { initialProps: { stack: "frontend" as StackOptionId, track: "web" as TrackOptionId } }
    );

    // Seleciona uma tecnologia específica de Web FrontEnd
    const nextjs = DEFAULT_FRONTEND_TECH_LIST.find((t) => t.id === "nextjs")!;
    act(() => {
      result.current.selectTech(nextjs);
    });
    expect(result.current.selectedTechId).toBe("nextjs");

    // Alterna para Mobile: não deve ficar preso em 'nextjs'
    rerender({ stack: "frontend", track: "mobile" });
    expect(result.current.stackTitle).toBe("Mobile");
    expect(
      DEFAULT_MOBILE_TECH_LIST.some((t) => t.id === result.current.selectedTechId)
    ).toBe(true);
    expect(result.current.selectedTechId).toBe("flutter");
    expect(result.current.selectedTech?.id).toBe("flutter");

    // Continua com a tecnologia válida da lista Mobile
    act(() => {
      result.current.handleContinue();
    });
    expect(onContinue).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: "flutter", name: "Flutter" })
    );

    // Seleciona Swift em Mobile e volta para Web BackEnd
    const swift = DEFAULT_MOBILE_TECH_LIST.find((t) => t.id === "swift")!;
    act(() => {
      result.current.selectTech(swift);
    });
    expect(result.current.selectedTechId).toBe("swift");

    rerender({ stack: "backend", track: "web" });
    expect(result.current.stackTitle).toBe("BackEnd");
    expect(
      DEFAULT_BACKEND_TECH_LIST.some((t) => t.id === result.current.selectedTechId)
    ).toBe(true);
    expect(result.current.selectedTechId).toBe("spring-boot");
  });

  it("garante selectedTechId e selectedTech válidos ao alternar selectedStack entre 'frontend' e 'backend'", () => {
    const { result, rerender } = renderHook(
      ({ stack }: { stack: StackOptionId }) => useSelectTech(stack, "web"),
      { initialProps: { stack: "frontend" as StackOptionId } }
    );

    const vue = DEFAULT_FRONTEND_TECH_LIST.find((t) => t.id === "vuejs")!;
    act(() => {
      result.current.selectTech(vue);
    });
    expect(result.current.selectedTechId).toBe("vuejs");

    rerender({ stack: "backend" });
    expect(result.current.stackTitle).toBe("BackEnd");
    expect(
      DEFAULT_BACKEND_TECH_LIST.some((t) => t.id === result.current.selectedTechId)
    ).toBe(true);
    expect(result.current.selectedTechId).toBe("spring-boot");

    const go = DEFAULT_BACKEND_TECH_LIST.find((t) => t.id === "go")!;
    act(() => {
      result.current.selectTech(go);
    });
    expect(result.current.selectedTechId).toBe("go");

    rerender({ stack: "frontend" });
    expect(result.current.stackTitle).toBe("FrontEnd");
    expect(
      DEFAULT_FRONTEND_TECH_LIST.some((t) => t.id === result.current.selectedTechId)
    ).toBe(true);
    expect(result.current.selectedTechId).toBe("react");
  });
});
