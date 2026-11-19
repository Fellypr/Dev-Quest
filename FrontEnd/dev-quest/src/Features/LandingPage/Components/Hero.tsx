'use client';

import { useState, useRef, useCallback } from "react";
import Link from "next/link";

export function Hero() {
  const [showCta, setShowCta] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleTimeUpdate = useCallback(() => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration)) return;

    // Dispara a exibição do CTA 2.5 segundos antes do término sem causar re-renders redundantes
    const shouldShow = video.duration - video.currentTime <= 2.5;
    setShowCta((prev) => (prev !== shouldShow ? shouldShow : prev));
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        preload="auto"
        poster="/Video/IntroDevQuest-poster.webp"
        onTimeUpdate={handleTimeUpdate}
        onEnded={() => setShowCta(true)}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        aria-label="Animação de abertura da DevQuest"
      >
        <source src="/Video/IntroDevQuest.webm" type="video/webm" />
        <source src="/Video/IntroDevQuest.mp4" type="video/mp4" />
        Seu navegador não suporta reprodução de vídeos HTML5.
      </video>

      {/* Gradiente de transição para o conteúdo abaixo */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-background to-transparent" />

      {/* CTA Container */}
      <div
        className={`absolute inset-x-0 bottom-14 flex flex-wrap items-center justify-center gap-4 px-6 transition-all duration-700 ease-out pt-2 ${
          showCta
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-6 opacity-0"
        }`}
      >
        <Link
          href="#"
          className="rounded-lg bg-gradient-to-r from-brand-violet to-brand-blue px-7 py-3 text-sm font-semibold text-[#f2f2f2] shadow-glow transition-all duration-300 hover:-translate-y-0.5 hover:scale-105"
        >
          Ver Desafios
        </Link>
        <Link
          href="Cadastro_De_Usuario"
          className="rounded-lg border border-border bg-card/60 px-7 py-3 text-sm font-semibold text-[#f2f2f2] backdrop-blur transition-all duration-300 hover:scale-105 hover:bg-card"
        >
          Começar Gratuitamente
        </Link>
      </div>
    </div>
  );
}
