"use client";

const mascotImage = "/images/Roadmaps_mascot_art.png";

type CartaDeBoasVindasDashboardProps = {
  onCreateRoadmap: () => void;
  areaLabel?: string;
  levelLabel?: string;
  language?: string;
};

const LEVEL_NAMES: Record<string, string> = {
  estagiario: "Estagiário",
  junior: "Júnior",
  pleno: "Pleno",
  senior: "Sênior",
};

export function CartaDeBoasVindasDashboard({
  onCreateRoadmap,
  areaLabel,
  levelLabel,
  language,
}: CartaDeBoasVindasDashboardProps) {
  const formattedLevel = levelLabel
    ? LEVEL_NAMES[levelLabel.toLowerCase()] || levelLabel
    : null;

  return (
    <section className="relative flex min-h-54 w-full items-center overflow-hidden rounded-lg border border-tertiary-700/60 bg-canvas pl-10 sm:pl-12">
      <div className="relative z-20 flex flex-col items-start gap-3.5 py-6">
        {areaLabel && language && (
          <div className="inline-flex items-center gap-2 rounded-full border border-tertiary-700 bg-tertiary-900/70 px-3 py-1 text-label-sm text-tertiary-300">
            <span className="size-1.5 animate-pulse rounded-full bg-tertiary-400" />
            <span>
              {areaLabel} • {formattedLevel} • {language}
            </span>
          </div>
        )}

        <h1 className="text-h2 text-fg-primary">
          Olá, Dev! 👋
        </h1>

        <p className="max-w-md text-body-lg text-fg-secondary">
          {language ? (
            <>
              Sua jornada em <strong className="text-fg-primary">{language}</strong>{" "}
              foi calibrada para o nível{" "}
              <strong className="text-fg-primary">{formattedLevel}</strong>.
            </>
          ) : (
            <>
              Crie seu roadmap personalizado com IA
              <br />
              e comece sua jornada de aprendizado.
            </>
          )}
        </p>

        <button
          type="button"
          onClick={onCreateRoadmap}
          className="btn btn-brand h-12 justify-between gap-4 px-5"
        >
          <span>
            {language ? `Novo roadmap para ${language}` : "Criar novo roadmap"}
          </span>
          <span aria-hidden="true" className="text-h4 font-normal text-primary-200">
            +
          </span>
        </button>
      </div>
      <div className="pointer-events-none absolute left-200 z-10 h-full w-20 bg-canvas blur-3xl" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -right-3 hidden w-108 bg-cover bg-center bg-no-repeat sm:block"
        style={{ backgroundImage: `url(${mascotImage})` }}
      />

      <div className="pointer-events-none absolute inset-y-0 right-62.5 z-10 hidden w-62.5 bg-linear-to-r from-canvas via-canvas/60 to-transparent sm:block" />
    </section>
  );
}
