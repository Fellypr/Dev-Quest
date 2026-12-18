import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SelectLevelRoadmapView } from "../SelectLevelRoadmapView";

vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} alt={props.alt ?? ""} />;
  },
}));

describe("SelectLevelRoadmapView", () => {
  it("renderiza os 4 níveis de experiência com 'estagiario' selecionado por padrão", () => {
    render(<SelectLevelRoadmapView onBack={vi.fn()} onContinue={vi.fn()} />);

    const estagiario = screen.getByRole("button", { name: /Estagiário/i });
    const junior = screen.getByRole("button", { name: /Júnior/i });
    const pleno = screen.getByRole("button", { name: /Pleno/i });
    const senior = screen.getByRole("button", { name: /Sênior/i });

    expect(estagiario).toHaveAttribute("aria-pressed", "true");
    expect(junior).toHaveAttribute("aria-pressed", "false");
    expect(pleno).toHaveAttribute("aria-pressed", "false");
    expect(senior).toHaveAttribute("aria-pressed", "false");
  });

  it("respeita initialLevel fornecido", () => {
    render(
      <SelectLevelRoadmapView
        initialLevel="pleno"
        onBack={vi.fn()}
        onContinue={vi.fn()}
      />
    );

    expect(screen.getByRole("button", { name: /Pleno/i })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByRole("button", { name: /Estagiário/i })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
  });

  it("exibe o pill com selectedTechnology quando fornecido e omite quando ausente", () => {
    const { rerender } = render(
      <SelectLevelRoadmapView
        selectedTechnology="Kotlin"
        onBack={vi.fn()}
        onContinue={vi.fn()}
      />
    );

    expect(screen.getByText(/Calibração • Kotlin/i)).toBeInTheDocument();

    rerender(<SelectLevelRoadmapView onBack={vi.fn()} onContinue={vi.fn()} />);
    expect(screen.queryByText(/Calibração •/i)).not.toBeInTheDocument();
  });

  it("atualiza nível selecionado e dispara onContinue com o nível escolhido", async () => {
    const user = userEvent.setup();
    const onContinue = vi.fn();

    render(<SelectLevelRoadmapView onBack={vi.fn()} onContinue={onContinue} />);

    const seniorBtn = screen.getByRole("button", { name: /Sênior/i });
    await user.click(seniorBtn);
    expect(seniorBtn).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: /Criar roadmap/i }));
    expect(onContinue).toHaveBeenCalledTimes(1);
    expect(onContinue).toHaveBeenCalledWith("senior");
  });

  it("dispara onBack ao clicar no botão Voltar", async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();

    render(<SelectLevelRoadmapView onBack={onBack} onContinue={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: /Voltar/i }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
