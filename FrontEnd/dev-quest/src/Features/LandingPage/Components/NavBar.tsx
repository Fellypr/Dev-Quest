
"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";

export function NavbarLandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`relative z-10 h-20 w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-border-glass bg-background/85 shadow-md backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-6 py-6">
        <Link href="/" className="flex items-center gap-0.5">
          <Image
            src="/icon/LogoSemFundo.png"
            alt="Logo DevQuest"
            width={64}
            height={64}
            className="size-10 object-contain"
          />

          <span className="text-h3 font-bold text-fg-primary">
            Dev<span className="text-primary-500">Quest</span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-3">
          <Link
            href="/Login"
            className="btn px-5 py-2.5 text-fg-primary hover:-translate-y-0.5 hover:text-white"
          >
            Entrar
          </Link>
          <Link
            href="Cadastro_De_Usuario"
            className="btn btn-brand px-5 py-2.5"
          >
            Testar Gratuitamente
          </Link>
        </div>
      </div>
    </header>
  );
}
