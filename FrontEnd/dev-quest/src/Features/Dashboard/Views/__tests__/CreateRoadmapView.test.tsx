import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CriarRoadmapView } from "../CreateRoadmapView";

describe("CreateRoadmapView", () => {
  it("inicia com Desenvolvimento Web selecionado e label de stack por padrão", () => {
    render(<CriarRoadmapView />);

    const webCard = screen.getByRole("button", { name: /Desenvolvimento Web/i });
    const mobileCard = screen.getByRole("button", { name: /Desenvolvimento Mobile/i });

    expect(webCard).toHaveAttribute("aria-pressed", "true");
    expect(mobileCard).toHaveAttribute("aria-pressed", "false");
    expect(
      screen.getByRole("button", { name: /Continuar para escolha de stack/i })
    ).toBeInTheDocument();
  });

  it("respeita initialTrack='mobile' e exibe o label de escolha de tecnologia", () => {
    render(<CriarRoadmapView initialTrack="mobile" />);

    const webCard = screen.getByRole("button", { name: /Desenvolvimento Web/i });
    const mobileCard = screen.getByRole("button", { name: /Desenvolvimento Mobile/i });

    expect(mobileCard).toHaveAttribute("aria-pressed", "true");
    expect(webCard).toHaveAttribute("aria-pressed", "false");
    expect(
      screen.getByRole("button", { name: /Continuar para escolha de tecnologia/i })
    ).toBeInTheDocument();
  });

  it("atualiza label e envia 'mobile' no onContinue ao selecionar Desenvolvimento Mobile", async () => {
    const user = userEvent.setup();
    const onContinue = vi.fn();
    render(<CriarRoadmapView onContinue={onContinue} />);

    await user.click(screen.getByRole("button", { name: /Desenvolvimento Mobile/i }));

    const continueBtn = screen.getByRole("button", {
      name: /Continuar para escolha de tecnologia/i,
    });
    expect(continueBtn).toBeInTheDocument();

    await user.click(continueBtn);
    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(onContinue).toHaveBeenCalledWith("mobile");
  });

  it("permite seleção por teclado e alternância de volta para Web", async () => {
    const user = userEvent.setup();
    const onContinue = vi.fn();
    render(<CriarRoadmapView initialTrack="mobile" onContinue={onContinue} />);

    const webCard = screen.getByRole("button", { name: /Desenvolvimento Web/i });
    webCard.focus();
    await user.keyboard("{Enter}");

    expect(webCard).toHaveAttribute("aria-pressed", "true");
    const continueBtn = screen.getByRole("button", {
      name: /Continuar para escolha de stack/i,
    });
    await user.click(continueBtn);
    expect(onContinue).toHaveBeenCalledWith("web");
  });

  it("renderiza e aciona BackButton quando onBack é fornecido", async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    render(<CriarRoadmapView onBack={onBack} />);

    const backBtn = screen.getByRole("button", { name: /Voltar/i });
    expect(backBtn).toBeInTheDocument();

    await user.click(backBtn);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("não renderiza BackButton quando onBack é omitido", () => {
    render(<CriarRoadmapView />);
    expect(screen.queryByRole("button", { name: /Voltar/i })).not.toBeInTheDocument();
  });
});
