"use client";

interface CartaRoadmapProps {
  technology?: string;
  level?: string;
  area?: string;
  progress?: number;
  nextStepTitle?: string;
  nextStepDescription?: string;
  onContinue?: () => void;
}

const LEVEL_LABELS: Record<string, string> = {
  estagiario: "Estagiário",
  junior: "Júnior",
  pleno: "Pleno",
  senior: "Sênior",
};

const DEFAULT_NEXT_STEPS: Record<
  string,
  { title: string; description: string }
> = {
  estagiario: {
    title: "Fundamentos & Sintaxe",
    description: "Aprenda variáveis, operadores e comandos básicos de controle.",
  },
  junior: {
    title: "Estrutura & Funções",
    description: "Crie lógicas reutilizáveis, coleções e manipulação de dados.",
  },
  pleno: {
    title: "Arquitetura & Padrões",
    description: "Estruture componentes com baixo acoplamento e testes.",
  },
  senior: {
    title: "Performance & Resiliência",
    description: "Otimize concorrência, arquiteturas distribuídas e escalabilidade.",
  },
};

export function CartaRoadmap({
  technology = "JavaScript",
  level = "junior",
  area,
  progress = 15,
  nextStepTitle,
  nextStepDescription,
  onContinue,
}: CartaRoadmapProps) {
  const levelKey = level.toLowerCase();
  const displayLevel = LEVEL_LABELS[levelKey] || level;
  const defaultStep = DEFAULT_NEXT_STEPS[levelKey] || DEFAULT_NEXT_STEPS.junior;

  const currentStepTitle = nextStepTitle || defaultStep.title;
  const currentStepDesc = nextStepDescription || defaultStep.description;

  return (
    <section className="card card-interactive flex w-full flex-col gap-6 overflow-hidden p-4 md:flex-row md:items-center md:pr-6">
      <div className="flex min-h-28 w-full items-center gap-4 md:w-96 md:shrink-0">
        <div className="flex size-16 shrink-0 items-center justify-center rounded-lg border border-tertiary-700 bg-tertiary-950">
          <span className="max-w-14 truncate px-1 text-center text-h4 font-bold text-tertiary-400">
            {technology.slice(0, 4)}
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-h4 text-fg-primary">
              {technology}
            </h2>
            {area && (
              <span className="rounded-xs border border-border-subtle px-1.5 py-0.5 text-caption text-fg-muted">
                {area}
              </span>
            )}
          </div>

          <p className="text-caption font-semibold uppercase tracking-wider text-fg-muted">
            Nível: {displayLevel}
          </p>

          <div className="flex w-full items-center gap-3">
            <div
              aria-label={`Progresso do roadmap: ${progress}%`}
              aria-valuemax={100}
              aria-valuemin={0}
              aria-valuenow={progress}
              className="h-2 w-full max-w-52 overflow-hidden rounded-full bg-surface-muted"
              role="progressbar"
            >
              <div
                className="h-full rounded-full bg-gradient-brand transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            <span className="shrink-0 text-label-sm text-tertiary-400">
              {progress}%
            </span>
          </div>

          <p className="text-caption text-fg-muted">
            Trilha personalizada ativa
          </p>
        </div>
      </div>

      <div className="hidden h-24 w-px shrink-0 bg-border-subtle md:block" />

      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <p className="kicker">
          Próxima etapa para seu nível
        </p>

        <h3 className="text-label-lg text-fg-primary md:text-h4">
          {currentStepTitle}
        </h3>

        <p className="text-body-sm text-fg-secondary md:text-body-md">
          {currentStepDesc}
        </p>
      </div>

      <button
        type="button"
        onClick={onContinue}
        className="btn btn-outline h-10 w-32 justify-between pl-4 pr-3.5 text-label-sm"
      >
        <span>Continuar</span>
        <span aria-hidden="true" className="text-h3 font-bold leading-none">
          →
        </span>
      </button>
    </section>
  );
}