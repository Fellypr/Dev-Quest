import Image from "next/image";
import { Bot, Code2, Map } from "lucide-react";
import { TypewriterText } from "@/Features/Auth/Login/Components/TypewriterText";

const features = [
  {
    icon: Map,
    title: "Roadmaps",
    description: "Personalizados",
  },
  {
    icon: Bot,
    title: "Tutoria com IA",
    description: "Inteligente",
  },
  {
    icon: Code2,
    title: "Prática em IDE",
    description: "Integrada",
  },
];

export function AuthFormRegisterSide() {

  

  return (
    <aside className="relative hidden min-h-screen overflow-hidden px-10 py-9 lg:flex xl:px-14">
      <div className="absolute -left-[30%] top-[18%] h-[56rem] w-[54rem] rounded-full border border-secondary-500/20 bg-primary-500/10 shadow-glow" />
      <div className="absolute bottom-[18%] -left-[8%] h-32 w-[55%] rounded-full bg-secondary-500/20 blur-3xl" />
      <div className="absolute bottom-[22%] left-[24%] h-24 w-90 rounded-full bg-tertiary-600/25 blur-3xl" />

      <div className="relative z-10 flex min-h-full w-full max-w-180 flex-col justify-between">
        <div className="flex items-center gap-3">
          <Image
            src="/icon/LogoSemFundo.png"
            alt="DevQuest"
            width={48}
            height={48}
            className="size-12 rounded-lg object-contain"
          />
          <span className="text-h2 leading-none text-fg-primary">
            Dev<span className="text-primary-500">Quest</span>
          </span>
        </div>

        <div className="relative py-10">
          <h1 className="max-w-136 text-display text-fg-primary">
            <TypewriterText
              mode="char"
              delayPerUnit={35}
              startDelay={0}
              duration={420}
              as="span"
            >
              Sua jornada
            </TypewriterText>
            <br />
            <TypewriterText
              mode="char"
              delayPerUnit={35}
              startDelay={800}
              duration={420}
              as="span"
            >
              começa <span className="text-primary-500">aqui.</span>
            </TypewriterText>
          </h1>

          <TypewriterText
            mode="word"
            delayPerUnit={80}
            startDelay={1600}
            duration={500}
            className="mt-5 block max-w-[36rem] text-body-lg text-fg-secondary"
            as="p"
          >
            Aprenda, pratique e evolua com tutores de IA e desafios reais em um
            ambiente feito para devs.
          </TypewriterText>

          <div className="mt-9 grid max-w-[40rem] grid-cols-3 gap-4 xl:gap-5">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="min-w-0 rounded-lg border border-border-glass bg-surface-glass p-4 backdrop-blur"
              >
                <div className="mb-4 grid size-11 place-items-center rounded-md border border-primary-500/50 bg-primary-500/15">
                  <Icon className="size-5 text-primary-300" strokeWidth={2.2} />
                </div>
                <p className="text-label-lg text-fg-primary">{title}</p>
                <p className="mt-1 text-label-sm font-medium text-fg-secondary">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
        <p className="max-w-[33rem] text-body-md text-fg-muted">
          Evolua com trilhas guiadas, desafios práticos e feedback inteligente no
          seu ritmo.
        </p>
      </div>
    </aside>
  );
}
