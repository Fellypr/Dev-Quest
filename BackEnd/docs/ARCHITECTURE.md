# Arquitetura e Engenharia de Software — Dev-Quest BackEnd

Este documento aprofunda as decisões arquiteturais, padrões de design, fluxo de segurança e estratégias pedagógicas implementadas no **Dev-Quest BackEnd**.

---

## 1. Visão Arquitetural em Camadas

O sistema adota uma separação rigorosa de responsabilidades baseada nos princípios de **Separation of Concerns (SoC)** e **Dependency Inversion (DIP)**:

```mermaid
graph TD
    Client["Front-End / Mobile / Swagger"] -->|HTTP / JSON| Controller["Controllers (v1)<br/>• AuthV1Controller<br/>• AiV1Controller<br/>• RoadmapV1Controller<br/>• LessonV1Controller"]
    Controller -->|DTOs Tipados| Services["Camada de Serviços (Services)<br/>• AuthService, JwtService<br/>• AiRequestService, RoadmapService<br/>• LessonContentService, GamificationService"]
    Services -->|Contratos de Interfaces| Interfaces["Interfaces Abstratas<br/>• IAuthService, IJwtService, IGamificationService<br/>• IAiRequestService, IRoadmapService<br/>• ILessonContentService<br/>• ILessonPrefetchQueue, ILessonGenerationCoordinator"]
    Services -->|Enfileira Prefetch| BgWorker["Background & Concorrência<br/>• LessonPrefetchQueue (Channel Bounded)<br/>• LessonPrefetchBackgroundService<br/>• LessonGenerationCoordinator (Single-Flight)"]
    BgWorker -->|PrefetchLessonContentAsync| Services
    Services -->|Entity Framework Core| Data["Acesso a Dados (Data)<br/>• AppDbContext"]
    Services -->|Prompts com Guardrails| Prompts["Prompts Pedagógicos<br/>• RoadmapPrompt<br/>• LessonContentPrompt"]
    Services -->|HttpClient Resiliente| OpenRouter["Provedor de IA Externo<br/>(OpenRouter / LLM)"]
    Data -->|Npgsql| DB[(PostgreSQL Database)]
```

---

## 2. Engenharia de Segurança de Sessão (Access Token + Refresh Token SHA-256)

Para proteger o usuário contra **XSS (Cross-Site Scripting)**, **CSRF (Cross-Site Request Forgery)** e **Ataques de Repetição/Replay Attacks (RFC 6819)**, o sistema utiliza a arquitetura de tokens híbrida recomendada pela OWASP, enriquecida com rastreamento de IP e revogação em família:

### 2.1. Fluxo de Autenticação e Rotação Legítima

```mermaid
sequenceDiagram
    autonumber
    actor User as Desenvolvedor (Front-End)
    participant API as Dev-Quest API
    participant DB as PostgreSQL

    User->>API: POST /api/v1/auth/login { email, password } (Captura IP do cliente)
    API->>DB: Consulta usuário e valida hash BCrypt
    Note over API: Emite Access Token (JWT - 15m)<br/>Gera 64 bytes aleatórios (Refresh Token)<br/>Calcula Hash SHA-256 do Refresh Token
    API->>DB: Salva RefreshTokens (TokenHash, CreatedByIp)
    API-->>User: Retorna 200 OK<br/>Body: { token (Access Token) }<br/>Set-Cookie: refreshToken (HttpOnly, Secure, SameSite=Lax)

    Note over User: Access Token fica apenas na memória RAM (React state)<br/>Cookie fica sob custódia segura do Navegador

    User->>API: Requisições normais com Header Authorization: Bearer <token>
    API-->>User: 200 OK (Dados protegidos)

    Note over User: Após 15 minutos: Access Token expira (401 Unauthorized)

    User->>API: POST /api/v1/auth/refresh (Browser envia Cookie com IP atual)
    API->>API: Calcula SHA-256 do token recebido no Cookie
    API->>DB: Busca registro onde TokenHash coincide e IsActive == true
    Note over API: Rotação OWASP + Linhagem (SCRUM-13):<br/>1. Marca RevokedAt = DateTime.UtcNow<br/>2. Grava RevokedByIp<br/>3. Grava ReplacedByTokenHash = Hash(NovoToken)<br/>4. Emite novo par com CreatedByIp
    API->>DB: Salva alterações e insere o novo token
    API-->>User: 200 OK com novo Access Token na RAM e Cookie atualizado
```

---

### 2.2. Detecção de Replay Attack e Revogação em Família (SCRUM-14 / RFC 6819)

Se um token antigo for interceptado e reutilizado após uma rotação prévia, a API detecta a anomalia através da linhagem de substituição e dispara a contenção imediata:

```mermaid
sequenceDiagram
    autonumber
    actor Attacker as Invasor / Replay Attack
    participant API as Dev-Quest API
    participant DB as PostgreSQL
    actor Victim as Usuário Legítimo

    Note over Victim,Attacker: O token T1 já foi rotacionado por T2 (ReplacedByTokenHash = Hash(T2))
    Attacker->>API: POST /api/v1/auth/refresh com Cookie do Token T1
    API->>API: Calcula SHA-256(T1)
    API->>DB: Busca registro de T1 no banco
    Note over API: Validação de Segurança:<br/>T1.IsRevoked == true E ReplacedByTokenHash != null!<br/>🚨 Tentativa de Replay Attack detectada!
    API->>DB: Busca TODAS as sessões ativas do UserId
    Note over API: Contenção de Emergência (Revogação em Família):<br/>- RevokedAt = DateTime.UtcNow<br/>- RevokedByIp = IP do Invasor<br/>- ReplacedByTokenHash = "REVOKED_FAMILY_REPLAY_ATTACK"
    API->>DB: Persiste revogação de todas as sessões
    Note over API: Registra Log de Alerta com UserId e IP
    API-->>Attacker: 401 Unauthorized ("Violação de segurança detectada...")<br/>Set-Cookie: refreshToken=; Max-Age=0 (Cookie deletado)
    Note over Victim: Na próxima requisição do usuário legítimo, T2 estará revogado,<br/>forçando novo login e impedindo qualquer ação do invasor.
```

---

### 2.3. Regras de Segurança Implementadas:
1. **Access Token Volátil (RAM):**
   - Assinado com `HmacSha256`, expira em **15 minutos**.
   - Contém claims essenciais: `sub`, `email`, `unique_name`, `nameid`, `jti`.
   - **Nunca** é gravado no `localStorage` ou `sessionStorage`, prevenindo roubo via XSS.
2. **Refresh Token Criptográfico (Cookie HttpOnly):**
   - Expira em **7 dias**.
   - Possui flags de segurança: `HttpOnly = true` (inacessível via scripts JS), `Secure = true` (em HTTPS), `SameSite = SameSiteMode.Lax` e `Path = "/api/v1/auth"`.
3. **Armazenamento Seguro do Refresh Token (`TokenHash`):**
   - O banco de dados armazena **apenas o hash SHA-256 em formato hexadecimal**, nunca a chave em texto puro.
   - Protege contra vazamento de credenciais caso haja cópia ou backup não autorizado do banco de dados.
4. **Auditoria de IP e Linhagem de Tokens (SCRUM-13):**
   - `CreatedByIp`: Identifica o endereço IP que gerou o token (via cabeçalho `X-Forwarded-For` ou `RemoteIpAddress`).
   - `RevokedByIp`: Registra o IP que invalidou o token.
   - `ReplacedByTokenHash`: Mantém a cadeia de rotação ligando o token antecessor ao sucessor.
5. **Defesa Ativa contra Ataques de Reuso / Replay Attack (SCRUM-14):**
   - Implementa a recomendação formal da **RFC 6819, Seção 5.2.2.3**.
   - A apresentação de um token antigo rotacionado revoga automaticamente **todos** os tokens ativos do usuário (`REVOKED_FAMILY_REPLAY_ATTACK`), interrompendo a sessão comprometida.
   - **Logout Voluntário Preservado:** Sessões encerradas intencionalmente pelo usuário (`ReplacedByTokenHash == null`) não invalidam as demais sessões ativas do mesmo usuário em outros dispositivos.

---

## 3. Arquitetura do Motor Pedagógico de IA (Roadmaps)

A geração de trilhas de aprendizado combina Inteligência Artificial generativa com integridade relacional no banco de dados.

### 3.1. Tripla Separação de DTOs

Para garantir desacoplamento total entre o cliente HTTP, o modelo de linguagem e o banco relacional, a API adota 3 contratos distintos:

```text
┌──────────────────────────────────────┐
│ 1. CreateRoadmapRequestV1Dto         │  Entrada HTTP do cliente
│    (Specialty, Stack, Language, ...) │  Sem IDs, focado no objetivo didático
└──────────────────┬───────────────────┘
                   │
                   ▼
┌──────────────────────────────────────┐
│ 2. AiRoadmapOutputDto                │  Contrato com a saída JSON da IA
│    (title, description, topics, ...) │  Não conhece bancos, chaves PK/FK
└──────────────────┬───────────────────┘
                   │
                   ▼  (Validação de Schema + Transação Atômica EF Core)
┌──────────────────────────────────────┐
│ 3. CreateRoadmapResponseV1Dto        │  Saída HTTP para o Front-End
│    (RoadmapId, IdTopic, IdLesson...) │  Completo com IDs, XP e Progresso
└──────────────────────────────────────┘
```

### 3.2. Guardrails e Sanitização de Prompts (`RoadmapPrompt.cs`)
* **Prompt Injection Defense:** A classe `RoadmapPrompt` sanitiza os parâmetros de entrada (`Specialty`, `Stack`, `Language`) para remover tentativas de injeção de instruções maliciosas.
* **Schema JSON Estrito:** O system prompt instrui a IA a responder **estritamente em formato JSON puro**, sem markdown ou texto conversacional. O `RoadmapService` passa explicitamente `ResponseFormat: new AiResponseFormatV1Dto("json_object")`, fazendo o `AiRequestService` aplicar `CleanJsonFences` na resposta.
* **Fallback e Tratamento de Exceções:** Caso a IA responda fora do schema esperado, o `RoadmapService` captura a falha de desserialização com `JsonException`, registra logs de erro e devolve resposta amigável ao cliente sem quebrar a aplicação.

### 3.3. Geração Sob Demanda de Conteúdo de Aulas (`LessonV1Controller` + `LessonContentService` + Cache-Aside)

Para evitar custos excessivos de tokens e latência na criação inicial do roadmap, o subdomínio de aulas foi isolado em um controlador próprio (`LessonV1Controller` em `/api/v1/lessons`, com `[Authorize]` no nível da classe) apoiado pelo serviço `LessonContentService` (`ILessonContentService`), seguindo o padrão **Cache-Aside**:

```mermaid
flowchart TD
    A["GET /api/v1/lessons/{lessonId}/content<br/>ou POST /api/v1/lessons/{lessonId}/content/regenerate"] --> B["Valida JWT [Authorize]<br/>User.TryGetAuthenticatedUserId(...)"]
    B --> C["Consulta projetada AsNoTracking() pela PK IdLesson<br/>(aula, tópico, trilha, nível do framework e OwnerUserId)"]
    C --> D{Aula existe?}
    D -- Não --> E["404 Not Found"]
    D -- Sim --> F{"OwnerUserId == userId?<br/>(Proteção BOLA/IDOR)"}
    F -- Não --> G["403 Forbidden"]
    F -- Sim --> H{"GET (forceRegenerate=false) e<br/>GeneratedContent preenchido?"}
    H -- Sim --> I["Dispara Lookahead Prefetch<br/>200 OK (FromCache = true)"]
    H -- Não --> SF["LessonGenerationCoordinator<br/>(Single-Flight por lessonId em AsyncServiceScope)"]
    SF --> J["Revalida cache → Monta LessonContentPrompt<br/>e chama IAiRequestService (ResponseFormat=null, reasoning.effort=low)"]
    J --> K["AiRequestService.CleanMarkdownResponse<br/>(remove &lt;think&gt;...&lt;/think&gt; e cercas markdown externas)"]
    K --> L["Persiste Markdown puro em GeneratedContent via ExecuteUpdateAsync<br/>(UPDATE direcionado pela PK, sem tracking)"]
    L --> M["Dispara Lookahead Prefetch<br/>200 OK (FromCache = false)"]
```

#### Decisões Técnicas e Otimizações SQL / IA:
1. **Isolamento de Subdomínio:** O subdomínio de aulas é totalmente separado do módulo de roadmaps, composto por `LessonV1Controller` + `LessonContentService` + `LessonContentPrompt` + `LessonContentV1Dto`, separando leitura com cache (`GET .../content`) da ação explícita de regeneração (`POST .../content/regenerate`).
2. **Resposta Direta em Markdown Puro + Guardrails (`LessonContentPrompt` e `AiRequestService`):**
   - A geração de aulas envia `ResponseFormat: null` e `Reasoning: new AiReasoningV1Dto("low")` via `AiCompletionRequestV1Dto` (que omite campos `null` na serialização com `JsonIgnoreCondition.WhenWritingNull`).
   - O `LessonContentPrompt` solicita a resposta **diretamente em Markdown puro** (sem embrulhar em JSON), de forma objetiva e enxuta, evitando latência excessiva e falhas de escape de blocos de código em modelos de raciocínio.
   - O `AiRequestService` respeita o `ResponseFormat` informado pelo chamador: aplica `CleanJsonFences` apenas quando `ResponseFormat.Type == "json_object"` (como na criação de roadmaps) e `CleanMarkdownResponse` (removendo eventual `<think>...</think>` e cercas externas ```` ```markdown ````, preservando blocos de código internos) para respostas em texto/Markdown puro.
   - Sanitiza todos os campos de entrada removendo quebras de linha e limitando o comprimento a 500 caracteres (`MaxInputFieldLength = 500`), além de proibir HTML bruto executável (como `<script>`) no Markdown gerado.
3. **Prevenção de Over-Fetching nas Listagens de Roadmaps:** `RoadmapService.GetRoadmapByIdAsync` e `GetUserRoadmapsAsync` utilizam projeção explícita `AsNoTracking().Select(...)`, calculando apenas `HasGeneratedContent = !string.IsNullOrEmpty(l.GeneratedContent)` no banco e evitando trafegar grandes textos Markdown ao listar trilhas.
4. **Escrita Direcionada Sem Tracking:** Durante a chamada externa à IA não há entidade rastreada em memória (`AsNoTracking()`); após validar o retorno, apenas a coluna `GeneratedContent` é atualizada via `ExecuteUpdateAsync`.
5. **Calibração pelo Nível do Framework:** O nível de experiência passado ao `LessonContentPrompt` prioriza `TechProgress.LevelTitle` do framework/linguagem do roadmap (com fallback para `User.LevelTitle` e `"Não Informado"`), garantindo que um aluno Sênior em `.NET` receba aulas de nível Estagiário caso inicie uma nova trilha de `React`.

### 3.4. Pré-geração em Segundo Plano (*Sliding Window Prefetch* + *Single-Flight*)

Para eliminar o tempo de espera do aluno ao avançar entre aulas sem gerar o roadmap inteiro de uma só vez, a API implementa um pipeline assíncrono em segundo plano baseado em **Sliding Window Prefetch**, **Single-Flight** e `BackgroundService`:

```mermaid
flowchart LR
    T1["RoadmapService.CreateRoadmapAsync<br/>(enfileira InitialLessonsCount aulas)"] --> Q
    T2["LessonContentService (ao abrir aula)<br/>(enfileira LookaheadCount próximas aulas)"] --> Q
    T3["RoadmapService.CompleteTopicAsync<br/>(enfileira LookaheadCount do próximo tópico)"] --> Q

    Q["LessonPrefetchQueue (Singleton)<br/>Channel.CreateBounded + DropWrite<br/>Deduplicação por lessonId"] --> W["LessonPrefetchBackgroundService<br/>SemaphoreSlim(MaxConcurrentJobs) + Cooldown (60s)<br/>Escopo isolado + Retry transitório"]
    W -->|PrefetchLessonContentAsync<br/>sem cascata recursiva| C["LessonGenerationCoordinator (Singleton)<br/>Single-Flight por lessonId<br/>AsyncServiceScope isolado"]
    U["Requisição HTTP simultânea<br/>(LessonV1Controller)"] -->|GetOrGenerateLessonContentAsync| C
    C --> AI["IAiRequestService (OpenRouter)<br/>Máx. 1 chamada simultânea por lessonId"]
    AI --> DB[("PostgreSQL<br/>ExecuteUpdateAsync(GeneratedContent)")]
```

#### Componentes e Garantias de Concorrência:
1. **`LessonPrefetchQueue` (`ILessonPrefetchQueue`, Singleton):**
   - Usa `Channel.CreateBounded<LessonGenerationJob>` com `FullMode = BoundedChannelFullMode.DropWrite` (*backpressure* seguro: se a fila atingir `QueueCapacity`, novos jobs são descartados mantendo o fallback sob demanda via HTTP).
   - Mantém um `ConcurrentDictionary<int, byte>` para deduplicação de `lessonId` enquanto o job estiver pendente ou em processamento (`MarkCompleted` libera a chave ao final).
2. **`LessonGenerationCoordinator` (`ILessonGenerationCoordinator`, Singleton — Single-Flight):**
   - Mantém `ConcurrentDictionary<int, Lazy<Task<...>>>` por `lessonId` (`LazyThreadSafetyMode.ExecutionAndPublication`), garantindo **no máximo 1 chamada simultânea à IA por aula** mesmo quando o aluno abre uma aula que o worker já está gerando.
   - Executa a geração dentro de um `AsyncServiceScope` próprio (`IServiceScopeFactory.CreateAsyncScope`) vinculado ao `ApplicationStopping`, evitando `ObjectDisposedException` caso a requisição HTTP original seja cancelada enquanto outro consumidor aguarda o mesmo resultado.
   - A validação de propriedade BOLA/IDOR (`OwnerUserId == userId`) ocorre sempre **antes** de entrar no Single-Flight.
3. **`LessonPrefetchBackgroundService` (`BackgroundService`):**
   - Controla o paralelismo com `SemaphoreSlim(MaxConcurrentJobs)` e cria um `IServiceScope` isolado por job.
   - Aplica **cooldown entre chamadas reais à IA** (`_nextAllowedAiCallUtc` protegido por `_cooldownGate` via `WaitForCooldownAsync` / `ScheduleNextAiCallCooldown`): após cada chamada que efetivamente consulta a IA (`fromCache == false`) ou falha, agenda intervalo mínimo de `DelayBetweenJobsSeconds` (padrão `60s`). Jobs servidos do cache (`fromCache == true`) não consomem cooldown, e se o intervalo já tiver decorrido, o próximo job executa imediatamente.
   - Invoca `ILessonContentService.PrefetchLessonContentAsync` (`triggerLookaheadPrefetch: false`) para evitar efeito cascata recursivo.
   - Reexecuta até `MaxRetries` vezes com espera progressiva (`RetryDelaySeconds * tentativa`) **somente** para erros transitórios (limite de taxa 429, timeout ou erro de rede/conexão).
   - Suporta *graceful shutdown* aguardando as tarefas em andamento finalizarem ao encerrar a aplicação.

#### Configuração (`LessonPrefetchSettings` — seção `"LessonPrefetch"` em `appsettings.json`):

| Chave | Padrão | Descrição |
| :--- | :---: | :--- |
| `Enabled` | `true` | Liga ou desliga o enfileiramento e o worker em segundo plano. |
| `InitialLessonsCount` | `1` | Quantidade de aulas iniciais pré-geradas logo após criar um roadmap (padrão conservador para evitar disputa em modelos gratuitos/auto-hospedados). |
| `LookaheadCount` | `1` | Quantidade de próximas aulas sem conteúdo enfileiradas ao abrir uma aula ou concluir um tópico. |
| `MaxConcurrentJobs` | `1` | Número máximo de jobs de pré-geração executados em paralelo (`SemaphoreSlim`, padrão `1` para evitar contenção no provedor de IA). |
| `QueueCapacity` | `200` | Capacidade máxima da fila bounded em memória (descarta com `DropWrite` se cheia). |
| `MaxRetries` | `1` | Número máximo de retentativas em erros transitórios (429, timeout, rede). |
| `RetryDelaySeconds` | `5` | Intervalo base em segundos para backoff linear entre retentativas. |
| `DelayBetweenJobsSeconds` | `60` | Intervalo mínimo (cooldown) em segundos entre chamadas reais à IA no worker (mínimo `0`; não consumido quando `fromCache == true`). |

### 3.5. Sistema de Gamificação por Linguagem/Framework (`UserTechProgress` + `GamificationService`)

O motor de gamificação isola XP e rank por **linguagem/framework** (`UserTechProgress`), sem somar ou acumular XP global entre tecnologias distintas. Assim, um desenvolvedor pode ter rank `Pleno II` em `.NET` e `Estagiário III` em `React` de maneira totalmente independente:

1. **Normalização Canônica de Tecnologia (`GamificationService.NormalizeTechKey`):**
   - Usa `stack` como chave primária (com fallback para `language`), remove acentos (decomposição Unicode `FormD`), colapsa espaços, converte para minúsculas e aplica aliases canônicos (`react.js`/`reactjs` → `react`, `.net`/`asp.net core` → `dotnet`, `node.js` → `nodejs`, `next.js` → `nextjs`, `vue.js` → `vue`, `spring boot` → `spring-boot`, etc.).
   - O índice único `(UserId, TechKey)` em `UserTechProgresses` garante exatamente um registro de rank por tecnologia para cada usuário.
2. **Escala de 12 Tiers e Onboarding por Tecnologia:**
   - A progressão percorre 12 níveis (`Estagiário III..I`, `Júnior III..I`, `Pleno III..I`, `Sênior III..I`, de `0` a `17.000+ XP`), além do estado inicial `0 ("Não Informado")`.
   - Ao criar o **primeiro roadmap** de um framework/linguagem, o usuário escolhe um dos 4 níveis de entrada (*Tier III*), inicializando o `UserTechProgress` daquela tecnologia com o XP base do tier e `UpdatedAtUtc = DateTime.UtcNow`.
   - Em roadmaps subsequentes da mesma tecnologia, o nível e o orçamento de XP (`MinXpBudget`..`MaxXpBudget`) são calculados automaticamente pelo `TotalXp` daquela tecnologia, com trava matemática em `NormalizeTopicsXpToBudget`, atualizando `UpdatedAtUtc`.
3. **Crédito de XP Idempotente e Compatibilidade com Roadmaps Legados (`RoadmapService.CompleteTopicAsync`):**
   - Executa em transação atômica com validação BOLA/IDOR e verificação de idempotência garantida pelo índice único `(UserId, TopicId)` em `UserXpTransactions`.
   - Credita o XP, calcula `LeveledUp` e atualiza `UpdatedAtUtc = DateTime.UtcNow` exclusivamente no `UserTechProgress` correspondente (criando e vinculando o registro automaticamente em roadmaps legados sem `TechProgressId`), vinculando `UserXpTransaction.TechProgressId` e **sem acumular soma global em `Users`**.
4. **Perfil e Sessão por Atividade Recente (`GET /api/v1/auth/me`, `login` e `refresh`):**
   - `AuthService.GetMostRecentTechProgressAsync` consulta `UserTechProgresses` filtrando por `UserId` e ordenando por `UpdatedAtUtc DESC, Id DESC` (`FirstOrDefaultAsync`), apoiado pelo índice composto `(UserId, UpdatedAtUtc)`.
   - Retorna exclusivamente `ActiveStack`, `ActiveLanguage`, `TotalXp`, `LevelNumber`, `LevelTitle` (e `NextLevelMinXp` em `/me`) referentes ao framework criado ou com tópico concluído mais recentemente.

---

## 4. Resolução de Identidade do Usuário

A leitura padronizada das claims de autenticação JWT é centralizada no extension method `ClaimsPrincipalExtensions.TryGetAuthenticatedUserId` (`Extensions/ClaimsPrincipalExtensions.cs`), reutilizado por `AuthV1Controller`, `RoadmapV1Controller` e `LessonV1Controller`:

* **Rotas Protegidas (`[Authorize]` — `User.TryGetAuthenticatedUserId`):** Utilizado em todos os endpoints de `LessonV1Controller` (`GET /api/v1/lessons/{lessonId}/content` e `POST /api/v1/lessons/{lessonId}/content/regenerate`), em `POST /api/v1/roadmaps/topics/{id}/complete` e nas rotas autenticadas de `AuthV1Controller`. Exige autenticação Bearer e extrai o `userId` **exclusivamente** das claims `ClaimTypes.NameIdentifier` ou `sub` do JWT (retornando `401 Unauthorized` caso ausente).
* **Rotas de Criação/Consulta de Roadmaps (`RoadmapV1Controller.TryResolveUserId`):** Suporta múltiplos canais de identificação (incluindo `User.TryGetAuthenticatedUserId` como etapa intermediária) para flexibilidade entre ambientes de teste, desenvolvimento e produção:

```mermaid
graph TD
    A[Requisição Recebida] --> B{Possui Query ?userId > 0?}
    B -- Sim --> C[Resolve userId da Query]
    B -- Não --> D{Possui JWT Claim NameIdentifier ou sub?}
    D -- Sim --> E[Resolve userId das Claims JWT]
    D -- Não --> F{Possui Header X-User-Id válido?}
    F -- Sim --> G[Resolve userId do Header]
    F -- Não --> H[Falha: Retorna 400 Bad Request]
```
