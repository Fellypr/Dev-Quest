import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TechGrid, DEFAULT_MOBILE_TECH_LIST } from "../TechGrid";

describe("TechGrid", () => {
  it("expõe aria-pressed corretamente nos cards interativos quando onSelect é passado", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <TechGrid
        items={DEFAULT_MOBILE_TECH_LIST}
        selectedId="kotlin"
        onSelect={onSelect}
      />
    );

    const kotlinCard = screen.getByRole("button", { name: "Kotlin" });
    const flutterCard = screen.getByRole("button", { name: "Flutter" });
    const swiftCard = screen.getByRole("button", { name: "Swift" });

    expect(kotlinCard).toHaveAttribute("aria-pressed", "true");
    expect(flutterCard).toHaveAttribute("aria-pressed", "false");
    expect(swiftCard).toHaveAttribute("aria-pressed", "false");

    await user.click(swiftCard);
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "swift", name: "Swift" })
    );

    // Suporte via teclado
    flutterCard.focus();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "flutter", name: "Flutter" })
    );
  });

  it("suporta seleção múltipla via array em selectedId", () => {
    render(
      <TechGrid
        items={DEFAULT_MOBILE_TECH_LIST}
        selectedId={["flutter", "dart"]}
        onSelect={vi.fn()}
      />
    );

    expect(screen.getByRole("button", { name: "Flutter" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByRole("button", { name: "Dart" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByRole("button", { name: "Swift" })).toHaveAttribute(
      "aria-pressed",
      "false"
    );
  });

  it("omite role='button' e aria-pressed quando onSelect não é fornecido", () => {
    const { container } = render(
      <TechGrid items={DEFAULT_MOBILE_TECH_LIST} selectedId="flutter" />
    );

    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(container.querySelectorAll("[aria-pressed]")).toHaveLength(0);
    expect(screen.getByText("Flutter")).toBeInTheDocument();
  });
});
