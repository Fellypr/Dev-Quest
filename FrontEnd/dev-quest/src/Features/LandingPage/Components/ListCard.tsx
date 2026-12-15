import {
  ArrowRight,
  Cpu,
  Users,
  Link2,
  Mic,
  TrendingUp,
} from "lucide-react";


export function ListCard(){

    const logos = ["Logoipsum", "Logoipsum", "IPSUM", "logo ipsum", "LOOO", "Logoip"];
    const bars = [40, 55, 48, 62, 100, 58, 70, 52];
    const features = [
  {
    title: "Soluções de IA DevQuest",
    description:
      "Gestão de tarefas com IA para fluxos de trabalho simplificados e eficazes.",
    icon: Cpu,
  },
  {
    title: "Suporte Personalizado",
    description:
      "Muitas tarefas agora são automatizadas, permitindo que seu time trabalhe melhor.",
    icon: Users,
  },
  {
    title: "Integração de Dados Fácil",
    description:
      "Conecte facilmente cartões, empréstimos, investimentos e contas bancárias.",
    icon: Link2,
  },
];

const wideFeatures = [
  {
    title: "Automação Inteligente",
    description:
      "Usando IA para criar fluxos que simplificam tarefas e aumentam a produtividade.",
    icon: Mic,
  },
  {
    title: "Visualização de Dados",
    description:
      "Visualize e organize conjuntos de dados complexos para decisões mais rápidas.",
    icon: TrendingUp,
  },
];

    return(
        <>
        <section className="mx-auto max-w-6xl px-6 py-20 text-center">

          <p className="text-body-md text-fg-muted">
            Usado por mais de 10.000 times no mundo
          </p>
        
        
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-6 text-h4 text-fg-muted/60">
            {logos.map((l, i) => (
              <span key={i}>{l}</span>
            ))}
          </div>
        
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="text-center">
          
            <span className="inline-flex items-center gap-3 text-label-lg text-primary-400">
              <span className="h-px w-8 bg-primary-500" />
              Recursos
              <span className="h-px w-8 bg-primary-500" />
            </span>
          
          
            <h2 className="mx-auto mt-4 max-w-2xl overflow-hidden text-h1 text-fg-primary">
              Acelere sua operação com processos low-code
            </h2>
          
          
            <p className="mx-auto mt-4 max-w-xl text-body-md text-fg-secondary">
              Todas as ferramentas necessárias para otimizar operações, aumentar a
              produtividade e crescer com confiança.
            </p>
          
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {features.map(({ title, description, icon: Icon }) => (

              <article key={title} className="group h-full rounded-xl border border-primary-500/25 bg-gradient-to-b from-primary-500/15 to-transparent p-6 transition-colors hover:border-primary-500/60">
                <div className="flex h-36 items-center justify-center">
                  <span className="flex size-16 items-center justify-center rounded-full bg-gradient-brand shadow-glow">
                    <Icon className="size-7 text-on-primary" aria-hidden />
                  </span>
                </div>
                <h3 className="mt-4 text-h4 text-fg-primary">{title}</h3>
                <p className="mt-2 text-body-md text-fg-secondary">{description}</p>
              </article>

          ))}
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {wideFeatures.map(({ title, description, icon: Icon }) => (

              <article key={title} className="h-full rounded-xl border border-primary-500/25 bg-gradient-to-b from-primary-500/15 to-transparent p-6 transition-colors hover:border-primary-500/60">
                <div className="relative flex h-44 items-center justify-center gap-2">
                  {Icon === Mic ? (
                    <>
                      {Array.from({ length: 18 }).map((_, i) => (
                        <span
                          key={i}
                          style={{ height: `${20 + Math.abs(9 - i) * -6 + 60}px` }}
                          className="w-1 rounded-full bg-primary-500/50"
                        />
                      ))}
                      <span className="absolute flex size-14 items-center justify-center rounded-full bg-gradient-brand shadow-glow">
                        <Mic className="size-6 text-on-primary" aria-hidden />
                      </span>
                    </>
                  ) : (
                    bars.map((h, i) => (
                      <div
                        key={i}
                        style={{ height: `${h}%` }}
                        className={
                          i === 4
                            ? "w-6 rounded-sm bg-gradient-brand"
                            : "w-6 rounded-sm bg-primary-500/25"
                        }
                      />
                    ))
                  )}
                </div>
                <h3 className="mt-4 text-h4 text-fg-primary">{title}</h3>
                <p className="mt-2 text-body-md text-fg-secondary">{description}</p>
              </article>
            
          ))}
        </div>

        
          <div className="mt-12 flex justify-center pt-2">
            <a
              href="#"
              className="btn btn-brand rounded-full px-7 py-3.5"
            >
              Explorar recursos <ArrowRight className="size-4" aria-hidden />
            </a>
          </div>
        
      </section>
        </>
    )
}