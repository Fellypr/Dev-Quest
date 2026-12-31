# Especificação da API REST (v1.0) — Dev-Quest BackEnd

Documentação completa dos endpoints, contratos de requisição e resposta, cabeçalhos, parâmetros e regras de autenticação da API **Dev-Quest** (versão 1.0).

---

## 1. Padrões Globais da API

### 1.1. URL Base e Versionamento
* **Desenvolvimento Local:** `http://localhost:5263` ou `https://localhost:7196`
* **Docker:** `http://localhost:8080`
* **Padrão de Rota:** `/api/v1/{recurso}`

### 1.2. Envelope Padrão de Resposta (`ApiResponse<T>`)
Todas as rotas da API retornam respostas encapsuladas no padrão unificado:

```json
{
  "sucesso": true,
  "mensagem": "Descrição textual do resultado",
  "dados": { ... }
}
```

* Em caso de **sucesso**: `"sucesso": true`, `"dados"` contém o payload e `"mensagem"` confirma a operação.
* Em caso de **erro de negócio ou validação**: `"sucesso": false`, `"dados": null` e `"mensagem"` descreve a razão da falha.

### 1.3. Cabeçalhos Comuns
| Cabeçalho | Obrigatório? | Descrição |
| :--- | :--- | :--- |
| `Content-Type` | Sim (em POST/PUT) | `application/json` |
| `Accept` | Recomendado | `application/json` |
| `Authorization` | Em rotas protegidas | `Bearer <access_token>` |
| `X-User-Id` | Opcional | Identificador do usuário para testes ou clientes sem JWT |

---

## 2. Autenticação e Gestão de Sessão (`/api/v1/auth`)

O sistema adota uma estratégia híbrida: o **Access Token** (JWT de 15 minutos) é devolvido no corpo da resposta para manutenção no estado volátil da memória RAM, enquanto o **Refresh Token** (criptográfico de 7 dias) é enviado em um Cookie `HttpOnly` com rotação automática OWASP.

---

### 2.1. Cadastro de Usuário
Cria uma nova conta de usuário, criptografa a senha com BCrypt, gera o par de tokens e cria a sessão inicial.

* **Método / Rota:** `POST /api/v1/auth/register`
* **Autenticação:** Pública (não requer token)
* **Corpo da Requisição (`UserV1Dto`):**
  ```json
  {
    "userName": "joaosilva",
    "email": "joao@exemplo.com",
    "password": "SenhaSegura123!"
  }
  ```
* **Cabeçalhos de Resposta:**
  ```http
  Set-Cookie: refreshToken=dGhpcy1pcy1hLXNlY3VyZS1yZWZyZXNoLXRva2Vu...; Path=/api/v1/auth; HttpOnly; SameSite=Lax
  ```
* **Respostas:**
  * `201 Created` — Cadastro realizado com sucesso:
    ```json
    {
      "sucesso": true,
      "mensagem": "Usuário cadastrado com sucesso",
      "dados": {
        "userName": "joaosilva",
        "email": "joao@exemplo.com",
        "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "activeStack": null,
        "activeLanguage": null,
        "totalXp": 0,
        "levelNumber": 0,
        "levelTitle": "Não Informado"
      }
    }
    ```
  * `401 Unauthorized` — Conta já cadastrada:
    ```json
    {
      "sucesso": false,
      "mensagem": "Essa conta já existe.",
      "dados": null
    }
    ```

---

### 2.2. Login de Usuário
Autentica o desenvolvedor via e-mail ou username junto com a senha cadastrada.

* **Método / Rota:** `POST /api/v1/auth/login`
* **Autenticação:** Pública
* **Corpo da Requisição (`UserV1Dto`):**
  ```json
  {
    "email": "joao@exemplo.com",
    "password": "SenhaSegura123!"
  }
  ```
  *(Também é permitido enviar `"userName"` no lugar de `"email"`)*
* **Cabeçalhos de Resposta:**
  ```http
  Set-Cookie: refreshToken=dGhpcy1pcy1hLXNlY3VyZS1yZWZyZXNoLXRva2Vu...; Path=/api/v1/auth; HttpOnly; SameSite=Lax
  ```
* **Respostas:**
  * `200 OK` — Autenticação bem-sucedida (`activeStack`, `activeLanguage`, `totalXp`, `levelNumber` e `levelTitle` refletem exclusivamente o framework/linguagem criado ou com atividade concluída mais recentemente, sem acumulação global):
    ```json
    {
      "sucesso": true,
      "mensagem": "Bem vindo de volta joaosilva",
      "dados": {
        "userName": "joaosilva",
        "email": "joao@exemplo.com",
        "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "activeStack": ".NET",
        "activeLanguage": "C#",
        "totalXp": 2150,
        "levelNumber": 4,
        "levelTitle": "Júnior III"
      }
    }
    ```
  * `400 Bad Request` — Credenciais inválidas ou usuário inexistente:
    ```json
    {
      "sucesso": false,
      "mensagem": "Usuário ou senha incorretos",
      "dados": null
    }
    ```

---

### 2.3. Renovação Silenciosa de Sessão (Silent Refresh)
Renova o Access Token sem intervenção do usuário. Aplica **Rotação de Refresh Token (OWASP)** com **auditoria de IP e histórico de linhagem (SCRUM-13)** e **defesa ativa contra Ataques de Reuso / Replay Attack com revogação em família (SCRUM-14 / RFC 6819)**.

* **Método / Rota:** `POST /api/v1/auth/refresh`
* **Autenticação:** Requer o Cookie `refreshToken` enviado automaticamente pelo navegador (`withCredentials = true` / `credentials: 'include'`).
* **Auditoria de IP:** O endpoint extrai automaticamente o IP do cliente (priorizando o cabeçalho `X-Forwarded-For` e recorrendo a `RemoteIpAddress`) para registrar quem solicitou a renovação e quem revogou o token anterior.
* **Corpo da Requisição:** Vazio (`{}` ou sem corpo).
* **Respostas:**
  * `200 OK` — Sessão renovada com sucesso (retorna também o progresso do framework ativo mais recente):
    ```json
    {
      "sucesso": true,
      "mensagem": "Token renovado com sucesso",
      "dados": {
        "userName": "joaosilva",
        "email": "joao@exemplo.com",
        "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
        "activeStack": ".NET",
        "activeLanguage": "C#",
        "totalXp": 2150,
        "levelNumber": 4,
        "levelTitle": "Júnior III"
      }
    }
    ```
  * `401 Unauthorized` — Sessão expirada ou token não localizado:
    ```json
    {
      "sucesso": false,
      "mensagem": "Token de renovação inválido ou expirado.",
      "dados": null
    }
    ```
  * `401 Unauthorized` — Violação de Segurança por Ataque de Reuso (Replay Attack - SCRUM-14):
    > Disparado quando um invasor ou script tenta reutilizar um token que já foi rotacionado no passado. Todas as sessões ativas do usuário são canceladas imediatamente por segurança e o cookie é removido.
    ```json
    {
      "sucesso": false,
      "mensagem": "Violação de segurança detectada: tentativa de reuso de token. Todas as sessões foram encerradas por segurança. Faça login novamente.",
      "dados": null
    }
    ```

---

### 2.4. Logout e Encerramento de Sessão
Revoga o Refresh Token ativo no banco de dados e instrui o navegador a remover o cookie.

* **Método / Rota:** `POST /api/v1/auth/logout`
* **Autenticação:** Requer o Cookie `refreshToken`.
* **Corpo da Requisição:** Vazio.
* **Respostas:**
  * `200 OK` — Sessão encerrada:
    ```json
    {
      "sucesso": true,
      "mensagem": "Sessão encerrada com sucesso.",
      "dados": true
    }
    ```

---

### 2.5. Perfil e Progresso Ativo do Usuário Autenticado
Retorna os dados do desenvolvedor autenticado junto com o XP e o rank **exclusivos do framework/linguagem criado ou com atividade concluída mais recentemente** (`UserTechProgresses` ordenado por `UpdatedAtUtc DESC, Id DESC`), sem somar ou acumular XP global entre tecnologias distintas.

* **Método / Rota:** `GET /api/v1/auth/me`
* **Autenticação:** **Obrigatória** (`[Authorize]` — cabeçalho `Authorization: Bearer <access_token>`). O `userId` é extraído exclusivamente das claims JWT via `User.TryGetAuthenticatedUserId(...)`.
* **Respostas (`UserProfileV1Dto`):**
  * `200 OK` — Perfil carregado com sucesso:
    ```json
    {
      "sucesso": true,
      "mensagem": "Perfil carregado com sucesso.",
      "dados": {
        "userName": "joaosilva",
        "email": "joao@exemplo.com",
        "activeStack": ".NET",
        "activeLanguage": "C#",
        "totalXp": 2150,
        "levelNumber": 4,
        "levelTitle": "Júnior III",
        "nextLevelMinXp": 3000
      }
    }
    ```
    *(Nota: quando o usuário ainda não criou nenhum roadmap ou não possui framework inicializado, `activeStack` e `activeLanguage` são `null`, `totalXp` é `0`, `levelNumber` é `0`, `levelTitle` é `"Não Informado"` e `nextLevelMinXp` é `null`.)*
  * `401 Unauthorized` — Token JWT ausente/inválido ou claim de usuário ausente.
  * `404 Not Found` — Usuário não encontrado no banco.

---

## 3. Inteligência Artificial (`/api/v1/ai`)

---

### 3.1. Solicitação de Conclusão / Chat Completion
Envia mensagens estruturadas ao modelo de IA configurado (OpenRouter) com timeout resiliente e telemetria de execução.

* **Método / Rota:** `POST /api/v1/ai/completion`
* **Autenticação:** Aberta para clientes autorizados.
* **Corpo da Requisição (`AiCompletionRequestV1Dto`):**
  ```json
  {
    "model": "devQuest",
    "messages": [
      {
        "role": "user",
        "content": "Olá! Responda apenas: Conexão bem-sucedida!"
      }
    ],
    "temperature": 0.7,
    "stream": false
  }
  ```
* **Respostas:**
  * `200 OK` — Conclusão gerada com sucesso:
    ```json
    {
      "sucesso": true,
      "mensagem": "Resposta gerada com sucesso",
      "dados": "Conexão bem-sucedida!"
    }
    ```
  * `400 Bad Request` — Falha de comunicação, limite de taxa (429) ou erro no provedor:
    ```json
    {
      "sucesso": false,
      "mensagem": "Limite de requisições à IA temporariamente excedido. Tente novamente em instantes.",
      "dados": null
    }
    ```

---

## 4. Roadmaps e Trilhas de Aprendizado (`/api/v1/roadmaps`)

O módulo de roadmaps orquestra a geração de trilhas didáticas via IA e as persiste atomicamente no banco PostgreSQL (`UserTechProfiles`, `RoadmapTopics` e `RoadmapLessons`).

### 4.1. Resolução da Identidade do Usuário
Os endpoints de criação, busca e listagem de roadmaps identificam o usuário através da resolução hierárquica (`TryResolveUserId`):
1. Parâmetro de Query: `?userId=123` (caso informado explicitamente).
2. Claims do JWT: `ClaimTypes.NameIdentifier` ou `sub` no cabeçalho `Authorization: Bearer <token>`.
3. Cabeçalho Customizado: `X-User-Id: 123`.

> **Atenção (Endpoints Protegidos com `[Authorize]`):** Rotas autenticadas como `POST /api/v1/roadmaps/topics/{id}/complete` e os endpoints de aulas (`/api/v1/lessons/...`) exigem token Bearer válido e extraem o `userId` **exclusivamente** das claims do JWT via `User.TryGetAuthenticatedUserId(...)` (`Extensions/ClaimsPrincipalExtensions.cs`), ignorando query params ou headers customizados.

---

### 4.2. Criar Novo Roadmap Personalizado
Invoca o mentor de IA com base nas escolhas técnicas do desenvolvedor, valida a árvore pedagógica, normaliza o orçamento de XP por nível e persiste o roadmap completo em transação atômica, vinculando-o ao progresso exclusivo daquele framework/linguagem (`UserTechProgress`) e atualizando seu `UpdatedAtUtc`.

> **Regra de Onboarding de Nível Inicial por Linguagem/Framework (`(userId, techKey)`):**
> * **Primeiro roadmap do framework/linguagem** (ou tecnologia ainda não inicializada): `experienceLevel` é obrigatório e deve ser um dos **4 níveis de entrada (Tier III)**: `"Estagiário III"`, `"Júnior III"`, `"Pleno III"` ou `"Sênior III"` (também são aceitos aliases sem acento/número como `Estagiario`, `Junior`, `Pleno`, `Senior`). Um registro em `UserTechProgresses` é criado com o XP inicial daquele tier.
> * **Roadmaps subsequentes no mesmo framework/linguagem:** o nível efetivo (`experienceLevel`) e o orçamento de XP são calculados automaticamente a partir do `TotalXp` acumulado em `UserTechProgress`, ignorando o campo `experienceLevel` informado no payload, e o campo `UpdatedAtUtc` é atualizado (tornando esta tecnologia o framework ativo em `GET /api/v1/auth/me`).

* **Método / Rota:** `POST /api/v1/roadmaps`
* **Query Params Opcionais:** `?userId={id}`
* **Corpo da Requisição (`CreateRoadmapRequestV1Dto`):**
  ```json
  {
    "specialty": "Backend",
    "stack": ".NET 10 / ASP.NET Core",
    "language": "C#",
    "experienceLevel": "Júnior III"
  }
  ```
* **Respostas:**
  * `201 Created` — Roadmap gerado e gravado com sucesso:
    ```json
    {
      "sucesso": true,
      "mensagem": "Roadmap gerado e salvo com sucesso.",
      "dados": {
        "roadmapId": 1,
        "idUser": 10,
        "specialty": "Backend",
        "stack": ".NET 10 / ASP.NET Core",
        "language": "C#",
        "experienceLevel": "Júnior III",
        "totalXp": 625,
        "percentProgress": 0,
        "topics": [
          {
            "idTopic": 1,
            "roadmapId": 1,
            "title": "Fundamentos de Web APIs em .NET",
            "challenge": "Construir uma API REST com injeção de dependência e persistência EF Core.",
            "pointsXpTotal": 100,
            "percentProgress": 0,
            "isCompleted": false,
            "lessons": [
              {
                "idLesson": 1,
                "roadmapTopicId": 1,
                "subject": "Controllers e Roteamento",
                "explanationOfTheSubject": "Entenda como configurar rotas com atributos e receber DTOs tipados.",
                "hasGeneratedContent": false
              },
              {
                "idLesson": 2,
                "roadmapTopicId": 1,
                "subject": "Injeção de Dependência",
                "explanationOfTheSubject": "Aprenda as diferenças entre AddTransient, AddScoped e AddSingleton.",
                "hasGeneratedContent": false
              }
            ]
          }
        ]
      }
    }
    ```
  * `400 Bad Request` — Usuário não informado, campos obrigatórios ausentes, nível inicial inválido para a especialidade ou resposta da IA inválida:
    ```json
    {
      "sucesso": false,
      "mensagem": "Especialidade, stack e linguagem são campos obrigatórios.",
      "dados": null
    }
    ```

---

### 4.3. Buscar Roadmap por ID
Retorna a árvore completa de tópicos e lições de um roadmap específico pertencente ao usuário. O campo `experienceLevel` prioriza o `LevelTitle` atual do framework (`UserTechProgress`), com fallback para o nível do usuário.

> **Otimização SQL:** A consulta utiliza projeção explícita (`AsNoTracking().Select(...)`) para retornar apenas o indicador booleano `hasGeneratedContent` em cada lição, evitando trafegar o texto Markdown completo (`GeneratedContent`) na listagem da trilha.

* **Método / Rota:** `GET /api/v1/roadmaps/{id}`
* **Parâmetros de Rota:** `id` (inteiro) — ID do Roadmap (`RoadmapId`).
* **Query Params Opcionais:** `?userId={id}`
* **Respostas:**
  * `200 OK` — Roadmap encontrado:
    ```json
    {
      "sucesso": true,
      "mensagem": "Roadmap carregado com sucesso.",
      "dados": {
        "roadmapId": 1,
        "specialty": "Backend",
        "stack": ".NET 10 / ASP.NET Core",
        "language": "C#",
        "topics": [ ... ]
      }
    }
    ```
  * `404 Not Found` — Roadmap não encontrado ou não pertencente ao usuário:
    ```json
    {
      "sucesso": false,
      "mensagem": "Roadmap não encontrado ou não pertence ao usuário informado.",
      "dados": null
    }
    ```

---

### 4.4. Listar Todos os Roadmaps do Usuário Atual
Retorna todas as trilhas cadastradas para o usuário autenticado. Assim como na consulta por ID, utiliza projeção explícita `AsNoTracking().Select(...)` para expor apenas `hasGeneratedContent` sem carregar o conteúdo Markdown integral das lições.

* **Método / Rota:** `GET /api/v1/roadmaps`
* **Query Params Opcionais:** `?userId={id}`
* **Respostas:**
  * `200 OK` — Lista de roadmaps do usuário:
    ```json
    {
      "sucesso": true,
      "mensagem": "Roadmaps carregados com sucesso.",
      "dados": [
        {
          "roadmapId": 1,
          "specialty": "Backend",
          "stack": ".NET 10 / ASP.NET Core",
          "language": "C#",
          "topics": [ ... ]
        }
      ]
    }
    ```

---

### 4.5. Listar Roadmaps por ID de Usuário na Rota
Endpoint alternativo para recuperação de trilhas via rota explícita.

* **Método / Rota:** `GET /api/v1/roadmaps/user/{userId}`
* **Parâmetros de Rota:** `userId` (inteiro) — Identificador do usuário.
* **Respostas:**
  * `200 OK` — Lista de roadmaps do usuário especificado:
    ```json
    {
      "sucesso": true,
      "mensagem": "Roadmaps carregados com sucesso.",
      "dados": [ ... ]
    }
    ```
  * `400 Bad Request` — Identificador de usuário menor ou igual a zero.

---

### 4.6. Concluir Tópico e Creditar XP no Framework/Linguagem
Marca o tópico como concluído (`IsCompleted = true`, `PercentProgress = 100`), credita o XP exclusivamente no progresso do framework/linguagem do roadmap (`UserTechProgress`) atualizando `UpdatedAtUtc`, grava a transação idempotente em `UserXpTransactions` e enfileira em background as próximas aulas do próximo tópico (*Sliding Window Prefetch*). Não acumula XP global entre tecnologias distintas.

* **Método / Rota:** `POST /api/v1/roadmaps/topics/{id}/complete`
* **Autenticação:** **Obrigatória** (`[Authorize]` — cabeçalho `Authorization: Bearer <access_token>`). O `userId` é extraído exclusivamente das claims JWT (`User.TryGetAuthenticatedUserId(...)`) com validação de propriedade BOLA/IDOR.
* **Parâmetros de Rota:**
  * `id` (inteiro > 0) — Identificador do tópico (`IdTopic`).
* **Corpo da Requisição:** Vazio.
* **Idempotência:** Se o tópico já tiver sido concluído ou já existir transação `(UserId, TopicId)` em `UserXpTransactions`, retorna `200 OK` com `xpEarned: 0`, `leveledUp: false` e mensagem `"Tópico já concluído anteriormente."`.
* **Respostas (`CompleteTopicResponseV1Dto`):**
  * `200 OK` — Tópico concluído e XP creditado exclusivamente no framework/linguagem (`totalXp`, `levelNumber`, `levelTitle` e `leveledUp` refletem apenas a tecnologia `stack` / `language`):
    ```json
    {
      "sucesso": true,
      "mensagem": "Tópico concluído com sucesso.",
      "dados": {
        "topicId": 1,
        "stack": ".NET",
        "language": "C#",
        "specialty": "Backend",
        "xpEarned": 150,
        "totalXp": 2150,
        "levelNumber": 4,
        "levelTitle": "Júnior III",
        "leveledUp": false,
        "isCompleted": true
      }
    }
    ```
  * `400 Bad Request` — Identificador do tópico menor ou igual a zero (`"Identificador do tópico inválido."`).
  * `401 Unauthorized` — Token JWT ausente ou inválido (`"Usuário não autenticado."`).
  * `403 Forbidden` — Proteção BOLA/IDOR quando o tópico pertence a outro usuário (`"Acesso negado: o tópico não pertence ao usuário autenticado."`).
  * `404 Not Found` — Tópico não localizado (`"Tópico não encontrado."`).

---

## 5. Aulas e Conteúdo Didático (`/api/v1/lessons`)

O controlador dedicado `LessonV1Controller` possui `[Authorize]` no nível da classe — **todos os endpoints exigem token Bearer JWT válido** (`Authorization: Bearer <access_token>`). A identidade do usuário é extraída exclusivamente das claims JWT (`User.TryGetAuthenticatedUserId(...)`) e validada contra o proprietário da trilha (proteção contra BOLA/IDOR).

---

### 5.1. Obter ou Gerar Conteúdo Detalhado da Aula (Cache-Aside)
Retorna o conteúdo didático aprofundado de uma aula em **Markdown puro** (pt-BR) utilizando a estratégia **Cache-Aside**: se a aula já possuir `GeneratedContent` salvo no PostgreSQL, devolve imediatamente do cache (`fromCache: true`); caso contrário, gera sob demanda via IA (`LessonContentPrompt` + `IAiRequestService`), persiste a coluna `GeneratedContent` via `ExecuteUpdateAsync` e retorna com `fromCache: false`.

* **Método / Rota:** `GET /api/v1/lessons/{lessonId}/content`
* **Autenticação:** **Obrigatória** (`[Authorize]` — Bearer JWT).
* **Parâmetros de Rota:**
  * `lessonId` (inteiro > 0) — Identificador único da lição (`IdLesson`).
* **Respostas (`LessonContentResponseV1Dto`):**
  * `200 OK` — Conteúdo retornado do cache (`fromCache: true`) ou recém-gerado (`fromCache: false`):
    ```json
    {
      "sucesso": true,
      "mensagem": "Conteúdo da aula carregado com sucesso.",
      "dados": {
        "idLesson": 1,
        "roadmapTopicId": 1,
        "subject": "Controllers e Roteamento",
        "explanationOfTheSubject": "Entenda como configurar rotas com atributos e receber DTOs tipados.",
        "generatedContent": "# Controllers e Roteamento\n\n## Visão Geral\n...",
        "fromCache": true
      }
    }
    ```
    *(Quando gerado sob demanda pela primeira vez, `mensagem` é `"Conteúdo da aula gerado e salvo com sucesso."` e `fromCache` é `false`.)*

---

### 5.2. Regenerar Conteúdo da Aula via IA
Força uma nova geração do conteúdo didático em **Markdown puro** (pt-BR) junto ao provedor de IA (`forceRegenerate = true`), ignorando o cache existente e sobrescrevendo a coluna `GeneratedContent` no PostgreSQL.

* **Método / Rota:** `POST /api/v1/lessons/{lessonId}/content/regenerate`
* **Autenticação:** **Obrigatória** (`[Authorize]` — Bearer JWT).
* **Parâmetros de Rota:**
  * `lessonId` (inteiro > 0) — Identificador único da lição (`IdLesson`).
* **Corpo da Requisição:** Vazio.
* **Respostas (`LessonContentResponseV1Dto`):**
  * `200 OK` — Novo conteúdo gerado e salvo com sucesso:
    ```json
    {
      "sucesso": true,
      "mensagem": "Conteúdo da aula gerado e salvo com sucesso.",
      "dados": {
        "idLesson": 1,
        "roadmapTopicId": 1,
        "subject": "Controllers e Roteamento",
        "explanationOfTheSubject": "Entenda como configurar rotas com atributos e receber DTOs tipados.",
        "generatedContent": "# Controllers e Roteamento\n\n## Visão Geral\n...",
        "fromCache": false
      }
    }
    ```

---

### 5.3. Códigos de Erro Comuns (`/api/v1/lessons`)
Ambos os endpoints de `LessonV1Controller` aplicam o mesmo mapeamento de erros:

* `400 Bad Request` — `lessonId <= 0` (`"Identificador da aula inválido."`), conteúdo Markdown vazio retornado pela IA ou erro não transitório na geração/persistência.
* `401 Unauthorized` — Token JWT ausente/inválido ou sem claim de identificação:
  ```json
  {
    "sucesso": false,
    "mensagem": "Usuário não autenticado.",
    "dados": null
  }
  ```
* `403 Forbidden` — Proteção BOLA/IDOR quando a aula pertence a outro usuário:
  ```json
  {
    "sucesso": false,
    "mensagem": "Acesso negado: a aula não pertence ao usuário autenticado.",
    "dados": null
  }
  ```
* `404 Not Found` — Aula não localizada no banco:
  ```json
  {
    "sucesso": false,
    "mensagem": "Aula não encontrada.",
    "dados": null
  }
  ```
* `503 Service Unavailable` — Provedor de IA temporariamente indisponível, erro de conexão ou timeout na chamada externa.
