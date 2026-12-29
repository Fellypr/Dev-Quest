# Arquitetura de Dados e Esquema Relacional — Dev-Quest

Este documento descreve a modelagem de dados relacional (PostgreSQL via Entity Framework Core 10), o Diagrama Entidade-Relacionamento (ERD), o detalhamento das tabelas e o fluxo de integridade do ecossistema **Dev-Quest BackEnd**.

---

## 1. Diagrama Entidade-Relacionamento (ERD)

```mermaid
erDiagram
    AppUsers ||--o{ RefreshTokens : "possui (1:N)"
    AppUsers ||--o{ UserTechProfiles : "possui (1:N)"
    UserTechProfiles ||--o{ RoadmapTopics : "contém (1:N)"
    RoadmapTopics ||--o{ RoadmapLessons : "contém (1:N)"

    AppUsers {
        int Id PK "Identificador único do usuário"
        string UserName "Nome de usuário / apelido único"
        string Email "E-mail de autenticação"
        string Password "Hash de senha seguro gerado com BCrypt"
        string Level "Senioridade geral do desenvolvedor"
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
```

---

## 2. Visão Geral das Entidades e Tabelas

As entidades C# estão localizadas na pasta `Models/` e são mapeadas para o banco PostgreSQL através de `AppDbContext.cs`:

| Entidade C# | Tabela Física | Finalidade e Descrição |
| :--- | :--- | :--- |
| `Users` | `AppUsers` | Armazena as contas dos desenvolvedores (credenciais, e-mail e senioridade). Nó raiz de relacionamento. |
| `RefreshToken` | `RefreshTokens` | Persiste o estado das sessões ativas, auditoria de IPs (`CreatedByIp`, `RevokedByIp`) e **rastreabilidade de linhagem** (`ReplacedByTokenHash`). Armazena apenas o **hash SHA-256 (`TokenHash`)** do token emitido. |
| `UserTechProfile` | `UserTechProfiles` | Representa uma trilha de aprendizagem personalizada associada ao foco técnico (especialidade, stack, linguagem) do usuário. |
| `RoadmapTopics` | `RoadmapTopics` | Representa os módulos progressivos gerados pela IA, contendo desafio prático, controle de progresso e gamificação com pontos de XP. |
| `RoadmapLessons` | `RoadmapLessons` | Contém as lições didáticas detalhadas subordinadas a cada tópico, incluindo explicação teórica (`ExplanationOfTheSubject`) e conteúdo gerado persistido (`GeneratedContent`). |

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

## 5. Regras de Integridade Relacional e Exclusão em Cascata (Cascade Delete)

Conforme configurado em `AppDbContext.cs`, todas as relações possuem exclusão em cascata (`DeleteBehavior.Cascade`):

* **Ao excluir um Usuário (`AppUsers`):**
  * Todos os `RefreshTokens` daquele usuário são removidos imediatamente.
  * Todas as trilhas (`UserTechProfiles`), tópicos (`RoadmapTopics`) e lições (`RoadmapLessons`) associadas são excluídas em cascata, eliminando registros órfãos.
* **Ao excluir um Perfil Técnico / Roadmap (`UserTechProfiles`):**
  * Todos os tópicos (`RoadmapTopics`) e lições (`RoadmapLessons`) filhas são excluídos.
* **Ao excluir um Tópico (`RoadmapTopics`):**
  * Todas as lições (`RoadmapLessons`) dependentes daquele tópico são excluídas.

---

## 6. Histórico de Migrações do Entity Framework Core

As modificações de estrutura do banco de dados são versionadas na pasta `Migrations/`:

| Data / Identificador | Migração | Descrição |
| :--- | :--- | :--- |
| `20261023125354` | `AddRefreshTokenTable` | Criação inicial da tabela `RefreshTokens` vinculada a `AppUsers`. |
| `20261120182825` | `RenameTokenToTokenHashInRefreshToken` | Renomeação da coluna `Token` para `TokenHash` para armazenar hash SHA-256. |
| `20261124194738` | `AddReplacementHistoryAndIpToRefreshToken` | Adição das colunas `CreatedByIp`, `RevokedByIp` e `ReplacedByTokenHash` para linhagem e auditoria de IPs (SCRUM-13 e SCRUM-14). |
| `20261222201427` | `AddGeneratedContentToRoadmapLessons` | Adição da coluna `GeneratedContent` (`text`, `nullable: true`) à tabela `RoadmapLessons`. |
