# Rover Ride - Testes Automatizados (Playwright)

Suíte de testes automatizados E2E construída com [Playwright](https://playwright.dev/) e TypeScript.

## Estrutura do Projeto

```text
rover-ride/
├── .github/workflows/   # Pipeline de CI (tests.yml)
├── docs/
│   ├── arquitetura.md   # Etapa 3: Documentação da arquitetura
│   └── kiosk/           # Etapa 1: Um .md por funcionalidade + README com lacunas
├── output/              # Etapa 2: Relatório e evidências da execução com IA
├── playwright/
│   ├── e2e/             # Casos de teste E2E (.spec.ts)
│   └── support/         # pages, fixtures, db.ts, helpers, types
├── .env.example         # Exemplo de variáveis de ambiente
├── playwright.config.ts # Configuração do Playwright
└── README.md            # Instruções de instalação e execução
```

## Pré-requisitos

- [Node.js](https://nodejs.org/) (versão LTS recomendada)
- npm ou yarn

## Como Instalar

1. Clone o repositório e instale as dependências:
   ```bash
   npm install
   ```

2. Instale os navegadores do Playwright:
   ```bash
   npx playwright install
   ```

3. Configure as variáveis de ambiente copiando o arquivo `.env.example`:
   ```bash
   cp .env.example .env
   ```

## Como Rodar a Suíte

- **Executar todos os testes em modo headless:**
  ```bash
  npm test
  ```

- **Executar os testes com interface visual (UI Mode):**
  ```bash
  npm run test:ui
  ```

- **Executar os testes com navegador visível (Headed):**
  ```bash
  npm run test:headed
  ```

- **Visualizar o último relatório HTML:**
  ```bash
  npm run report
  ```
