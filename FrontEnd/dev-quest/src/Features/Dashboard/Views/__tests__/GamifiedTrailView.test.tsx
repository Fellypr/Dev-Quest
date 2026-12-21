import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GamifiedTrailView } from "../GamifiedTrailView";
import { clearPreferences } from "@/Features/Presentation";
import type { UserRoadmapItem } from "../../Types/RoadmapsList.Type";

function makeRoadmapStub(technology: string): UserRoadmapItem {
  return {
    id: `stub-${technology.toLowerCase()}`,
    technology,
    shortLabel: technology.slice(0, 3).toUpperCase(),
    badgeTone: "purple",
    trailTitle: `Seu caminho no ${technology}`,
    trailSubtitle: "Avance etapa por etapa.",
    nextStepTitle: "Condicionais",
    nextStepDescription: "Tomada de decisão.",
    nextAchievementTitle: "Conquista",
    progress: 25,
    lastActivity: "1 dia atrás",
    steps: [],
  };
}

describe("GamifiedTrailView", () => {
  beforeEach(() => {
    clearPreferences();
  });

  it("renderiza workspace completo de C# com acessibilidade válida, Baú bloqueado e sem botões aninhados", () => {
    const { container } = render(
      <GamifiedTrailView
        roadmap={makeRoadmapStub("C#")}
        onBack={vi.fn()}
        onStartLesson={vi.fn()}
      />
    );

    // Banner da unidade
    expect(
      screen.getByRole("heading", { name: /^Fundamentos de C#$/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/META: 0 \/ 80 XP/i)).toBeInTheDocument();

    // Barras de progresso acessíveis (unidade + geral)
    const progressbars = screen.getAllByRole("progressbar");
    expect(progressbars).toHaveLength(2);
    for (const bar of progressbars) {
      expect(bar).toHaveAttribute("aria-valuemin", "0");
      expect(bar).toHaveAttribute("aria-valuemax", "100");
      expect(bar).toHaveAttribute("aria-valuenow", "0");
    }

    // Sem botões aninhados (regra de HTML válido / acessibilidade)
    expect(container.querySelectorAll("button button")).toHaveLength(0);

    // Trilha de lições: lição 01 ativa com aria-current="step", lições 02 e 03 bloqueadas
    const pathList = screen.getByRole("list", {
      name: /Caminho gamificado de lições da unidade/i,
    });
    const activeSteps = container.querySelectorAll('li[aria-current="step"]');
    expect(activeSteps.length).toBe(2); // 1 na trilha + 1 no roteiro programático

    expect(
      within(pathList).getByRole("button", {
        name: /Lição 02: Estruturas de Controle de Fluxo \(Bloqueada\)/i,
      })
    ).toBeDisabled();
    expect(
      within(pathList).getByRole("button", {
        name: /Lição 03: Programação Orientada a Objetos Básica \(Bloqueada\)/i,
      })
    ).toBeDisabled();

    // Baú do Desafio Prático renderizado e bloqueado
    const chestButton = within(pathList).getByRole("button", {
      name: /Desafio prático bloqueado: Aplicativo de Console CRUD \(\.NET CLI\)/i,
    });
    expect(chestButton).toBeDisabled();
    expect(chestButton.querySelector("svg")).toBeInTheDocument();

    // Cards da coluna direita
    expect(screen.getByText("C# / .NET")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: /Construir CRUD em Console \(\.NET CLI\)/i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Roteiro programático do tópico/i })
    ).toBeInTheDocument();
  });

  it("permite alternar entre lição concluída e disponível pelo Roteiro Programático e dispara onStartLesson e onBack", async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    const onStartLesson = vi.fn();

    render(
      <GamifiedTrailView
        roadmap={makeRoadmapStub("JavaScript")}
        onBack={onBack}
        onStartLesson={onStartLesson}
      />
    );

    // Inicialmente a lição 2 (available) está selecionada com CTA "Começar"
    const startBtn = screen.getByRole("button", { name: /^Começar$/i });
    await user.click(startBtn);
    expect(onStartLesson).toHaveBeenCalledTimes(1);
    expect(onStartLesson).toHaveBeenCalledWith(
      expect.objectContaining({ id: "js-lesson-02" }),
      expect.objectContaining({ id: "trail-javascript" })
    );

    // No Roteiro Programático, lição 3 está desabilitada e lição 1 (concluída) pode ser selecionada
    const syllabusSection = screen.getByRole("region", {
      name: /Roteiro programático do tópico/i,
    });
    const lesson3Btn = within(syllabusSection).getByRole("button", {
      name: /3\. Laços, Arrays e Funções/i,
    });
    expect(lesson3Btn).toBeDisabled();

    const lesson1Btn = within(syllabusSection).getByRole("button", {
      name: /1\. Sintaxe, Variáveis e Tipos/i,
    });
    await user.click(lesson1Btn);

    // Card ativo passa a exibir CTA "Revisar"
    const reviewBtn = screen.getByRole("button", { name: /^Revisar$/i });
    await user.click(reviewBtn);
    expect(onStartLesson).toHaveBeenCalledTimes(2);
    expect(onStartLesson).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: "js-lesson-01" }),
      expect.objectContaining({ id: "trail-javascript" })
    );

    // Botão Voltar para roadmaps
    await user.click(
      screen.getByRole("button", { name: /Voltar para roadmaps/i })
    );
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
