
type CartaDeConviteRoadmapProps = {
  onCreateRoadmap: () => void;
};

export function CartaDeConviteRoadmap({
  onCreateRoadmap,
}: CartaDeConviteRoadmapProps){
    return(
      <section className="card flex w-full items-center justify-between gap-4 overflow-hidden px-4 py-3.5 sm:pr-6">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-full border border-dashed border-primary-500 pb-0.5">
            <span className="text-h2 font-normal leading-none text-tertiary-400">
              +
            </span>
          </div>

          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="text-label-lg text-fg-primary">
              Ainda não tem um roadmap?
            </h2>

            <p className="text-body-sm text-fg-muted">
              Crie agora seu roadmap personalizado com IA.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCreateRoadmap}
          className="btn btn-outline h-10 w-36 text-label-sm"
        >
          Criar roadmap
        </button>
      </section>
    )
}
