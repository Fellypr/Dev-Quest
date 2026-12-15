"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatedPhrase } from "./Components/AnimatedPhrase";
import { AreaSelectedScreen } from "./Components/AreaSelectedScreen";
import { usePresentationFlow } from "./Hooks/usePresentationFlow";
import { useUserPreferences } from "./Hooks/useUserPreferences";
import { UserOnboardingPreferences } from "./Types/Presentation.types";

export function PresentationPage() {
  const router = useRouter();
  const { preferences, setPreferences } = useUserPreferences();

  const {
    step,
    selectedCard,
    zoomBox,
    zoomOverlayRef,
    startZoomTransition,
    startZoomOutTransition,
  } = usePresentationFlow();

  const isSelected = step === "selected";
  const isZoomingIn = step === "zooming_in";
  const hasSelectedOnce = step !== "intro";

  const handleComplete = (data: UserOnboardingPreferences) => {
    // 1. Persiste as escolhas no storage/evento global
    setPreferences(data);

    // 2. Redireciona o usuário para o rumo personalizado no Dashboard
    const params = new URLSearchParams({
      area: data.area.label,
      level: data.level,
      lang: data.language,
    });

    if (data.stack) {
      params.set("stack", data.stack);
    }
    if (data.secondaryLanguage) {
      params.set("secLang", data.secondaryLanguage);
    }

    router.push(`/Dashboard?${params.toString()}`);
  };


  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-canvas text-fg-primary">
      {/* Top Navbar / Logo com transição suave */}
      <nav
        className="pointer-events-none absolute z-50 flex h-32 w-full items-center justify-center transition-opacity duration-500"
        style={{
          opacity: isZoomingIn || isSelected ? 0 : 1,
        }}
      >
        <Image
          src="/icon/LogoComNomeSemFundo.png"
          alt="Dev-Quest Logo"
          width={280}
          height={80}
          priority
        />
      </nav>

      {/* Glows de fundo com transição suave */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-[140px] right-1/3 h-[420px] w-[680px] max-w-[90vw] -translate-x-[51%] select-none transition-opacity duration-700"
        style={{ opacity: isZoomingIn || isSelected ? 0 : 1 }}
      >
        <div className="bg-gradient-ambient h-full w-full rounded-full opacity-50 blur-[105px]" />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[360px] -right-[180px] h-[640px] w-[680px] max-w-[85vw] select-none transition-opacity duration-700"
        style={{ opacity: isZoomingIn || isSelected ? 0 : 1 }}
      >
        <div className="bg-gradient-ambient h-full w-full rounded-full opacity-85 blur-[120px]" />
      </div>

      <AnimatedPhrase
        onSelectCard={startZoomTransition}
        isZoomingIn={isZoomingIn}
        skipIntro={hasSelectedOnce}
      />

      {isSelected && selectedCard && (
        <div className="fixed inset-0 z-40">
          <AreaSelectedScreen
            card={selectedCard}
            onBack={startZoomOutTransition}
            onComplete={handleComplete}
            initialLevel={preferences?.level}
            initialLanguage={preferences?.language}
          />
        </div>
      )}


      
      {!isSelected && zoomBox && (
        <div
          ref={zoomOverlayRef}
          className="pointer-events-none fixed z-[9999] overflow-hidden shadow-lg"
          style={{
            backgroundColor: zoomBox.color,
          }}
        >
          {zoomBox.image && (
            <img
              src={zoomBox.image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-overlay/60" />
        </div>
      )}
    </div>
  );
}

export const PresentationView = PresentationPage;
