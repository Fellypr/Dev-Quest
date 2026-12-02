# Arquitetura e Engenharia de Software — Dev-Quest BackEnd

Este documento aprofunda as decisões arquiteturais, padrões de design, fluxo de segurança e estratégias pedagógicas implementadas no **Dev-Quest BackEnd**.

---

## 1. Visão Arquitetural em Camadas

O sistema adota uma separação rigorosa de responsabilidades baseada nos princípios de **Separation of Concerns (SoC)** e **Dependency Inversion (DIP)**:

```mermaid
graph TD
    Client["Front-End / Mobile / Swagger"] -->|HTTP / JSON| Controller["Controllers (v1)<br/>• AuthV1Controller<br/>• AiV1Controller<br/>• RoadmapV1Controller"]
    Controller -->|DTOs Tipados| Services["Camada de Serviços (Services)<br/>• AuthService<br/>• JwtService<br/>• AiRequestService<br/>• RoadmapService"]
    Services -->|Contratos de Interfaces| Interfaces["Interfaces Abstratas<br/>• IAuthService, IJwtService<br/>• IAiRequestService, IRoadmapService"]
    Services -->|Entity Framework Core| Data["Acesso a Dados (Data)<br/>• AppDbContext"]
    Services -->|Prompts com Guardrails| Prompts["Prompts Pedagógicos<br/>• RoadmapPrompt"]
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
* **Schema JSON Estrito:** O system prompt instrui a IA a responder **estritamente em formato JSON puro**, sem markdown ou texto conversacional.
* **Fallback e Tratamento de Exceções:** Caso a IA responda fora do schema esperado, o `RoadmapService` captura a falha de desserialização com `JsonException`, registra logs de erro e devolve resposta amigável ao cliente sem quebrar a aplicação.

---

## 4. Resolução Híbrida de Identidade do Usuário

O método privado `TryResolveUserId` em `RoadmapV1Controller` suporta múltiplos canais de identificação para flexibilidade entre ambientes de teste, desenvolvimento e produção:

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
