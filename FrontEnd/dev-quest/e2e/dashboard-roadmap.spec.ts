import { test, expect, type Page } from "@playwright/test";

function trackRuntimeErrors(page: Page) {
  const errors: string[] = [];

  page.on("pageerror", (error) => {
    errors.push(`pageerror: ${error.message}`);
  });

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(`console.error: ${msg.text()}`);
    }
  });

  return errors;
}

test.describe("Dashboard - Fluxo de criação de roadmap e Seus Roadmaps", () => {
  test("Fluxo Mobile completo, navegação reversa e hover em SpotlightCard sem erros", async ({
    page,
  }) => {
    const runtimeErrors = trackRuntimeErrors(page);

    await page.goto("/Dashboard");
    await expect(
      page.getByRole("heading", { name: /Seus Roadmaps/i })
    ).toBeVisible();

    // Abre criação de roadmap
    await page
      .getByRole("button", { name: /Criar novo roadmap/i })
      .first()
      .click();
    await expect(
      page.getByRole("heading", {
        name: /Em qual área você deseja focar seus estudos\?/i,
      })
    ).toBeVisible();

    // Interage com SpotlightCard de Desenvolvimento Mobile (hover + click)
    const mobileCard = page.getByRole("button", {
      name: /Desenvolvimento Mobile/i,
    });
    await mobileCard.hover();
    await mobileCard.click();
    await expect(mobileCard).toHaveAttribute("aria-pressed", "true");

    const continueTechBtn = page.getByRole("button", {
      name: /Continuar para escolha de tecnologia/i,
    });
    await expect(continueTechBtn).toBeVisible();
    await continueTechBtn.click();

    // Pula escolha de stack e exibe tecnologias Mobile
    await expect(
      page.getByRole("heading", {
        name: /Qual tecnologia você quer praticar\?/i,
      })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /^Mobile$/i })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: /Qual é o seu foco de desenvolvimento\?/i,
      })
    ).toBeHidden();

    for (const tech of ["Flutter", "React Native", "Swift", "Kotlin", "Dart"]) {
      await expect(page.getByRole("button", { name: tech })).toBeVisible();
    }

    // Navegação de volta no fluxo Mobile retorna direto para CreateRoadmapView preservando Mobile
    await page.getByRole("button", { name: /Voltar/i }).click();
    await expect(
      page.getByRole("heading", {
        name: /Em qual área você deseja focar seus estudos\?/i,
      })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Desenvolvimento Mobile/i })
    ).toHaveAttribute("aria-pressed", "true");

    // Avança novamente, seleciona Kotlin e vai para calibração de nível
    await page
      .getByRole("button", { name: /Continuar para escolha de tecnologia/i })
      .click();
    const kotlinCard = page.getByRole("button", { name: "Kotlin" });
    await expect(kotlinCard).toBeVisible();
    await kotlinCard.click();
    await expect(kotlinCard).toHaveAttribute("aria-pressed", "true");

    await page
      .getByRole("button", { name: /Continuar para calibração de nível/i })
      .click();

    await expect(
      page.getByRole("heading", {
        name: /Qual é o seu nível atual de experiência\?/i,
      })
    ).toBeVisible();
    await expect(page.getByText(/Calibração • Kotlin/i)).toBeVisible();

    // Volta da calibração para tecnologias preservando Kotlin
    await page.getByRole("button", { name: /Voltar/i }).click();
    await expect(page.getByRole("button", { name: "Kotlin" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );

    // Avança novamente, seleciona Pleno e cria o roadmap
    await page
      .getByRole("button", { name: /Continuar para calibração de nível/i })
      .click();
    const plenoBtn = page.getByRole("button", { name: /Pleno/i });
    await plenoBtn.click();
    await expect(plenoBtn).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("button", { name: /Criar roadmap/i }).click();

    // Retorna para a Home exibindo o novo roadmap criado
    await expect(
      page.getByRole("heading", { name: /Seus Roadmaps/i })
    ).toBeVisible();
    await expect(
      page.getByText(/Trilha ativa baseada nas suas escolhas/i)
    ).toBeVisible();
    await expect(page.getByText(/Kotlin/i).first()).toBeVisible();

    const storedPrefs = await page.evaluate(() => {
      const raw = localStorage.getItem("@dev-quest:user-preferences");
      return raw ? JSON.parse(raw) : null;
    });
    expect(storedPrefs).toMatchObject({
      area: { label: "Desenvolvimento Mobile" },
      level: "pleno",
      language: "Kotlin",
    });
    expect(storedPrefs.stack).toBeUndefined();
    expect(runtimeErrors).toEqual([]);
  });

  test("Fluxo Web completo (FrontEnd e BackEnd) com SpotlightCard e retorno à Home", async ({
    page,
  }) => {
    const runtimeErrors = trackRuntimeErrors(page);

    await page.goto("/Dashboard");
    await page
      .getByRole("button", { name: /Criar novo roadmap/i })
      .first()
      .click();

    const webCard = page.getByRole("button", { name: /Desenvolvimento Web/i });
    await webCard.hover();
    await expect(webCard).toHaveAttribute("aria-pressed", "true");

    await page
      .getByRole("button", { name: /Continuar para escolha de stack/i })
      .click();
    await expect(
      page.getByRole("heading", {
        name: /Qual é o seu foco de desenvolvimento\?/i,
      })
    ).toBeVisible();

    // Passa por FrontEnd primeiro
    await page
      .getByRole("button", { name: /Continuar para escolha de linguagem/i })
      .click();
    await expect(
      page.getByRole("heading", {
        name: /Qual tecnologia você quer praticar\?/i,
      })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /^FrontEnd$/i })
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "React" })).toBeVisible();

    // Volta para seleção de stack e escolhe BackEnd
    await page.getByRole("button", { name: /Voltar/i }).click();
    const backendCard = page.getByRole("button", { name: /BackEnd/i });
    await backendCard.hover();
    await backendCard.click();
    await expect(backendCard).toHaveAttribute("aria-pressed", "true");

    await page
      .getByRole("button", { name: /Continuar para escolha de linguagem/i })
      .click();
    await expect(
      page.getByRole("heading", { name: /^BackEnd$/i })
    ).toBeVisible();

    const nodeCard = page.getByRole("button", { name: "Node.js" });
    await nodeCard.click();
    await expect(nodeCard).toHaveAttribute("aria-pressed", "true");

    await page
      .getByRole("button", { name: /Continuar para calibração de nível/i })
      .click();
    await expect(page.getByText(/Calibração • Node\.js/i)).toBeVisible();

    const seniorBtn = page.getByRole("button", { name: /Sênior/i });
    await seniorBtn.click();
    await expect(seniorBtn).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("button", { name: /Criar roadmap/i }).click();

    await expect(
      page.getByRole("heading", { name: /Seus Roadmaps/i })
    ).toBeVisible();
    await expect(page.getByText(/Node\.js/i).first()).toBeVisible();

    const storedPrefs = await page.evaluate(() => {
      const raw = localStorage.getItem("@dev-quest:user-preferences");
      return raw ? JSON.parse(raw) : null;
    });
    expect(storedPrefs).toMatchObject({
      area: { label: "Desenvolvimento Web" },
      stack: "backend",
      level: "senior",
      language: "Node.js",
    });
    expect(runtimeErrors).toEqual([]);
  });

  test("View 'Seus roadmaps': alternar cards atualiza o RoadmapTrailPanel à direita", async ({
    page,
  }) => {
    const runtimeErrors = trackRuntimeErrors(page);

    await page.goto("/Dashboard");

    // Navega pela SideBar para "Roadmaps"
    const sidebar = page.getByRole("complementary", {
      name: /Navegação principal/i,
    });
    await sidebar.getByRole("button", { name: /Roadmaps/i }).click();

    await expect(
      page.getByRole("heading", { name: /^Seus roadmaps$/i })
    ).toBeVisible();

    const trailPanel = page.getByRole("complementary", {
      name: /Seu caminho/i,
    });
    await expect(
      trailPanel.getByRole("heading", { name: /Seu caminho no JavaScript/i })
    ).toBeVisible();
    await expect(trailPanel.getByText("Dominar condicionais")).toBeVisible();

    // Seleciona C# na lista à esquerda
    const csharpCard = page.getByRole("button", { name: /C#.*Condicionais/i });
    await csharpCard.click();
    await expect(csharpCard).toHaveAttribute("aria-pressed", "true");
    await expect(
      trailPanel.getByRole("heading", { name: /Seu caminho no C#/i })
    ).toBeVisible();
    await expect(
      trailPanel.getByText("Dominar estruturas condicionais em C#")
    ).toBeVisible();

    // Seleciona TypeScript na lista à esquerda
    const tsCard = page.getByRole("button", {
      name: /TS.*Interfaces e Types/i,
    });
    await tsCard.click();
    await expect(tsCard).toHaveAttribute("aria-pressed", "true");
    await expect(
      trailPanel.getByRole("heading", { name: /Seu caminho no TypeScript/i })
    ).toBeVisible();
    await expect(trailPanel.getByText("40% feito")).toBeVisible();
    await expect(trailPanel.getByText("Dominar tipagem estática")).toBeVisible();

    expect(runtimeErrors).toEqual([]);
  });

  test("Workspace Trilha Gamificada: entrar por 'Seus roadmaps' (C#) e voltar para 'Seus roadmaps'", async ({
    page,
  }) => {
    const runtimeErrors = trackRuntimeErrors(page);

    await page.goto("/Dashboard");

    // Abre "Seus roadmaps" pela SideBar
    await page
      .getByRole("complementary", { name: /Navegação principal/i })
      .getByRole("button", { name: /Roadmaps/i })
      .click();
    await expect(
      page.getByRole("heading", { name: /^Seus roadmaps$/i })
    ).toBeVisible();

    // Seleciona o card de C# e clica em "Continuar"
    const csharpArticle = page
      .locator("article")
      .filter({ hasText: "C#" })
      .first();
    await csharpArticle.getByRole("button", { name: /C#.*Condicionais/i }).click();
    await csharpArticle.getByRole("button", { name: /Continuar/i }).click();

    // Valida abertura da GamifiedTrailView para C#
    await expect(
      page.getByRole("heading", { name: /^Fundamentos de C#$/i })
    ).toBeVisible();
    await expect(page.getByText(/META: 0 \/ 80 XP/i)).toBeVisible();
    await expect(
      page.getByRole("button", { name: /^Começar$/i })
    ).toBeVisible();
    await expect(
      page.getByRole("button", {
        name: /Desafio prático bloqueado: Aplicativo de Console CRUD \(\.NET CLI\)/i,
      })
    ).toBeDisabled();
    await expect(
      page.getByRole("heading", {
        name: /Construir CRUD em Console \(\.NET CLI\)/i,
      })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Roteiro programático do tópico/i })
    ).toBeVisible();
    await expect(page.getByText("C# / .NET")).toBeVisible();
    await expect(page.getByText(/0 \/ 780 XP \(0%\)/i)).toBeVisible();

    // Retorna para "Seus roadmaps"
    await page
      .getByRole("button", { name: /Voltar para roadmaps/i })
      .click();
    await expect(
      page.getByRole("heading", { name: /^Seus roadmaps$/i })
    ).toBeVisible();

    expect(runtimeErrors).toEqual([]);
  });

  test("Workspace Trilha Gamificada: criar roadmap Flutter, abrir trilha dinâmica pela Home e voltar para Home", async ({
    page,
  }) => {
    const runtimeErrors = trackRuntimeErrors(page);

    await page.goto("/Dashboard");

    // Cria roadmap customizado Flutter (Mobile + Pleno)
    await page
      .getByRole("button", { name: /Criar novo roadmap/i })
      .first()
      .click();
    await page
      .getByRole("button", { name: /Desenvolvimento Mobile/i })
      .click();
    await page
      .getByRole("button", { name: /Continuar para escolha de tecnologia/i })
      .click();

    await expect(
      page.getByRole("heading", { name: /^Mobile$/i })
    ).toBeVisible();
    await page.getByRole("button", { name: "Flutter" }).click();
    await page
      .getByRole("button", { name: /Continuar para calibração de nível/i })
      .click();

    await expect(page.getByText(/Calibração • Flutter/i)).toBeVisible();
    await page.getByRole("button", { name: /Pleno/i }).click();
    await page.getByRole("button", { name: /Criar roadmap/i }).click();

    // Na Home, clica em "Continuar" no card do roadmap Flutter
    await expect(
      page.getByRole("heading", { name: /Seus Roadmaps/i })
    ).toBeVisible();
    await page.getByRole("button", { name: /Continuar/i }).first().click();

    // Valida trilha gerada dinamicamente para Flutter
    await expect(
      page.getByRole("heading", { name: /^Fundamentos de Flutter$/i })
    ).toBeVisible();
    await expect(page.getByText("FLUTTER", { exact: true })).toBeVisible();
    await expect(page.getByText(/Nível: Pleno/i)).toBeVisible();
    await expect(
      page.getByText(/Base e Sintaxe de Flutter/i).first()
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: /Projeto Prático Inicial em Flutter/i,
      })
    ).toBeVisible();

    // Volta para a Home
    await page
      .getByRole("button", { name: /Voltar para roadmaps/i })
      .click();
    await expect(
      page.getByRole("heading", { name: /Seus Roadmaps/i })
    ).toBeVisible();
    await expect(
      page.getByText(/Trilha ativa baseada nas suas escolhas/i)
    ).toBeVisible();

    expect(runtimeErrors).toEqual([]);
  });

  test.describe("Com prefers-reduced-motion: reduce", () => {
    test.use({ reducedMotion: "reduce" });

    test("Fluxo completo de criação e alternância de roadmaps funciona sem erros", async ({
      page,
    }) => {
      const runtimeErrors = trackRuntimeErrors(page);

      await page.goto("/Dashboard");
      await page
        .getByRole("button", { name: /Criar novo roadmap/i })
        .first()
        .click();

      const mobileCard = page.getByRole("button", {
        name: /Desenvolvimento Mobile/i,
      });
      await mobileCard.hover();
      await mobileCard.click();
      await page
        .getByRole("button", { name: /Continuar para escolha de tecnologia/i })
        .click();

      await expect(
        page.getByRole("heading", { name: /^Mobile$/i })
      ).toBeVisible();
      await page.getByRole("button", { name: "Flutter" }).click();
      await page
        .getByRole("button", { name: /Continuar para calibração de nível/i })
        .click();

      await expect(page.getByText(/Calibração • Flutter/i)).toBeVisible();
      await page.getByRole("button", { name: /Júnior/i }).click();
      await page.getByRole("button", { name: /Criar roadmap/i }).click();

      await expect(
        page.getByRole("heading", { name: /Seus Roadmaps/i })
      ).toBeVisible();
      await expect(page.getByText(/Flutter/i).first()).toBeVisible();

      // Também verifica a view Seus roadmaps com reducedMotion
      await page
        .getByRole("complementary", { name: /Navegação principal/i })
        .getByRole("button", { name: /Roadmaps/i })
        .click();
      await expect(
        page.getByRole("heading", { name: /Seu caminho em Flutter/i })
      ).toBeVisible();

      expect(runtimeErrors).toEqual([]);
    });
  });
});
