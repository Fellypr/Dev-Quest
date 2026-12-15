# DevQuest — Design System (`DESIGN.md`)

> **Fonte única oficial de identidade visual do projeto DevQuest.**  
> Todos os valores visuais definidos neste documento estão implementados em [`src/styles/tokens.css`](src/styles/tokens.css) e [`src/app/globals.css`](src/app/globals.css) usando **Tailwind CSS v4 (`@theme`)**. Desenvolvedores e agentes de IA devem consultar este documento e utilizar exclusivamente os tokens e utilitários documentados abaixo.

---

## 1. Overview & Visual Identity

### 1.1. Stack Tecnológica
| Camada | Tecnologia | Observação |
|---|---|---|
| Framework | Next.js 16 (App Router) + React 19 | TypeScript 5 |
| Estilização | Tailwind CSS v4 (`@tailwindcss/postcss`) | Tokens centralizados em `@theme` com reset de namespaces (`--color-*`, `--text-*`, `--radius-*`, `--shadow-*`) |
| Fontes | `next/font/google` (`Geist` e `Geist_Mono`) | Carregadas em `src/app/layout.tsx` |
| Ícones | `lucide-react` (UI) e `react-icons` (marcas/social) | Sem mistura de estilos no mesmo contexto |
| Animações | CSS Keyframes, `framer-motion` e `gsap` | Com suporte a `prefers-reduced-motion` |
| Tema | Dark-first (`color-scheme: dark`) | `next-themes` com `defaultTheme="dark"` |

### 1.2. Personalidade e Identidade Visual
O **DevQuest** adota uma estética **Dark / Deep Space** construída sobre fundos azul-marinho profundos (`#020617` / `#02040b`), superfícies elevadas translúcidas (glassmorphism sutil) e acentos vibrantes em **Indigo elétrico (`#6559ff`)**, **Azul elétrico (`#294dff`)**, **Roxo (`#9c33ff`)** e **Ciano (`#14dbff`)**.

- **Atmosfera:** Tecnológica, imersiva, focada em desenvolvedores e jornadas gamificadas de aprendizado.
- **Princípio de cor:** Fundos escuros de baixo ruído visual permitem que o único gradiente de marca (`--gradient-brand`) e os indicadores de progresso/seleção guiem a atenção sem fadiga ocular.
- **Consistência:** Os namespaces padrão do Tailwind (`color`, `text`, `radius`, `shadow`) são resetados com `initial` em `src/styles/tokens.css`, garantindo em tempo de build que nenhum valor arbitrário fora do sistema seja introduzido acidentalmente.

---

## 2. Color System

### 2.1. Brand Colors (Cores da Identidade)

| Categoria | Token CSS | Classe Tailwind | HEX | RGB | HSL | Finalidade | Onde Usar | Onde NÃO Usar |
|---|---|---|---|---|---|---|---|---|
| **Primary** | `--color-primary-500` | `primary-500` | `#6559ff` | `rgb(101, 89, 255)` | `hsl(244, 100%, 67%)` | Cor principal da marca ("Quest") | Logo, estado selecionado, hover de bordas de foco, destaques da marca | Fundos grandes de página ou texto pequeno sobre `surface-elevated` (use `primary-300` para links) |
| **Primary (Action)** | `--color-primary-600` | `primary-600` | `#5b4fcf` | `rgb(91, 79, 207)` | `hsl(246, 57%, 56%)` | Ação primária sólida com alto contraste | Botões `.btn-primary` (Continuar, Iniciar Jornada), checkmarks ativos | Texto sobre fundos escuros (baixo contraste: ~3.9:1) |
| **Secondary** | `--color-secondary-500` | `secondary-500` | `#294dff` | `rgb(41, 77, 255)` | `hsl(230, 100%, 58%)` | Cor complementar à principal | Fim do gradiente de marca, brilhos radiais sutis, estado `info` | Botões secundários isolados ou texto corrido sobre fundo escuro |
| **Tertiary** | `--color-tertiary-500` | `tertiary-500` | `#9c33ff` | `rgb(156, 51, 255)` | `hsl(271, 100%, 60%)` | Destaque de progresso e IA | Início do gradiente de marca, ícones de trilha, kickers (`tertiary-400` para texto AA) | Como texto pequeno abaixo de 14px (use `tertiary-400` `#a855f7` que atinge 5.03:1) |
| **Accent** | `--color-accent-400` | `accent-400` | `#14dbff` | `rgb(20, 219, 255)` | `hsl(189, 100%, 54%)` | Destaque pontual de alta energia | Avatar do usuário, categoria Mobile (`--color-area-mobile`), badge Back-End (`accent-500`) | Como cor de CTA principal ou preenchimento de grandes áreas |

### 2.2. Escalas Tonais (Primitives)

Foram criadas apenas as tonalidades com utilidade real na interface. Em componentes, prefira os **tokens semânticos** (Seção 2.3).

#### Primary (Indigo "Quest")
| Token | HEX | RGB | Uso Principal |
|---|---|---|---|
| `--color-primary-200` | `#c2b6ff` | `rgb(194, 182, 255)` | Hover de links (`fg-link-hover`), ícone `+` sobre gradiente |
| `--color-primary-300` | `#9b85ff` | `rgb(155, 133, 255)` | Links (`fg-link`), ícones em destaque, kicker sobre mídia |
| `--color-primary-400` | `#7d5cff` | `rgb(125, 92, 255)` | Anel de foco (`focus`), texto/borda de `.btn-outline` |
| `--color-primary-500` | `#6559ff` | `rgb(101, 89, 255)` | Identidade da marca, estado `selected`, hover de `.btn-primary` |
| `--color-primary-600` | `#5b4fcf` | `rgb(91, 79, 207)` | Fundo de `.btn-primary`, badges de check selecionado (contraste 6.06:1 com branco) |
| `--color-primary-700` | `#4a2bad` | `rgb(74, 43, 173)` | Borda default de `.btn-outline` |
| `--color-primary-950` | `#0f0d2e` | `rgb(15, 13, 46)` | Fundo hover de `.btn-outline`, fundo de avatar |

#### Secondary (Azul Elétrico)
| Token | HEX | RGB | Uso Principal |
|---|---|---|---|
| `--color-secondary-400` | `#7299fe` | `rgb(114, 153, 254)` | Texto informativo (`info-fg`, contraste 6.92:1 em `surface-elevated`) |
| `--color-secondary-500` | `#294dff` | `rgb(41, 77, 255)` | Cor base `info`, brilhos ambientais |
| `--color-secondary-600` | `#2b38ff` | `rgb(43, 56, 255)` | Extremo final do `--gradient-brand`, borda de avatar |

#### Tertiary (Roxo)
| Token | HEX | RGB | Uso Principal |
|---|---|---|---|
| `--color-tertiary-300` | `#c084fc` | `rgb(192, 132, 252)` | Texto de badges roxos (ex.: trilha ativa no WelcomeCard) |
| `--color-tertiary-400` | `#a855f7` | `rgb(168, 85, 247)` | Kickers (`.kicker`), percentuais de progresso, sigla de tecnologia |
| `--color-tertiary-500` | `#9c33ff` | `rgb(156, 51, 255)` | Acento decorativo roxo |
| `--color-tertiary-600` | `#8c1fff` | `rgb(140, 31, 255)` | Início do `--gradient-brand` |
| `--color-tertiary-700` | `#6b21a8` | `rgb(107, 33, 168)` | Bordas de destaque roxo (badge, ícone de roadmap, WelcomeCard) |
| `--color-tertiary-900` | `#220745` | `rgb(34, 7, 69)` | Fundo de badges roxos |
| `--color-tertiary-950` | `#13061f` | `rgb(19, 6, 31)` | Fundo do container de ícone do RoadmapCard |

#### Accent (Ciano)
| Token | HEX | RGB | Uso Principal |
|---|---|---|---|
| `--color-accent-400` | `#14dbff` | `rgb(20, 219, 255)` | Inicial do avatar do jogador, área Mobile (`--color-area-mobile`) |
| `--color-accent-500` | `#00d2df` | `rgb(0, 210, 223)` | Stack Back-End (`StackSelection` / `DynamicBackground`) |

#### Ink (Neutros Azulados)
| Token | HEX | RGB | Papel Semântico |
|---|---|---|---|
| `--color-ink-950` | `#02040b` | `rgb(2, 4, 11)` | `canvas` (Sidebar, telas imersivas, WelcomeCard) |
| `--color-ink-900` | `#020617` | `rgb(2, 6, 23)` | `background` (fundo global da aplicação) |
| `--color-ink-850` | `#050914` | `rgb(5, 9, 20)` | `surface` (cards padrão e containers) |
| `--color-ink-800` | `#080c19` | `rgb(8, 12, 25)` | `surface-hover` (hover de navegação, fundo de inputs) |
| `--color-ink-750` | `#0b1024` | `rgb(11, 16, 36)` | `surface-elevated` (painéis glass, toasts, modais) |
| `--color-ink-700` | `#111426` | `rgb(17, 20, 38)` | `surface-muted` (trilho de progresso, checkbox, input focado) |
| `--color-ink-600` | `#161f3b` | `rgb(22, 31, 59)` | `border-subtle`, `surface-highlight` |
| `--color-ink-500` | `#263057` | `rgb(38, 48, 87)` | `border` (bordas de controles neutros) |
| `--color-ink-400` | `#2a3b70` | `rgb(42, 59, 112)` | `border-strong` (hover de cards) |
| `--color-ink-300` | `#8f99b2` | `rgb(143, 153, 178)` | `fg-muted` (metadados, placeholders, ícones inativos) |
| `--color-ink-200` | `#aeb8d6` | `rgb(174, 184, 214)` | `fg-secondary` (descrições, parágrafos de apoio) |
| `--color-ink-50` | `#f2f5ff` | `rgb(242, 245, 255)` | `fg-primary` (títulos e textos principais) |

#### Feedback (Success, Warning, Error)
| Categoria | Token | HEX | Uso |
|---|---|---|---|
| **Success** | `--color-success-400` / `--color-success-500` / `--color-success-600` / `--color-success-950` | `#34d399` / `#10b981` / `#059669` / `#022c22` | Texto (`success-fg`), ícone/barra (`success`), fundos escuros de feedback |
| **Warning** | `--color-warning-400` / `--color-warning-500` / `--color-warning-950` | `#fbbf24` / `#f59e0b` / `#451a03` | Texto (`warning-fg`), ícone/borda (`warning`), fundos de alerta |
| **Error** | `--color-error-300` / `--color-error-500` / `--color-error-950` | `#fa7d87` / `#f23d52` / `#38060e` | Texto/erro de input (`error-fg`), ícone/borda (`error`), fundo `.btn-danger` |

### 2.3. Semantic Colors (Cores Semânticas)

| Token CSS | Classe Tailwind | Valor / Alias | Responsabilidade |
|---|---|---|---|
| `--color-background` | `bg-background` | `var(--color-ink-900)` (`#020617`) | Fundo principal da aplicação |
| `--color-canvas` | `bg-canvas` | `var(--color-ink-950)` (`#02040b`) | Fundo profundo (Sidebar, WelcomeCard, Onboarding) |
| `--color-surface` | `bg-surface` | `var(--color-ink-850)` (`#050914`) | Superfície padrão de cards e containers |
| `--color-surface-hover` | `bg-surface-hover` | `var(--color-ink-800)` (`#080c19`) | Hover de itens de navegação e fundo de inputs |
| `--color-surface-elevated` | `bg-surface-elevated` | `var(--color-ink-750)` (`#0b1024`) | Elementos com maior profundidade (painéis glass, toasts, modais) |
| `--color-surface-muted` | `bg-surface-muted` | `var(--color-ink-700)` (`#111426`) | Trilhos de progresso, checkboxes, input focado |
| `--color-surface-highlight` | `bg-surface-highlight` | `var(--color-ink-600)` (`#161f3b`) | Botões de ícone no header |
| `--color-surface-glass` | `bg-surface-glass` | `rgb(255 255 255 / 0.08)` | Cards e botões translúcidos sobre vídeo/imagem |
| `--color-overlay` | `bg-overlay` | `rgb(0 0 0 / 0.65)` | Máscara de legibilidade sobre vídeo/foto |
| `--color-fg-primary` | `text-fg-primary` | `var(--color-ink-50)` (`#f2f5ff`) | Textos de maior importância e títulos |
| `--color-fg-secondary` | `text-fg-secondary` | `var(--color-ink-200)` (`#aeb8d6`) | Descrições e informações complementares |
| `--color-fg-muted` | `text-fg-muted` | `var(--color-ink-300)` (`#8f99b2`) | Metadados, placeholders, links secundários |
| `--color-fg-link` | `text-fg-link` | `var(--color-primary-300)` (`#9b85ff`) | Links clicáveis em textos |
| `--color-fg-link-hover` | `text-fg-link-hover` | `var(--color-primary-200)` (`#c2b6ff`) | Hover de links |
| `--color-border-subtle` | `border-border-subtle` | `var(--color-ink-600)` (`#161f3b`) | Bordas de cards e divisores |
| `--color-border` | `border-border` | `var(--color-ink-500)` (`#263057`) | Bordas de botões neutros e controles |
| `--color-border-strong` | `border-border-strong` | `var(--color-ink-400)` (`#2a3b70`) | Borda em hover de cards interativos |
| `--color-border-glass` | `border-border-glass` | `rgb(255 255 255 / 0.10)` | Contorno de superfícies glass e inputs |
| `--color-focus` | `ring-focus` | `var(--color-primary-400)` (`#7d5cff`) | Indicadores de foco por teclado |
| `--color-selected` | `border-selected` | `var(--color-primary-500)` (`#6559ff`) | Itens e cards selecionados |
| `--color-success` / `success-fg` | `bg-success` / `text-success-fg` | `#10b981` / `#34d399` | Estados de sucesso |
| `--color-warning` / `warning-fg` | `bg-warning` / `text-warning-fg` | `#f59e0b` / `#fbbf24` | Alertas e avisos |
| `--color-error` / `error-fg` | `bg-error` / `text-error-fg` | `#f23d52` / `#fa7d87` | Erros de validação e ações destrutivas |
| `--color-info` / `info-fg` | `bg-info` / `text-info-fg` | `#294dff` / `#7299fe` | Informações e notificações |

#### Cores de Contraste (`On *`)
| Token | Valor | Uso |
|---|---|---|
| `--color-on-primary` | `#ffffff` | Texto e ícones sobre `.btn-brand`, `.btn-primary`, badges sólidos |
| `--color-on-secondary` | `#ffffff` | Texto e ícones sobre `secondary-500` / `secondary-600` |
| `--color-on-surface` | `var(--color-fg-primary)` (`#f2f5ff`) | Conteúdo principal sobre `surface` e `surface-elevated` |
| `--color-on-background` | `var(--color-fg-primary)` (`#f2f5ff`) | Conteúdo principal sobre `background` e `canvas` |

#### Gradientes Oficiais
| Token CSS | Utilitário | Definição | Uso Permitido |
|---|---|---|---|
| `--gradient-brand` | `bg-gradient-brand` | `linear-gradient(100deg, tertiary-600 0%, primary-600 50%, secondary-600 100%)` | **Único gradiente de marca**: `.btn-brand` (máx. 1 por tela) e barra de progresso |
| `--gradient-backdrop` | `bg-gradient-backdrop` | 2 radiais sutis (`primary-500/24%`, `secondary-500/20%`) sobre `background` | Fundo das telas de Autenticação |
| `--gradient-ambient` | `bg-gradient-ambient` | Gradiente desfocado (`secondary-600` → `tertiary-900`) | Brilhos ambientais de fundo no Onboarding |

### 2.4. Estados dos Componentes

Todos os estados derivam exclusivamente dos tokens definidos acima:

| Estado | Regra Visual Padrão | Tokens Utilizados |
|---|---|---|
| **Default** | Aparência base da variante | `surface`, `border-subtle`, `primary-600`, `fg-primary` |
| **Hover** | Elevação sutil de luminosidade ou borda; `-translate-y-0.5` em `.btn-brand` | `surface-hover`, `border-strong`, `primary-500`, `brightness-110` |
| **Active** | Compressão sutil (`active:scale-[0.98]` ou retorno `active:translate-y-0`) | Mesmo token da variante, sem troca de matiz |
| **Focus** | Anel visível `focus-visible:ring-2 ring-offset-2` | `ring-focus` (`#7d5cff`), `ring-offset-background` (`#020617`); em erro: `ring-error-fg` |
| **Disabled** | Redução de opacidade sem remoção de layout + cursor bloqueado | `disabled:opacity-60 disabled:cursor-not-allowed` |
| **Selected** | Borda `2px` destacada + brilho contido + badge check | `border-selected` (`#6559ff`), `shadow-glow-sm`, `bg-primary-600` |
| **Loading** | Spinner `animate-spin` herdando cor do texto + texto de ação em gerúndio + botão desabilitado | `border-primary-600 border-t-transparent` ou SVG `text-on-primary` |

---

## 3. Typography System

### 3.1. Famílias Tipográficas

As fontes já utilizadas pelo projeto (**Geist Sans** e **Geist Mono**) são ideais para um produto voltado a desenvolvedores: excelente legibilidade em telas escuras, numerais tabulares limpos e alta nitidez em tamanhos pequenos. **Não é necessária uma fonte secundária decorativa**, pois a hierarquia é resolvida com clareza por escala e peso.

| Categoria | Fonte | Token CSS / Classe | Origem / Carregamento | Pesos Utilizados | Finalidade | Fallbacks |
|---|---|---|---|---|---|---|
| **Primary Font** | **Geist** | `--font-sans` (`font-sans`) | `next/font/google` em `src/app/layout.tsx` (`--font-geist-sans`) | `400`, `500`, `600`, `700` | Toda a interface: títulos, parágrafos, botões, labels, navegação | `ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif` |
| **Secondary Font** | *Não utilizada* | — | — | — | Dispensada para manter coesão e performance de carregamento | — |
| **Monospace Font** | **Geist Mono** | `--font-mono` (`font-mono`) | `next/font/google` em `src/app/layout.tsx` (`--font-geist-mono`) | `400`, `500`, `600`, `700` | Blocos de código (`code`, `pre`, `kbd`, `samp`), identificadores e conteúdo técnico | `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace` |

### 3.2. Escala Tipográfica

| Token | Classe Tailwind | Font Family | Font Size | Font Weight | Line Height | Letter Spacing | Aplicação |
|---|---|---|---|---|---|---|---|
| **Display** | `text-display` | `font-sans` | `clamp(3rem, 5vw, 4.75rem)` (48–76px) | `700` (Bold) | `1.0` | `-0.02em` | Hero / destaque excepcional (ex.: lateral de Cadastro) |
| **H1** | `text-h1` | `font-sans` | `2.5rem` (40px) | `700` (Bold) | `1.1` | `-0.02em` | Título principal da página (Landing, Auth desktop, Onboarding) |
| **H2** | `text-h2` | `font-sans` | `1.75rem` (28px) | `700` (Bold) | `1.25` | `-0.01em` | Títulos de seção principal e WelcomeCard |
| **H3** | `text-h3` | `font-sans` | `1.5rem` (24px) | `600` (Semibold) | `1.3` | `-0.01em` | Subtítulos, cabeçalho de view, wordmark do logo |
| **H4** | `text-h4` | `font-sans` | `1.125rem` (18px) | `600` (Semibold) | `1.4` | `0` | Títulos de cards e componentes |
| **Body Large** | `text-body-lg` | `font-sans` | `1rem` (16px) | `400` (Regular) | `1.5` | `0` | Subtítulos de página, introduções e textos de destaque |
| **Body Medium** | `text-body-md` | `font-sans` | `0.875rem` (14px) | `400` (Regular) | `1.5` | `0` | Textos comuns, inputs, links de rodapé, navegação |
| **Body Small** | `text-body-sm` | `font-sans` | `0.8125rem` (13px) | `400` (Regular) | `1.5` | `0` | Descrições compactas dentro de cards e toasts |
| **Label Large** | `text-label-lg` | `font-sans` | `0.875rem` (14px) | `600` (Semibold) | `1.25` | `0` | Labels de formulário, botões médios/grandes, títulos de coluna |
| **Label Small** | `text-label-sm` | `font-sans` | `0.75rem` (12px) | `600` (Semibold) | `1.33` | `0` | Botões compactos, kickers (`.kicker`), mensagens de erro, badges |
| **Caption** | `text-caption` | `font-sans` | `0.6875rem` (11px) | `500` (Medium) | `1.45` | `0` | Legendas, metadados de card, tags de área |

### 3.3. Pesos Tipográficos

Padronizados em 4 pesos (eliminando `font-black` / `900` arbitrário):

| Nome | Valor CSS | Classe Tailwind | Uso |
|---|---|---|---|
| **Regular** | `400` | `font-normal` | Parágrafos, descrições, corpo de texto |
| **Medium** | `500` | `font-medium` | Inputs, legendas, botões de texto sutis |
| **Semibold** | `600` | `font-semibold` | Labels, botões, H3, H4, links de ação |
| **Bold** | `700` | `font-bold` | Display, H1, H2, CTAs de autenticação, ênfase forte |

---

## 4. Spacing & Layout

### 4.1. Spacing Scale (Grid base de 4px)

A unidade base definida em `tokens.css` é `--spacing: 0.25rem` (`4px`). Todos os paddings, margens e gaps devem seguir múltiplos desta escala:

| Passo Tailwind | Valor | Uso Comum no Projeto |
|---|---|---|
| `1` | `4px` (`0.25rem`) | Gaps mínimos entre badge e ícone, padding interno de tags |
| `2` | `8px` (`0.5rem`) | Gap entre texto e ícone em botões, margem de erro de input |
| `3` | `12px` (`0.75rem`) | Gap interno de inputs, espaçamento de itens de lista |
| `4` | `16px` (`1rem`) | Padding padrão de cards (`p-4`), gap entre cards do Dashboard |
| `5` | `20px` (`1.25rem`) | Padding de containers de view (`p-5`), espaçamento de formulário (`space-y-5`) |
| `6` | `24px` (`1.5rem`) | Padding de seções e cards da Landing (`p-6`), gap entre colunas |
| `8` | `32px` (`2rem`) | Padding de painéis glass (`sm:p-8`), margem superior de formulários (`mt-8`) |
| `12` | `48px` (`3rem`) | Altura de inputs e CTAs grandes (`h-12`), espaçamento entre blocos |
| `16` | `64px` (`4rem`) | Largura da Sidebar recolhida (`w-16`), padding vertical de Footer (`py-16`) |

### 4.2. Layout & Breakpoints

| Contexto | Largura / Estrutura |
|---|---|
| **Landing Page / Footer** | `max-w-6xl` (`1152px`) para seções; `max-w-7xl` (`1280px`) para Navbar |
| **Dashboard** | `SideBar` fixa lateral (`w-16` recolhida → `w-60` expandida) + área fluida com `px-5` |
| **Autenticação** | Login centralizado (`max-w-[27.5rem]`); Cadastro split em `lg:grid-cols-[minmax(0,1.08fr)_minmax(26rem,0.92fr)]` |
| **Onboarding (Presentation)** | Centralizado full-viewport (`max-w-[750px]` header, `max-w-[882px]` níveis, `max-w-[960px]` stacks) |
| **Breakpoints Tailwind** | `sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px` |

---

## 5. Shapes & Borders

### 5.1. Border Radius

| Nível | Token CSS | Classe Tailwind | Valor | Aplicação |
|---|---|---|---|---|
| **Extra Small** | `--radius-xs` | `rounded-xs` | `4px` (`0.25rem`) | Tags pequenas (ex.: badge de área no RoadmapCard) |
| **Small** | `--radius-sm` | `rounded-sm` | `6px` (`0.375rem`) | Checkboxes, botões de ícone pequenos (`.btn-icon`), barras de gráfico |
| **Medium** | `--radius-md` | `rounded-md` | `10px` (`0.625rem`) | Botões (`.btn`), inputs (`.field`), itens da Sidebar, avatar |
| **Large** | `--radius-lg` | `rounded-lg` | `14px` (`0.875rem`) | Cards padrão (`.card`), WelcomeCard, cards de experiência, ícones de destaque |
| **Extra Large** | `--radius-xl` | `rounded-xl` | `20px` (`1.25rem`) | Painéis glass (`.glass-panel`), toasts, cards de stack/tecnologia, DestinationCard |
| **Full / Pill** | *(built-in)* | `rounded-full` | `9999px` | Badges pill, avatares circulares, barras de progresso, botões pill de fluxo |

### 5.2. Bordas e Divisores
- **Espessura padrão:** `1px` (`border`). Use `2px` (`border-2`) apenas para indicar **seleção ativa** (`border-selected`).
- **Divisores:** `h-px` ou `w-px` com `bg-border-subtle` (`#161f3b`).
- **Cards sobre fundo escuro:** `border-border-subtle` (hover: `border-border-strong`).
- **Superfícies Glass / sobre mídia:** `border-border-glass` (`white/10%`, hover: `border-border-glass-strong` `white/25%`).

---

## 6. Elevation & Shadows

Em interfaces escuras, a profundidade é comunicada primeiro pela **hierarquia de superfície** (`canvas` → `background` → `surface` → `surface-elevated`) somada a bordas sutis, e reforçada por sombras contidas:

| Nível | Token CSS | Classe Tailwind | Valor | Aplicação |
|---|---|---|---|---|
| **Shadow Small** | `--shadow-sm` | `shadow-sm` | `0 4px 12px -2px rgb(0 0 0 / 0.25)` | `.btn-primary`, `TechGrid` cards, ícones de toast, controles flutuantes |
| **Shadow Medium** | `--shadow-md` | `shadow-md` | `0 8px 32px rgb(0 0 0 / 0.45)` | Navbar com scroll, `.fan-card`, `DestinationCard`, botão voltar glass |
| **Shadow Large** | `--shadow-lg` | `shadow-lg` | `0 28px 90px rgb(0 0 0 / 0.5), inset 0 1px 0 rgb(255 255 255 / 0.08)` | `.glass-panel` (cards de Auth, toasts `CardSuccess`/`CardError`), overlays |
| **Glow** | `--shadow-glow` | `shadow-glow` | `0 18px 45px -12px color-mix(in oklab, primary-500 65%, transparent)` | `.btn-brand`, ícones de destaque da Landing, hover de `.fan-card` |
| **Glow Small** | `--shadow-glow-sm` | `shadow-glow-sm` | `0 0 24px color-mix(in oklab, primary-500 30%, transparent)` | Cards selecionados (`CardStacks`, `StackSelection`, `TechGrid`), CTA de fluxo |

---

## 7. Iconography

| Biblioteca | Uso | Exemplos no Projeto |
|---|---|---|
| **`lucide-react`** | **Padrão oficial** para ícones de UI | `Mail`, `Lock`, `Eye`, `EyeOff`, `Check`, `LogIn`, `User`, `Sun`, `AlertCircle`, `X`, `ArrowRight`, `Cpu`, `Users`, `Bot`, `Code2`, `Map` |
| **`react-icons/si`** | Exclusivo para logotipos de tecnologias (`TechGrid`) | `SiReact`, `SiNextdotjs`, `SiNodedotjs`, `SiFlutter`, `SiSpringboot`, etc. |
| **`react-icons/fa` / `fa6`** | Ícones de redes sociais no Footer | `FaGithub`, `FaLinkedin` |

### Regras de Uso
- **Tamanhos padronizados:** `size-4` (`16px`) em botões compactos/toasts, `size-5` (`20px`) em inputs e botões principais, `size-6` / `size-7` (`24px`–`28px`) em containers de destaque.
- **Espessura do traço (`strokeWidth`):** `1.8` para ícones de input/navegação; `2.0`–`2.2` para ícones em botões e cards; `2.6`–`3.0` apenas para checkmarks pequenos (`size-3.5`).
- **Cores:** Sempre herdam `currentColor` ou usam tokens semânticos (`text-fg-muted`, `text-primary-300`, `text-on-primary`). Exceção: ícones de marcas externas em `TechGrid` podem exibir sua cor oficial de marca apenas quando o card estiver selecionado (`active`).
- **Alinhamento:** Sempre use `shrink-0` dentro de containers `flex items-center` e `aria-hidden="true"` quando o ícone for decorativo acompanhado de texto.

---

## 8. Components

### 8.1. Buttons (`.btn`)
Definidos em `src/app/globals.css` (`@layer components`). Altura e largura são controladas por utilitários no ponto de uso (`h-10`, `h-12`, `h-13`, `w-full`).

| Variante | Classe | Cores (Bg / Borda / Texto) | Tipografia | Radius | Estados |
|---|---|---|---|---|---|
| **Brand CTA** | `.btn .btn-brand` | `bg-gradient-brand` / — / `text-on-primary` | `text-label-lg` (`font-bold` em Auth) | `rounded-md` (ou `rounded-full` na Landing) | Hover `-translate-y-0.5 brightness-110`; Focus `ring-focus`; Disabled `opacity-60` |
| **Primary** | `.btn .btn-primary` | `bg-primary-600` / — / `text-on-primary` | `text-body-lg font-semibold` | `rounded-full` (fluxo) ou `rounded-md` | Hover `bg-primary-500`; Active `scale-[0.98]`; `shadow-glow-sm` |
| **Outline** | `.btn .btn-outline` | Transparente / `border-primary-700` / `text-primary-400` | `text-label-sm` | `rounded-md` | Hover `border-primary-400 bg-primary-950` |
| **Ghost** | `.btn .btn-ghost` | Transparente / `border-border` / `text-fg-secondary` | `text-label-sm` | `rounded-md` | Hover `border-primary-500 text-fg-primary` |
| **Glass** | `.btn .btn-glass` | `bg-surface-glass` / `border-border-glass` / `text-fg-secondary` | `text-label-sm` / `text-label-lg` | `rounded-md` ou `rounded-full` | `backdrop-blur-md`; Hover `bg-surface-glass-hover text-fg-primary` |
| **Danger** | `.btn .btn-danger` | `bg-error-950/40` / `border-error-500/40` / `text-error-fg` | `text-label-sm` | `rounded-md` | Hover `bg-error-950/70`; Focus `ring-error-fg` |
| **Icon** | `.btn-icon` | Transparente / — / `text-fg-muted` | — | `rounded-sm` | Hover `bg-surface-glass text-fg-primary`; Focus `ring-focus` |

### 8.2. Inputs (`.field`, `.field-label`, `.field-input`, `.field-error`)
- **Cores:** Fundo `bg-surface-hover/80`, borda `border-border-glass`, ícones `text-fg-muted`, texto `text-fg-primary`, placeholder `text-fg-muted`.
- **Tipografia:** Label `.field-label` (`text-label-lg`), input `.field-input` (`text-body-md font-medium`), erro `.field-error` (`text-label-sm text-error-fg`).
- **Espaçamento e Dimensão:** `h-12`, `px-4`, `gap-3`.
- **Border Radius:** `rounded-md` (`10px`).
- **Estados:** Focus-within `border-focus bg-surface-muted ring-3 ring-focus/20`; Erro via `data-invalid="true"` (`border-error/70 focus-within:border-error-fg focus-within:ring-error/20`).

### 8.3. Checkboxes
- **Estrutura:** `<input type="checkbox" className="peer sr-only" />` + caixa visual `size-5 rounded-sm border border-border-glass bg-surface-muted`.
- **Estados:** Checked `peer-checked:border-selected peer-checked:bg-selected` com ícone `Check` (`size-3.5 text-on-primary`); Focus `peer-focus-visible:ring-2 peer-focus-visible:ring-focus`.

### 8.4. Cards & Surfaces
| Variante | Classe / Componente | Cores | Padding | Radius | Estados |
|---|---|---|---|---|---|
| **Card Padrão** | `.card` (`RoadmapInviteCard`, `CreateRoadmapView`) | `bg-surface border-border-subtle` | `p-4` ou `p-5` | `rounded-lg` | Estático |
| **Card Interativo** | `.card .card-interactive` (`RoadmapCard`) | `bg-surface border-border-subtle` | `p-4` | `rounded-lg` | Hover `border-border-strong` |
| **Hero / Welcome Card** | `WelcomeCard` | `bg-canvas border-tertiary-700/60` | `pl-10 py-6` | `rounded-lg` | Contém `.btn-brand` |
| **Glass Panel** | `.glass-panel` (Auth Forms) | `bg-surface-elevated/80 border-border-glass shadow-lg backdrop-blur-2xl` | `px-6 py-7 sm:p-8` | `rounded-xl` | Elevação máxima |
| **Selection Card** | `CardStacks`, `StackSelection`, `TechGrid` | `bg-surface-elevated/55–75` ou `bg-surface-glass`, `border-border-glass` | `p-4` / `p-7` | `rounded-lg` / `rounded-xl` | Hover `border-border-glass-strong`; Selected `border-2 border-selected shadow-glow-sm` |

### 8.5. Badges & Tags
- **Trilha Ativa (Pill):** `rounded-full border border-tertiary-700 bg-tertiary-900/70 px-3 py-1 text-label-sm text-tertiary-300` com ponto `size-1.5 rounded-full bg-tertiary-400`.
- **Tag de Área:** `rounded-xs border border-border-subtle px-1.5 py-0.5 text-caption text-fg-muted`.
- **Kicker:** `.kicker` (`text-label-sm text-tertiary-400`).

### 8.6. Notifications / Toasts (`CardSuccess`, `CardError`)
- **Base:** `.glass-panel` com `bg-surface-elevated/90 p-5`, `min-w-[300px] max-w-[380px]`.
- **Variações:**
  - `CardSuccess`: `border-success/30`, ícone `bg-success text-on-primary ring-4 ring-success/15`, barra de progresso `bg-success`, `aria-live="polite"`.
  - `CardError`: `border-error/30`, ícone `bg-error text-on-primary ring-4 ring-error/15`, barra de progresso `bg-error`, `aria-live="assertive"`.
- **Fechar:** `.btn-icon size-7` com `aria-label`.

### 8.7. Progress Bar (`RoadmapCard`)
- **Trilho:** `h-2 w-full rounded-full bg-surface-muted overflow-hidden` com `role="progressbar"` e atributos `aria-valuenow/min/max`.
- **Preenchimento:** `h-full rounded-full bg-gradient-brand transition-all duration-500`.
- **Métrica:** `text-label-sm text-tertiary-400`.

### 8.8. Navigation (`SideBar`, `NavbarLandingPage`, `HeaderDashboard`, `Footer`)
- **`SideBar`:** `bg-canvas border-r border-border-subtle`, transição `w-16` ↔ `w-60`; item ativo/link `h-12 rounded-md text-fg-secondary hover:bg-surface-hover hover:text-fg-primary focus-visible:ring-2 focus-visible:ring-focus`; logout `.btn .btn-danger`.
- **`NavbarLandingPage`:** `h-20`, transparente no topo → `border-b border-border-glass bg-background/85 shadow-md backdrop-blur-xl` ao rolar.
- **`HeaderDashboard`:** Botões circulares `bg-surface-highlight border border-border rounded-full text-fg-secondary`.
- **`Footer`:** `border-t border-primary-500/25 bg-surface-elevated/60`, links `text-body-md text-fg-muted hover:text-fg-link`, divisor `border-border-subtle`.

### 8.9. Dividers
- Horizontal: `border-t border-border-subtle` (ou `h-px bg-border-subtle`).
- Vertical: `w-px bg-border-subtle` (ex.: separador interno do `RoadmapCard`).

---

## 9. Accessibility (WCAG 2.2 AA)

### 9.1. Matriz de Contraste Verificada

| Combinação (Texto / Fundo) | Tokens | Ratio | Nível WCAG 2.2 |
|---|---|---|---|
| `#f2f5ff` sobre `#020617` | `fg-primary` / `background` | **18.52 : 1** | AAA |
| `#aeb8d6` sobre `#050914` | `fg-secondary` / `surface` | **10.07 : 1** | AAA |
| `#aeb8d6` sobre `#0b1024` | `fg-secondary` / `surface-elevated` | **9.54 : 1** | AAA |
| `#8f99b2` sobre `#020617` | `fg-muted` / `background` | **7.08 : 1** | AAA |
| `#8f99b2` sobre `#0b1024` | `fg-muted` / `surface-elevated` | **6.61 : 1** | AA (AAA grande) |
| `#8f99b2` sobre `#111426` | `fg-muted` / `surface-muted` | **6.40 : 1** | AA |
| `#ffffff` sobre `#5b4fcf` | `on-primary` / `primary-600` | **6.06 : 1** | AA |
| `#ffffff` sobre `#2b38ff` | `on-primary` / `secondary-600` | **6.75 : 1** | AA |
| `#ffffff` sobre `#8c1fff` | `on-primary` / `tertiary-600` | **5.59 : 1** | AA |
| `#9b85ff` sobre `#0b1024` | `fg-link` / `surface-elevated` | **6.46 : 1** | AA |
| `#7d5cff` sobre `#050914` | `primary-400` / `surface` | **4.59 : 1** | AA |
| `#a855f7` sobre `#050914` | `tertiary-400` / `surface` | **5.03 : 1** | AA |
| `#fa7d87` sobre `#0b1024` | `error-fg` / `surface-elevated` | **7.50 : 1** | AAA |
| `#34d399` sobre `#0b1024` | `success-fg` / `surface-elevated` | **9.81 : 1** | AAA |
| `#fbbf24` sobre `#0b1024` | `warning-fg` / `surface-elevated` | **11.29 : 1** | AAA |
| `#7299fe` sobre `#0b1024` | `info-fg` / `surface-elevated` | **6.92 : 1** | AA |
| `#14dbff` sobre `#0f0d2e` | `accent-400` / `primary-950` | **11.28 : 1** | AAA |
| `#c084fc` sobre `#220745` | `tertiary-300` / `tertiary-900` | **6.71 : 1** | AA |

### 9.2. Navegação por Teclado, Foco e Movimento
- **Foco visível obrigatório:** Todos os elementos interativos (`.btn`, `.btn-icon`, links de navegação, checkboxes, cards selecionáveis) expõem `focus-visible:ring-2 focus-visible:ring-focus` (ou `ring-error-fg` em botões destrutivos).
- **Semântica ARIA:** Formulários utilizam `aria-invalid` e `aria-describedby`; toasts usam `role="alert"` + `aria-live`; barras de progresso usam `role="progressbar"` + `aria-valuenow/min/max`; ícones decorativos usam `aria-hidden="true"`.
- **Movimento reduzido:** `@media (prefers-reduced-motion: reduce)` em `src/app/globals.css` desabilita `scroll-behavior: smooth` e animações de revelação (`animate-hero-title`, `animate-typewriter-*`, `typewriter-cursor`).

---

## 10. Design Guidelines

### 10.1. Regras Obrigatórias (Do's & Don'ts)

| Faça (Do) | Evite (Don't) |
|---|---|
| Use tokens semânticos (`bg-surface`, `text-fg-secondary`, `border-border-subtle`) | Usar códigos HEX inline (`bg-[#050914]`, `text-[#aeb8d6]`) nos componentes |
| Use a escala tipográfica oficial (`text-h2`, `text-body-md`, `text-label-sm`) | Usar tamanhos arbitrários (`text-[13px]`, `text-[23px]`) ou `font-black` |
| Use no máximo **um** `.btn-brand` (com `--gradient-brand`) por tela | Colocar múltiplos gradientes diferentes competindo na mesma tela |
| Use `primary-300` (`fg-link`) para links sobre `surface-elevated` | Usar `primary-500` ou `tertiary-500` como texto pequeno (contraste < 4.5:1) |
| Mantenha o grid de espaçamento de 4px (`gap-4`, `p-5`, `p-6`) | Usar espaçamentos arbitrários quebrados (`gap-[13px]`, `px-[18px]`) |
| Use `lucide-react` para qualquer novo ícone de interface | Misturar bibliotecas de ícones de UI ou criar SVGs manuais redundantes |

### 10.2. Exemplos de Uso no Código

#### Card padrão com ação secundária
```tsx
<section className="card card-interactive flex items-center justify-between gap-4 p-4">
  <div className="flex flex-col gap-1">
    <span className="kicker">Próxima etapa</span>
    <h3 className="text-h4 text-fg-primary">Estruturas de Dados</h3>
    <p className="text-body-sm text-fg-secondary">
      Domine listas, pilhas e filas com desafios práticos.
    </p>
  </div>
  <button type="button" className="btn btn-outline h-10 text-label-sm">
    Continuar
  </button>
</section>
```

#### Campo de formulário com validação
```tsx
<div>
  <label htmlFor="email" className="field-label">
    E-mail
  </label>
  <div className="field" data-invalid={!!errors.email}>
    <Mail className="size-5 shrink-0" strokeWidth={1.8} aria-hidden="true" />
    <input
      id="email"
      type="email"
      placeholder="seu@email.com"
      className="field-input"
      aria-invalid={!!errors.email}
    />
  </div>
  {errors.email && <p className="field-error">{errors.email.message}</p>}
</div>
```

#### Botão CTA principal de marca
```tsx
<button type="submit" className="btn btn-brand h-12 w-full">
  Criar novo roadmap
</button>
```

### 10.3. Manutenção e Evolução
1. Para adicionar ou alterar qualquer cor, fonte, raio ou sombra, edite exclusivamente [`src/styles/tokens.css`](src/styles/tokens.css) e atualize a tabela correspondente neste `DESIGN.md`.
2. Receitas de componentes compartilhados pertencem à camada `@layer components` em [`src/app/globals.css`](src/app/globals.css).
3. Nunca reintroduza cores ou tamanhos padrão do Tailwind que conflitem com os tokens definidos em `@theme`.
