import * as React from "react";
import { cn } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

export interface DestinationCardProps extends React.HTMLAttributes<HTMLDivElement> {
  imageUrl: string;
  location: string;
  flag: string;
  stats: string;
  href?: string;
  themeColor: string; // Ex: "245 75% 60%" (formato HSL para CSS variables)
}

const DestinationCard = React.forwardRef<HTMLDivElement, DestinationCardProps>(
  (
    {
      className,
      imageUrl,
      location,
      flag,
      stats,
      href,
      themeColor,
      onClick,
      ...props
    },
    ref
  ) => {
    const cardContent = (
      <div
        className="relative block h-full w-full overflow-hidden rounded-xl shadow-md 
                   transition-all duration-500 ease-in-out 
                   group-hover:scale-105 group-hover:shadow-[0_0_60px_-15px_hsl(var(--theme-color)/0.6)]"
        aria-label={`Explorar trilha ${location}`}
        style={{
          boxShadow: `0 0 40px -15px hsl(var(--theme-color) / 0.5)`,
        }}
      >
        {/* Imagem de Fundo com Zoom suave */}
        <div
          className="absolute inset-0 bg-cover bg-center 
                     transition-transform duration-500 ease-in-out group-hover:scale-110"
          style={{ backgroundImage: `url(${imageUrl})` }}
        />

        {/* Gradiente Temático com cor HSL */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to top, hsl(var(--theme-color) / 0.95), hsl(var(--theme-color) / 0.6) 30%, transparent 60%)`,
          }}
        />

        {/* Conteúdo do Card */}
        <div className="relative flex h-full select-none flex-col justify-end p-6 text-on-primary">
          <h3 className="text-h3 font-bold tracking-tight sm:text-h2">
            {location} <span className="ml-1 text-h3">{flag}</span>
          </h3>
          <p className="mt-1 text-body-md font-medium text-on-primary/80">{stats}</p>

          {/* Botão de Ação */}
          <div
            className="mt-6 flex items-center justify-between rounded-md border border-[hsl(var(--theme-color)/0.35)] bg-[hsl(var(--theme-color)/0.25)] px-4 py-3 backdrop-blur-md 
                       transition-all duration-300 sm:mt-8 
                       group-hover:border-[hsl(var(--theme-color)/0.6)] group-hover:bg-[hsl(var(--theme-color)/0.45)]"
          >
            <span className="text-label-lg tracking-wide">Começar Agora</span>
            <ArrowRight className="size-4 transform transition-transform duration-300 group-hover:translate-x-1" />
          </div>
        </div>
      </div>
    );

    return (
      <div
        ref={ref}
        style={
          {
            "--theme-color": themeColor,
          } as React.CSSProperties
        }
        className={cn("group w-full h-full cursor-pointer", className)}
        onClick={onClick}
        {...props}
      >
        {href ? (
          <a
            href={href}
            className="block w-full h-full"
            onClick={(e) => {
              if (href === "#") e.preventDefault();
            }}
          >
            {cardContent}
          </a>
        ) : (
          cardContent
        )}
      </div>
    );
  }
);

DestinationCard.displayName = "DestinationCard";

export { DestinationCard };

