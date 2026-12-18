import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DashboardMain } from "../DashboardView";
import {
  clearPreferences,
  getStoredPreferences,
} from "@/Features/Presentation";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} alt={props.alt ?? ""} />;
  },
}));

describe("DashboardMain - Fluxo completo de criação de roadmap (Mobile e Web)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    clearPreferences();
  });

  async function openCreateRoadmap(user: ReturnType<typeof userEvent.setup>) {
    const createButtons = screen.getAllByRole("button", {
      name: /Criar|Novo Roadmap|Começar/i,
    });
    await user.click(createButtons[0]);
    expect(
      await screen.findByText(/Em qual área você deseja focar seus estudos\?/i)
    ).toBeInTheDocument();
  }

  it("Fluxo Mobile completo: pula stack, calibra nível, persiste preferências sem stack e exibe roadmap na Home", async () => {
    const user = userEvent.setup();
    render(<DashboardMain />);
    await openCreateRoadmap(user);

    // 1) Seleciona Desenvolvimento Mobile
    await user.click(
      await screen.findByRole("button", { name: /Desenvolvimento Mobile/i })
    );
    await user.click(
      await screen.findByRole("button", {
        name: /Continuar para escolha de tecnologia/i,
      })
    );

    // 2) Pula SelectStackRoadmapView e exibe tecnologias Mobile
    expect(
      await screen.findByRole("heading", { name: /^Mobile$/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Qual é o seu foco de desenvolvimento\?/i)
    ).not.toBeInTheDocument();

    for (const tech of ["Flutter", "React Native", "Swift", "Kotlin", "Dart"]) {
      expect(screen.getByRole("button", { name: tech })).toBeInTheDocument();
    }
    expect(
      screen.queryByRole("button", { name: "Spring Boot" })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Next.js" })
    ).not.toBeInTheDocument();

    // 3) Seleciona Kotlin (com aria-pressed) e avança para calibração de nível
    const kotlinBtn = screen.getByRole("button", { name: "Kotlin" });
    await user.click(kotlinBtn);
    expect(kotlinBtn).toHaveAttribute("aria-pressed", "true");

    await user.click(
      screen.getByRole("button", { name: /Continuar para calibração de nível/i })
    );

    // 4) Tela de calibração de nível exibe pill da tecnologia e permite escolher nível
    expect(
      await screen.findByText(/Qual é o seu nível atual de experiência\?/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Calibração • Kotlin/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Pleno/i }));
    await user.click(screen.getByRole("button", { name: /Criar roadmap/i }));

    // 5) Retorna para a Home exibindo o novo roadmap e persiste preferências corretamente
    expect(await screen.findByText(/Seus Roadmaps/i)).toBeInTheDocument();
    expect(
      await screen.findByText(/Trilha ativa baseada nas suas escolhas/i)
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Kotlin/i).length).toBeGreaterThan(0);

    await waitFor(() => {
      const stored = getStoredPreferences();
      expect(stored).not.toBeNull();
      expect(stored?.area.label).toBe("Desenvolvimento Mobile");
      expect(stored?.level).toBe("pleno");
      expect(stored?.stack).toBeUndefined();
      expect(stored?.language).toBe("Kotlin");
    });
  });

  it("Voltar da calibração de nível retorna para escolha de tecnologia preservando selectedTech", async () => {
    const user = userEvent.setup();
    render(<DashboardMain />);
    await openCreateRoadmap(user);

    await user.click(
      await screen.findByRole("button", { name: /Desenvolvimento Mobile/i })
    );
    await user.click(
      await screen.findByRole("button", {
        name: /Continuar para escolha de tecnologia/i,
      })
    );

    const swiftBtn = await screen.findByRole("button", { name: "Swift" });
    await user.click(swiftBtn);
    await user.click(
      screen.getByRole("button", { name: /Continuar para calibração de nível/i })
    );

    expect(
      await screen.findByText(/Calibração • Swift/i)
    ).toBeInTheDocument();

    // Volta para escolha de tecnologia
    await user.click(screen.getByRole("button", { name: /Voltar/i }));

    expect(
      await screen.findByRole("heading", { name: /^Mobile$/i })
    ).toBeInTheDocument();
    expect(
      await screen.findByRole("button", { name: "Swift" })
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("Navegação de volta no fluxo Mobile e botão Voltar em CreateRoadmapView para Home", async () => {
    const user = userEvent.setup();
    render(<DashboardMain />);
    await openCreateRoadmap(user);

    await user.click(
      await screen.findByRole("button", { name: /Desenvolvimento Mobile/i })
    );
    await user.click(
      await screen.findByRole("button", {
        name: /Continuar para escolha de tecnologia/i,
      })
    );

    expect(
      await screen.findByRole("heading", { name: /^Mobile$/i })
    ).toBeInTheDocument();

    // Volta de escolher-linguagem direto para criar-roadmap preservando Mobile
    await user.click(screen.getByRole("button", { name: /Voltar/i }));
    const mobileCard = await screen.findByRole("button", {
      name: /Desenvolvimento Mobile/i,
    });
    expect(mobileCard).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.queryByText(/Qual é o seu foco de desenvolvimento\?/i)
    ).not.toBeInTheDocument();

    // Volta de criar-roadmap para Home
    await user.click(screen.getByRole("button", { name: /Voltar/i }));
    expect(await screen.findByText(/Seus Roadmaps/i)).toBeInTheDocument();
  });

  it("Fluxo Web completo (regressão): stack FrontEnd/BackEnd, calibração de nível e persistência com stack na Home", async () => {
    const user = userEvent.setup();
    render(<DashboardMain />);
    await openCreateRoadmap(user);

    // Web vem selecionado por padrão
    expect(
      await screen.findByRole("button", { name: /Desenvolvimento Web/i })
    ).toHaveAttribute("aria-pressed", "true");

    await user.click(
      screen.getByRole("button", { name: /Continuar para escolha de stack/i })
    );

    // Deve abrir SelectStackRoadmapView
    expect(
      await screen.findByText(/Qual é o seu foco de desenvolvimento\?/i)
    ).toBeInTheDocument();

    // Avança com FrontEnd, verifica e volta para SelectStackRoadmapView
    await user.click(
      screen.getByRole("button", {
        name: /Continuar para escolha de linguagem/i,
      })
    );
    expect(
      await screen.findByText(/Qual tecnologia você quer praticar\?/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /^FrontEnd$/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "React" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Voltar/i }));
    expect(
      await screen.findByText(/Qual é o seu foco de desenvolvimento\?/i)
    ).toBeInTheDocument();

    // Troca para BackEnd, escolhe Node.js e conclui calibração de nível como Sênior
    await user.click(screen.getByRole("button", { name: /BackEnd/i }));
    await user.click(
      screen.getByRole("button", {
        name: /Continuar para escolha de linguagem/i,
      })
    );
    expect(
      await screen.findByText(/Qual tecnologia você quer praticar\?/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /^BackEnd$/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Node.js" }));
    await user.click(
      screen.getByRole("button", { name: /Continuar para calibração de nível/i })
    );

    expect(
      await screen.findByText(/Calibração • Node\.js/i)
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Sênior/i }));
    await user.click(screen.getByRole("button", { name: /Criar roadmap/i }));

    // Retorna para a Home exibindo o roadmap criado e persiste stack="backend"
    expect(await screen.findByText(/Seus Roadmaps/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Node\.js/i).length).toBeGreaterThan(0);

    await waitFor(() => {
      const stored = getStoredPreferences();
      expect(stored).not.toBeNull();
      expect(stored?.area.label).toBe("Desenvolvimento Web");
      expect(stored?.level).toBe("senior");
      expect(stored?.stack).toBe("backend");
      expect(stored?.language).toBe("Node.js");
    });
  });
});
