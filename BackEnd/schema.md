# Arquitetura de Dados e Esquema Relacional — Dev-Quest

Este documento descreve a modelagem de dados relacional (PostgreSQL via Entity Framework Core 10), o Diagrama Entidade-Relacionamento (ERD), o detalhamento das tabelas e o fluxo de integridade do ecossistema **Dev-Quest BackEnd**.

---

## 1. Diagrama Entidade-Relacionamento (ERD)

```mermaid
erDiagram
    AppUsers ||--o{ RefreshTokens : "possui (1:N)"
    AppUsers ||--o{ UserTechProgresses : "possui (1:N)"
    AppUsers ||--o{ UserTechProfiles : "possui (1:N)"
    AppUsers ||--o{ UserXpTransactions : "registra (1:N)"
    UserTechProgresses |o--o{ UserTechProfiles : "agrupa (0..1:N)"
    UserTechProgresses |o--o{ UserXpTransactions : "vincula (0..1:N)"
    UserTechProfiles ||--o{ RoadmapTopics : "contém (1:N)"
    RoadmapTopics ||--o{ RoadmapLessons : "contém (1:N)"
    RoadmapTopics ||--o{ UserXpTransactions : "gera (1:N)"

    AppUsers {
        int Id PK "Identificador único do usuário"
        string UserName "Nome de usuário / apelido único"
        string Email "E-mail de autenticação"
        string Password "Hash de senha seguro gerado com BCrypt"
        int TotalXp "Campo mantido por compatibilidade (XP efetivo vive em UserTechProgresses)"
        int LevelNumber "Campo mantido por compatibilidade (nível efetivo vive em UserTechProgresses)"
        string LevelTitle "Campo mantido por compatibilidade (rank efetivo vive em UserTechProgresses)"
    }

    UserTechProgresses {
        int Id PK "Identificador único do progresso por linguagem/framework"
        int UserId FK "FK referenciando AppUsers(Id) (UK com TechKey; IX com UpdatedAtUtc)"
        string Stack "Framework ou stack (ex: .NET, React, Spring Boot)"
        string Language "Linguagem principal (ex: C#, TypeScript, Java)"
        string Specialty "Especialidade associada (ex: Backend, Frontend)"
        string TechKey "Chave canônica normalizada da tech (ex: dotnet, react — UK com UserId)"
        int TotalXp "XP acumulado exclusivamente neste framework/linguagem"
        int LevelNumber "Número do nível neste framework (0 = Não Informado, 1 a 12)"
        string LevelTitle "Título do rank neste framework (ex: Júnior III, Pleno I)"
        timestamp UpdatedAtUtc "Última criação de roadmap ou conclusão de tópico nesta tech (IX com UserId)"
    }

    RefreshTokens {
        int Id PK "Identificador único do registro de refresh token"
        int UserId FK "Chave estrangeira referenciando AppUsers(Id)"
        string TokenHash "Hash SHA-256 do token criptográfico em hexadecimal"
        string CreatedByIp "Endereço IP que solicitou a criação/emissão (auditoria)"
        string RevokedByIp "Endereço IP que efetuou a revogação (auditoria)"
        string ReplacedByTokenHash "Hash SHA-256 do token substituto (linhagem de renovação)"
        timestamp ExpiresAt "Data e hora de expiração da sessão"
        timestamp CreatedAt "Data e hora de emissão do token (UTC)"
        timestamp RevokedAt "Data e hora de revogação/rotação (nulo se ativo)"
    }

    UserTechProfiles {
        int RoadmapId PK "Identificador único da trilha / roadmap"
        int IdUser FK "Chave estrangeira referenciando AppUsers(Id)"
        int TechProgressId FK "FK opcional referenciando UserTechProgresses(Id) (SetNull)"
        string Specialty "Especialidade técnica (ex: Backend, Frontend, Mobile)"
        string Stack "Stack tecnológica (ex: .NET, React, Node.js)"
        string Language "Linguagem principal de programação (ex: C#, TypeScript)"
    }

    RoadmapTopics {
        int IdTopic PK "Identificador único do módulo / tópico de estudo"
        int RoadmapId FK "Chave estrangeira referenciando UserTechProfiles(RoadmapId)"
        string Title "Título descritivo do tópico"
        string Challenge "Desafio prático simulando cenário real de mercado"
        int PointsXpTotal "Pontuação de experiência (XP) atribuída ao módulo"
        int PercentProgress "Percentual de progresso concluído (0 a 100)"
        bool IsCompleted "Indicador booleano de conclusão do desafio"
    }

    RoadmapLessons {
        int IdLesson PK "Identificador único da lição / aula"
        int RoadmapTopicId FK "Chave estrangeira referenciando RoadmapTopics(IdTopic)"
        string Subject "Assunto e título pedagógico da lição"
        string ExplanationOfTheSubject "Explicação teórica e orientações didáticas da lição"
        string GeneratedContent "Conteúdo gerado persistido para a lição (text, nullable no banco, padrão vazio no modelo)"
    }

    UserXpTransactions {
        int Id PK "Identificador único da transação de XP"
        int UserId FK "FK referenciando AppUsers(Id) (UK com TopicId)"
        int TopicId FK "FK referenciando RoadmapTopics(IdTopic) (UK com UserId)"
        int TechProgressId FK "FK opcional referenciando UserTechProgresses(Id) (SetNull)"
        int XpAmount "Quantidade de XP creditada pela conclusão do tópico"
        timestamp CreatedAtUtc "Data/hora UTC do crédito de XP"
    }
```

---

## 2. Visão Geral das Entidades e Tabelas

As entidades C# estão localizadas na pasta `Models/` e são mapeadas para o banco PostgreSQL através de `AppDbContext.cs`:

| Entidade C# | Tabela Física | Finalidade e Descrição |
| :--- | :--- | :--- |
| `Users` | `AppUsers` | Armazena as contas dos desenvolvedores (credenciais e e-mail). Nó raiz de relacionamento (XP e ranks efetivos ficam isolados por tecnologia em `UserTechProgresses`). |
| `UserTechProgress` | `UserTechProgresses` | Mantém o XP, rank e `UpdatedAtUtc` independentes por linguagem/framework (`UserId` + `TechKey` único), sem acumulação global entre tecnologias. |
| `RefreshToken` | `RefreshTokens` | Persiste o estado das sessões ativas, auditoria de IPs (`CreatedByIp`, `RevokedByIp`) e **rastreabilidade de linhagem** (`ReplacedByTokenHash`). Armazena apenas o **hash SHA-256 (`TokenHash`)** do token emitido. |
| `UserTechProfile` | `UserTechProfiles` | Representa uma trilha de aprendizagem personalizada associada ao foco técnico do usuário e vinculada via `TechProgressId` ao progresso do respectivo framework/linguagem. |
| `RoadmapTopics` | `RoadmapTopics` | Representa os módulos progressivos gerados pela IA, contendo desafio prático, controle de progresso e gamificação com pontos de XP. |
| `RoadmapLessons` | `RoadmapLessons` | Contém as lições didáticas detalhadas subordinadas a cada tópico, incluindo explicação teórica (`ExplanationOfTheSubject`) e conteúdo gerado persistido (`GeneratedContent`). |
| `UserXpTransaction` | `UserXpTransactions` | Ledger de auditoria e idempotência de XP por tópico concluído (`UserId` + `TopicId` único), vinculado opcionalmente a `UserTechProgresses` (`TechProgressId`). |

---

## 3. Segurança e Ciclo de Vida do Refresh Token

A tabela `RefreshTokens` segue as diretrizes da **OWASP** e a **RFC 6819 (OAuth 2.0 Threat Model and Security Considerations)** para gerenciamento de sessões, auditoria defensiva e contenção de roubo de credenciais:

1. **Geração Segura:** A aplicação gera 64 bytes criptograficamente aleatórios via `RandomNumberGenerator` e codifica em Base64.
2. **Armazenamento com Hash (SHA-256):** O token em texto puro **nunca** é persistido no banco de dados. Apenas o hash hexadecimal SHA-256 é armazenado na coluna `TokenHash`.
3. **Tráfego Seguro via Cookie:** O token puro trafega exclusivamente via Cookie `HttpOnly; Secure; SameSite=Lax` com escopo restrito a `/api/v1/auth`.
4. **Rastreamento de IP e Linhagem (SCRUM-13):**
   - Ao emitir ou renovar um token, o IP de origem é extraído (`X-Forwarded-For` ou `RemoteIpAddress`) e persistido em `CreatedByIp`.
   - Ao ser revogado, o IP do agente requisitante é gravado em `RevokedByIp`.
   - Na rotação legítima, o token revogado recebe no campo `ReplacedByTokenHash` o hash SHA-256 do novo token emitido, mantendo a cadeia de linhagem contínua.
5. **Detecção de Ataque de Reuso (Replay Attack) e Revogação em Família (SCRUM-14 / RFC 6819):**
   - Se uma requisição de renovação (`POST /api/v1/auth/refresh`) apresentar um token que já está revogado (`IsRevoked == true`) E possui um substituto (`ReplacedByTokenHash` não nulo), o sistema detecta que um token antigo já rotacionado está sendo reutilizado (evidência de interceptação/roubo de credenciais).
   - **Medida de Contenção Imediata:** Todas as sessões ativas do usuário (`UserId`) são sumariamente revogadas no banco, recebendo a marcação `ReplacedByTokenHash = "REVOKED_FAMILY_REPLAY_ATTACK"` e o IP do invasor registrado em `RevokedByIp`.
   - A requisição é rejeitada com `401 Unauthorized`, um alerta de segurança é gerado nos logs e o cookie do cliente é deletado, forçando todos os clientes legítimos a realizarem login novamente.
6. **Diferenciação de Logout Voluntário:** Quando o usuário realiza logout voluntário (`POST /api/v1/auth/logout`), o token é revogado com `ReplacedByTokenHash = null`. Se alguém tentar usar esse token deslogado, a requisição é rejeitada normalmente sem disparar a revogação em família das outras sessões legítimas do usuário.

```mermaid
stateDiagram-v2
    [*] --> Ativo : Token emitido no Login / Register (CreatedByIp preenchido)
    Ativo --> Revogado : silent refresh executado (ReplacedByTokenHash aponta para o novo token)
    Ativo --> Expirado : DateTime.UtcNow >= ExpiresAt
    Ativo --> Revogado : Logout acionado pelo usuário (ReplacedByTokenHash = null)
    Revogado --> RevogacaoFamilia : Tentativa de reuso de token antigo detectada (Replay Attack)
    RevogacaoFamilia --> [*] : Todas as sessões ativas do usuário são revogadas
    Revogado --> [*]
    Expirado --> [*]
```

---

## 4. Ciclo de Vida e Fluxo de Dados do Roadmap

```
[ Usuário Autenticado ]
          │
          ▼
[ POST /api/v1/roadmaps ] ──► (Specialty, Stack, Language, Level)
          │
          ▼
[ Geração via IA (OpenRouter) ] ──► Prompt estrito retorna JSON pedagógico
          │
          ▼
[ Transação Atômica no Banco (EF Core) ]
   ├── 1. Insere UserTechProfiles (gera RoadmapId)
   ├── 2. Insere RoadmapTopics (gera IdTopic, vincula RoadmapId, XP inicial)
   └── 3. Insere RoadmapLessons (gera IdLesson, vincula RoadmapTopicId)
          │
          ▼
[ Estudo das Lições e Execução do Desafio ]
          │
          ▼
[ Atualização de Progresso ] ──► (PercentProgress: 0 a 100%, IsCompleted = true, XP atribuído)
```

---

## 5. Regras de Integridade Relacional, Índices Únicos e Exclusão em Cascata

Conforme configurado em `AppDbContext.cs`:

### Índices Únicos e Compostos
* **`UserTechProgresses (UserId, TechKey)` (Único):** Garante no banco no máximo um registro de progresso/rank por linguagem/framework normalizado (`TechKey`) para cada usuário.
* **`UserTechProgresses (UserId, UpdatedAtUtc)` (Composto):** Otimiza a consulta do framework ativo mais recente (`OrderByDescending(UpdatedAtUtc).ThenByDescending(Id)`) em `GET /api/v1/auth/me`, login e refresh.
* **`UserXpTransactions (UserId, TopicId)` (Único):** Garante idempotência estrita no banco para que um usuário nunca receba XP duplicado ao concluir o mesmo tópico.

### Comportamento de Exclusão (`DeleteBehavior`)
* **Ao excluir um Usuário (`AppUsers`) — `Cascade`:**
  * Todos os `RefreshTokens`, progressos por tecnologia (`UserTechProgresses`), transações de XP (`UserXpTransactions`), trilhas (`UserTechProfiles`), tópicos (`RoadmapTopics`) e lições (`RoadmapLessons`) vinculados são removidos automaticamente.
* **Ao excluir um Progresso de Tecnologia (`UserTechProgresses`) — `SetNull`:**
  * As FKs `TechProgressId` em `UserTechProfiles` e `UserXpTransactions` são definidas como `NULL`, preservando os roadmaps e o histórico de transações de XP.
* **Ao excluir um Perfil Técnico / Roadmap (`UserTechProfiles`) — `Cascade`:**
  * Todos os tópicos (`RoadmapTopics`), transações vinculadas ao tópico e lições (`RoadmapLessons`) filhas são excluídos.
* **Ao excluir um Tópico (`RoadmapTopics`) — `Cascade`:**
  * Todas as lições (`RoadmapLessons`) e transações de XP (`UserXpTransactions`) dependentes daquele tópico são excluídas.

---

## 6. Histórico de Migrações do Entity Framework Core

As modificações de estrutura do banco de dados são versionadas na pasta `Migrations/`:

| Data / Identificador | Migração | Descrição |
| :--- | :--- | :--- |
| `20261023125354` | `AddRefreshTokenTable` | Criação inicial da tabela `RefreshTokens` vinculada a `AppUsers`. |
| `20261120182825` | `RenameTokenToTokenHashInRefreshToken` | Renomeação da coluna `Token` para `TokenHash` para armazenar hash SHA-256. |
| `20261124194738` | `AddReplacementHistoryAndIpToRefreshToken` | Adição das colunas `CreatedByIp`, `RevokedByIp` e `ReplacedByTokenHash` para linhagem e auditoria de IPs (SCRUM-13 e SCRUM-14). |
| `20261202135216` | `AddUserXpAndTransactions` | Adição dos campos de gamificação (`TotalXp`, `LevelNumber`, `LevelTitle`) em `AppUsers` e criação da tabela `UserXpTransactions` com índice único `(UserId, TopicId)`. |
| `20261202173936` | `RemoveLegacyLevelFromUsers` | Remoção da coluna legada `Level` da tabela `AppUsers`. |
| `20261222201427` | `AddGeneratedContentToRoadmapLessons` | Adição da coluna `GeneratedContent` (`text`, `nullable: true`) à tabela `RoadmapLessons`. |
| `20261230223243` | `AddUserSpecialtyProgress` | Criação inicial do progresso por especialidade (`UserSpecialtyProgresses`) e FK `SpecialtyProgressId` (posteriormente refatorado em `20261231132000`). |
| `20261231132000` | `RefactorSpecialtyProgressToTechProgress` | Remoção de `UserSpecialtyProgresses`, renomeação de `SpecialtyProgressId` → `TechProgressId` em `UserTechProfiles` e `UserXpTransactions`, e criação de `UserTechProgresses` com índice único `(UserId, TechKey)` e índice composto `(UserId, UpdatedAtUtc)`. |
