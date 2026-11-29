# Arquitetura e Estrutura de Testes — Rover Ride

**Projeto:** Rover Ride Test Automation  
**Stack Tecnológica:** Playwright, TypeScript, Kysely, PostgreSQL (Supabase), `@faker-js/faker`  
**Objetivo:** Estabelecer o padrão arquitetural, organização de pastas e boas práticas para automação de testes ponta a ponta (E2E) modularizada do totem de autoatendimento (**Kiosk**) da Rover Ride.

---

## 1. Visão Geral e Princípios Arquiteturais

A arquitetura de testes do **Rover Ride** segue o mesmo padrão de engenharia do projeto de referência **LunarPass**, projetada para suportar módulos de negócio (como `kiosk`) de forma isolada, garantindo manutenibilidade, confiabilidade, velocidade e baixo acoplamento entre a camada de regras de negócio e os seletores da interface.

A automação vive exclusivamente em `playwright/`, enquanto a especificação funcional em Gherkin declarativo reside em `docs/kiosk/` e as evidências de execução assistida por IA em `output/`. A configuração mestre (`playwright.config.ts`) permanece na raiz e aponta para os specs em `playwright/e2e/`.

### Pilares Arquiteturais

1. **Fixtures First & Dependency Injection (DI):**  
   Eliminação de instanciações manuais de classes (`new StartPage(page)`) diretamente nos testes. O runner do Playwright é estendido em `playwright/support/index.ts` para injetar uma fixture centralizada (`{ app }`), agrupada por módulo (`app.kiosk`), fornecendo acesso tipado e sob demanda a todas as páginas e diálogos do totem.

2. **Page Component Object Model (PCOM) Modular:**  
   As páginas e componentes pertencem ao seu respectivo módulo (`playwright/support/pages/kiosk/`), cobrindo cada etapa da jornada do Kiosk:
   - `start.page.ts` (`/`) — Tela inicial do Kiosk
   - `fleet.page.ts` (`/rovers`) — Passo 1 de 4: Catálogo da frota
   - `days.page.ts` (`/rovers/:roverCode`) — Passo 2 de 4: Ficha técnica e escolha de 1, 2 ou 3 diárias
   - `reservation.page.ts` (`/reservation/:roverCode`) — Passo 3 de 4: Resumo da locação e formulário "Seus dados"
   - `receipt.page.ts` — Passo 4 de 4: Ticket térmico ("Reserva confirmada!" e "Sua reserva")
   - `lookup.page.ts` (`/lookup`) — Tela "Encontre sua reserva"
   - `idle.dialog.ts` — Modal de inatividade "Ainda está aí?" (75s + 15s)

3. **Data Management Híbrido (Database Direct Seeding com Kysely + Faker):**  
   Controle de pré-condições, semeadura e limpeza de massa diretamente no PostgreSQL (Supabase) via **Kysely** com `CamelCasePlugin` (mapeando automaticamente `snake_case` das tabelas `rovers` e `orders` descritas em `docs/schemas.md` para `camelCase` no TypeScript). Os dados de clientes (nome, e-mail, passaporte e código de reserva `LR-XXXXXX`) são gerados dinamicamente com `@faker-js/faker` e limpos pelo próprio teste.

4. **Helpers de Domínio e Cálculo de Idade (`birthDateForAge`):**  
   Funções puras em `playwright/support/helpers.ts` encapsulam cálculos de fronteira temporal, como `birthDateForAge(age, format, dayOffset)`, que calcula dinamicamente a data de nascimento para qualquer idade (ex.: `17`, `18`, `25` anos) tanto no formato brasileiro `DD/MM/AAAA` (para preenchimento de tela) quanto em `AAAA-MM-DD` (para inserção direta via Kysely).

5. **Locators Semânticos e Resilientes:**  
   Priorização de localizadores semânticos (`getByRole`, `getByLabel`) combinados aos `data-testid` nativos do Kiosk (`getByTestId`), evitando seletores frágeis acoplados a classes utilitárias de CSS.

6. **Isolamento e Paralelismo Total:**  
   Cada teste prepara e limpa sua própria massa no banco (`freeRoverByCode`, `cleanAndInsertOrder`, `deleteOrdersByPassport`, `deleteOrderByCode`), utilizando rovers distintos (`RVR-001` a `RVR-010`) ou rovers exclusivos de teste quando necessário para evitar condições de corrida (*race conditions*).

---

## 2. Estrutura de Diretórios do Projeto

```plaintext
rover_ride_tests/
├── .github/workflows/                      # Pipeline de Integração e Testes Contínuos
│   └── tests.yml                           # Workflow do GitHub Actions
├── docs/                                   # Documentações técnicas e especificações do produto
│   ├── arquitetura.md                      # Este documento de arquitetura (Etapa 3)
│   ├── requirements.md                     # Requisitos funcionais oficiais (RF-01 a RF-46)
│   ├── schemas.md                          # Modelo de dados oficial (tabelas rovers e orders)
│   └── kiosk/                              # Etapa 1: Especificação Gherkin por funcionalidade + Lacunas
│       ├── 01-catalogo-rovers.md           # Cenários de tela inicial e catálogo da frota
│       ├── 02-escolha-diarias.md           # Cenários de ficha técnica e cálculo de diárias
│       ├── 03-identificacao-confirmacao-recibo.md # Cenários de dados do piloto, validações e recibo
│       ├── 04-consulta-reserva.md          # Cenários de busca por código ou passaporte
│       ├── 05-continuidade-inatividade-encerramento.md # Cenários de progresso, navegação e inatividade
│       └── README.md                       # Índice, frota oficial, técnicas de QA e lacunas resolvidas
├── output/                                 # Etapa 2: Relatórios e evidências PNG da execução com IA
├── playwright/                             # Automação Playwright (única área de código de testes)
│   ├── e2e/                                # Especificações de teste (*.spec.ts) por módulo
│   │   └── kiosk/                          # Testes E2E do módulo Kiosk
│   │       └── booking.spec.ts             # Testes de reserva, validação de idade e consulta
│   └── support/                            # Fixtures, banco de dados, helpers, tipos e Page Objects
│       ├── pages/                          # Abstração de telas (Page Objects)
│       │   └── kiosk/                      # Páginas e componentes do Kiosk
│       │       ├── start.page.ts           # Tela inicial ("/")
│       │       ├── fleet.page.ts           # Catálogo de rovers ("/rovers")
│       │       ├── days.page.ts            # Escolha de diárias e ficha técnica ("/rovers/:roverCode")
│       │       ├── reservation.page.ts     # Formulário "Seus dados" ("/reservation/:roverCode")
│       │       ├── receipt.page.ts         # Visualização do ticket térmico de recibo
│       │       ├── lookup.page.ts          # Consulta de reservas ("/lookup")
│       │       └── idle.dialog.ts          # Modal de inatividade "Ainda está aí?"
│       ├── db.ts                           # Conexão PostgreSQL via Kysely e helpers de rovers/orders
│       ├── helpers.ts                      # Funções utilitárias (birthDateForAge, Faker builders, USD)
│       ├── index.ts                        # Extensão do runner do Playwright e fixture { app }
│       └── types.ts                        # Interfaces TypeScript do modelo de domínio (Rover, Order)
├── .env.example                            # Modelo de variáveis de ambiente (BASE_URL, DATABASE_URL)
├── package.json                            # Dependências e scripts Yarn
├── playwright.config.ts                    # Configuração mestre com project "kiosk" e reporters
└── README.md                               # Guia de instalação e execução da suíte
```

---

## 3. Detalhamento das Camadas

### 3.1. Camada de Fixtures e Injeção de Dependências (`playwright/support/index.ts`)

A inicialização dos Page Objects é centralizada na extensão do objeto `test` do Playwright, agrupando as telas dentro do namespace `app.kiosk`:

```typescript
import { test as base, expect, Page } from '@playwright/test'

import { StartPage } from './pages/kiosk/start.page'
import { FleetPage } from './pages/kiosk/fleet.page'
import { DaysPage } from './pages/kiosk/days.page'
import { ReservationPage } from './pages/kiosk/reservation.page'
import { ReceiptPage } from './pages/kiosk/receipt.page'
import { LookupPage } from './pages/kiosk/lookup.page'
import { IdleDialog } from './pages/kiosk/idle.dialog'

const createApp = (page: Page) => ({
  kiosk: {
    startPage: new StartPage(page),
    fleetPage: new FleetPage(page),
    daysPage: new DaysPage(page),
    reservationPage: new ReservationPage(page),
    receiptPage: new ReceiptPage(page),
    lookupPage: new LookupPage(page),
    idleDialog: new IdleDialog(page),
  },
})

type App = ReturnType<typeof createApp>

export const test = base.extend<{ app: App }>({
  app: async ({ page }, use) => {
    await use(createApp(page))
  },
})

export { expect }
```

**Benefícios:**
- Os testes em `playwright/e2e/kiosk/*.spec.ts` importam `{ test, expect }` diretamente de `../../support`.
- O tipo `App` é inferido automaticamente via `ReturnType<typeof createApp>`, oferecendo autocomplete completo sem manutenção manual de interfaces de fixture.

---

### 3.2. Camada de Banco de Dados com Kysely (`playwright/support/db.ts`)

Baseada no documento `docs/schemas.md`, a camada de banco de dados conecta-se ao PostgreSQL (Supabase) utilizando `pg.Pool`, `Kysely` e `CamelCasePlugin`, que converte automaticamente as colunas do banco (`reservation_code`, `rover_id`, `customer_birth_date`, `daily_rate`, `total_amount`) para propriedades `camelCase` das interfaces `Rover` e `Order` em `playwright/support/types.ts`.

Principais operações disponíveis:
- **`// ---- rovers ----`**:
  - `getRoverByCode(code)`: Busca um rover pelo código único (ex.: `'RVR-005'`).
  - `freeRoverByCode(code)`: Garante que o rover esteja disponível removendo eventuais reservas vinculadas a ele antes/depois do teste.
  - `updateRoverDailyRate(code, dailyRate)`: Atualiza o preço da diária de um rover (útil para testar a preservação do preço histórico contratado em `orders.daily_rate`).
  - `cleanAndInsertRover(rover)` e `deleteRoverByCode(code)`: Permite criar e limpar rovers customizados (ex.: rover sem `imageUrl` ou sem `features`).
- **`// ---- orders ----`**:
  - `cleanAndInsertOrder(order)`: Limpa colisões de código, passaporte e `roverId` e insere uma reserva (`confirmed` ou `cancelled`) diretamente na tabela `orders`.
  - `deleteOrderByCode(reservationCode)`, `deleteOrdersByPassport(passport)` e `deleteOrdersByRoverId(roverId)`: Limpeza cirúrgica no setup e no bloco `finally` (teardown) de cada teste.

---

### 3.3. Camada de Helpers e Dados Dinâmicos (`playwright/support/helpers.ts`)

Reúne geradores dinâmicos com `@faker-js/faker` e funções de cálculo de datas:

- **`birthDateForAge(age, format = 'br', dayOffset = 0)`**:
  Calcula a data de nascimento exata para a idade desejada em relação à data atual:
  - `birthDateForAge(18, 'br')` $\rightarrow$ Cliente que completa exatos 18 anos hoje (`DD/MM/AAAA`).
  - `birthDateForAge(18, 'br', 1)` $\rightarrow$ Valor-limite: cliente que só completa 18 anos amanhã (17 anos e 364 dias).
  - `birthDateForAge(17, 'br')` $\rightarrow$ Cliente menor de idade (`17 anos`).
  - `birthDateForAge(25, 'iso')` $\rightarrow$ Formato `AAAA-MM-DD` para semeadura na coluna `customer_birth_date` via Kysely.
- **`buildCustomer(overrides)`**:
  Gera um objeto `CustomerInput` válido e único a cada execução usando `@faker-js/faker` (`fullName`, `email`, `passport` e `birthDate`), aceitando sobrescritas pontuais para testar valores-limite.
- **`generateReservationCode()`**:
  Gera códigos no padrão oficial `LR-` + 6 caracteres alfanuméricos maiúsculos.

---

## 4. Configuração de Execução e Projects (`playwright.config.ts`)

O arquivo `playwright.config.ts` carrega automaticamente o `.env` e organiza a execução no project `kiosk`, gerando relatórios em lista, HTML (`reports/html`), JUnit (`reports/junit.xml`) e resumo para o GitHub Actions (`@estruyf/github-actions-reporter`):

### Comandos de Execução (Yarn)

- **Executar todos os testes:**
  ```bash
  yarn playwright test
  ```
- **Executar o project `kiosk` em modo visível (headed):**
  ```bash
  yarn playwright test --project=kiosk --headed
  ```
- **Abrir a interface interativa (UI Mode):**
  ```bash
  yarn test:ui
  ```
- **Visualizar o relatório HTML:**
  ```bash
  yarn report
  ```
