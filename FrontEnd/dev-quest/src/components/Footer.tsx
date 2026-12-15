import { FaGithub } from "react-icons/fa";
import { FaLinkedin } from "react-icons/fa6";

import Link from "next/link";
const columns = [
  {
    title: "Produto",
    links: ["Recursos", "Integrações", "Preços", "Novidades"],
  },
  {
    title: "Empresa",
    links: ["Sobre nós", "Carreiras", "Blog", "Contato"],
  },
  {
    title: "Suporte",
    links: ["Central de ajuda", "Documentação", "Status", "Comunidade"],
  },
];

const socials = [
  { label: "GitHub", icon: FaGithub },
  { label: "LinkedIn", icon: FaLinkedin },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-primary-500/25 bg-surface-elevated/60">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/2 h-56 w-[680px] -translate-x-1/2 rounded-full bg-primary-500/25 blur-[130px]"
      />

      <div className="relative mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <img
                src="/icon/LogoSemFundo.png"
                alt="Logo DevQuest"
                className="size-9 object-contain"
              />
              <span className="text-h3 font-bold tracking-tight text-fg-primary">
                Dev<span className="text-primary-500">Quest</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-body-md text-fg-secondary">
              Expandindo fronteiras através de experiências imersivas e produtos
              digitais de alto impacto.
            </p>
            <div className="mt-6 flex gap-3">
              {socials.map(({ label, icon: Icon }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-full border border-primary-500/30 text-fg-muted transition-colors hover:border-primary-500/70 hover:text-fg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  <Icon className="size-4" aria-hidden />
                </a>
              ))}
            </div>
          </div>

          {columns.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h3 className="text-label-lg text-fg-primary">{title}</h3>
              <ul className="mt-4 space-y-3">
                {links.map((l) => (
                  <li key={l}>
                    <a
                      href="#"
                      className="text-body-md text-fg-muted transition-colors hover:text-fg-link"
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border-subtle pt-6 text-label-sm font-normal text-fg-muted md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} DevQuest. Todos os direitos reservados.</p>
          <div className="flex gap-6">
            <a href="#" className="transition-colors hover:text-fg-primary">
              Privacidade
            </a>
            <a href="#" className="transition-colors hover:text-fg-primary">
              Termos
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

