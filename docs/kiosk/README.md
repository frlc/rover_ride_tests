# Kiosk Rover Ride — Especificação por Exemplos & Análise de QA

> **Etapa 1:** Especificação colaborativa em Gherkin declarativo (um arquivo `.md` por funcionalidade) e registro da análise crítica cruzando os 3 artefatos oficiais do produto: **Apresentação do Produto (`rover-ride-metodo-adt.pdf`)**, **Requisitos Funcionais (`requirements.md`)** e **Modelo de Dados (`schemas.md`)**.

## 1. Arquivos de Funcionalidade (`docs/kiosk/`)

1. [01-catalogo-rovers.md](./01-catalogo-rovers.md) — Tela Inicial e Catálogo da Frota (`RF-01` a `RF-09`, `MD 3`, `MD 5.1`, `MD 5.3`, `PDF p. 1, 3, 4, 5`)
2. [02-escolha-diarias.md](./02-escolha-diarias.md) — Escolha das Diárias e Ficha Técnica (`RF-10` a `RF-15`, `MD 3`, `MD 5.2`, `PDF p. 3, 6`)
3. [03-identificacao-confirmacao-recibo.md](./03-identificacao-confirmacao-recibo.md) — Seus Dados, Confirmação e Ticket do Recibo (`RF-16` a `RF-31`, `MD 4`, `MD 5.1` a `5.3`, `PDF p. 7, 8, 9, 12, 13`)
4. [04-consulta-reserva.md](./04-consulta-reserva.md) — Consulta de Reserva (`RF-32` a `RF-38`, `RF 4.2`, `MD 4`, `MD 5.1`, `MD 5.3`, `PDF p. 10, 12`)
5. [05-continuidade-inatividade-encerramento.md](./05-continuidade-inatividade-encerramento.md) — Continuidade, Navegação e Inatividade (“Ainda está aí?”) (`RF-39` a `RF-46`, `Jornada 3.1`, `PDF p. 3, 11`)

---

## 2. Frota Oficial de Referência (PDF p. 4, 6 e 13)

O wizard (`yarn setup`) popula a tabela `rovers` com **10 rovers** (uma unidade de cada), ordenados da menor para a maior diária:

| Código | Modelo | Lugares | Autonomia | Diária (USD) |
|---|---|---|---|---|
| `RVR-001` | **Tycho XR** | 1 lugar | 70 km | USD 50.00 |
| `RVR-002` | **Vega S** | 2 lugares | 110 km | USD 52.00 |
| `RVR-003` | **Pulsar RS** | 1 lugar | 90 km | USD 54.00 |
| `RVR-004` | **Artemis One** | 2 lugares | 150 km | USD 56.00 |
| `RVR-005` | **Orion** | 4 lugares | 180 km | USD 60.00 |
| `RVR-006` | **Halo** | 3 lugares | 170 km | USD 62.00 |
| `RVR-007` | **Meteor GT** | 2 lugares | 130 km | USD 64.00 |
| `RVR-008` | **Umbra** | 4 lugares | 160 km | USD 66.00 |
| `RVR-009` | **Selene LX** | 6 lugares | 200 km | USD 68.00 |
| `RVR-010` | **Atlas XL** | 6 lugares | 190 km | USD 70.00 |

---

## 3. Técnicas de Design de Testes Aplicadas

- **Valores-limite:**
  - Comprimento do Nome completo (`customer_name`): `2`, `3`, `120` e `121` caracteres (após remoção de espaços nas extremidades).
  - Comprimento do Passaporte (`customer_passport`): `4`, `5`, `30` e `31` caracteres (após remoção de espaços nas extremidades).
  - Maioridade na data da reserva (`customer_birth_date`): exatamente `18 anos completos hoje`, `18 anos amanhã` (17 anos e 364 dias) e nascidos em `29/02` (ano bissexto) quando a reserva ocorre em `28/02` de ano não bissexto.
  - Quantidade de diárias (`days_count`): `1` (padrão inicial), `2` e `3` diárias (ex.: **Orion** a USD 60.00 $\rightarrow$ USD 60.00, USD 120.00 e USD 180.00).
  - Temporizadores: `60 segundos` no recibo e `75 segundos + 15 segundos` (`90 segundos` totais) no controle de inatividade.
- **Classes de equivalência:**
  - Disponibilidade dos rovers calculada via `orders`: sem reserva `confirmed` (disponível), com reserva `confirmed` (exibido como **“Indisponível”**, sem preço e sem seleção) e com reserva `cancelled` (disponível).
  - Tipo de cabine (`pressurized`): `true` (**Pressurizada**) vs. `false` (**Aberta**).
  - Termos de busca na consulta: código (`LR-5DX44R`), passaporte (`BR1234567`), variações de maiúsculas/minúsculas, espaços nas pontas, busca parcial e código inexistente (`LR-000000`).
- **Tabela de decisão:**
  - Confirmação da reserva cruzando: (1) Dados do cliente válidos, (2) Rover sem outra reserva `confirmed` no instante da confirmação e (3) Passaporte sem outra reserva `confirmed`.
- **Transição de estados:**
  - Ciclo da reserva: `confirmed` (ocupa rover e passaporte; aparece na consulta) vs. `cancelled` (mantida no histórico; libera rover e passaporte; não aparece na consulta).
  - Sessão de inatividade: `0 a 75 s (Em uso: cada toque zera a contagem)` $\rightarrow$ `75 s ("Ainda está aí?": 15 s para "Sim, continuar" ou "Recomeçar")` $\rightarrow$ `90 s (Volta ao início e descarta reserva não confirmada)`.

---

## 4. Lacunas, Ambiguidades e Decisões Consolidada (Três Amigos + PDF)

| ID | Origem | Lacuna / Ambiguidade Identificada | Resolução / Decisão Consolidada | Arquivo Impactado |
|---|---|---|---|---|
| **L-01** | `RF-10` vs. `MD 3` (`rovers.features` e `description`) | A tabela `rovers` possui a coluna `features` (`text[]`, pode ser vazia) e permite `description` vazia (`""`), mas o `RF-10` não mencionava `features` nem o comportamento para campos vazios. | Quando `features` e `description` possuem conteúdo, são exibidas na etapa de Diárias; quando vazias, são omitidas sem quebrar o layout da ficha técnica. | [02-escolha-diarias.md](./02-escolha-diarias.md) |
| **L-02** | `RF-06`, `RF-10` vs. `MD 3` (`rovers.image_url`) | No banco de dados, `image_url` é o único campo opcional (`Não` obrigatório), enquanto `RF-06` e `RF-10` exigem exibir *"foto ou ilustração"*. | Quando `image_url` for nulo, o totem exibe uma ilustração padrão (fallback) para o rover. | [01-catalogo-rovers.md](./01-catalogo-rovers.md) |
| **L-03** | `RF-17`, `RF 4.2`, `MD 5.2` | Os documentos definiam apenas o tamanho de `customer_name` (3 a 120) e `customer_passport` (5 a 30), sem especificar tratamento de espaços nas pontas (`trim`) ou restrição de caracteres inválidos. | Espaços nas extremidades são removidos antes de validar os limites mínimos (3 e 5); nomes compostos apenas por números ou passaportes com símbolos especiais são recusados. | [03-identificacao-confirmacao-recibo.md](./03-identificacao-confirmacao-recibo.md) |
| **L-04** | `Jornada 3.1`, `RF-14`, `PDF p. 3` | Comportamento dos dados já preenchidos ao usar a ação **“Voltar”** entre as etapas. | Voltar de **Seus dados** para **Diárias** preserva os dados preenchidos; voltar até **Rover** e escolher outro modelo reinicia a seleção em **1 diária** (`RF-12`). | [05-continuidade-inatividade-encerramento.md](./05-continuidade-inatividade-encerramento.md) |
| **L-05** | `RF-31`, `RF-36`, `RF-44`, `PDF p. 10` | Qual temporizador governa o recibo **“Sua reserva”** aberto dentro da jornada de Consulta de Reserva. | **Confirmado nos Três Amigos e no PDF (p. 10):** O recibo **“Sua reserva”** na consulta também exibe *"Voltando ao início em X s"* e fecha automaticamente após `60 segundos`. | [04-consulta-reserva.md](./04-consulta-reserva.md) |
| **L-06** | `RF-20`, `MD 4` | Cálculo de 18 anos completos para nascidos em `29/02` (ano bissexto) quando a reserva ocorre em ano não bissexto. | Em ano não bissexto, nascidos em `29/02` completam 18 anos apenas em `01/03` (em `28/02` a reserva é recusada com **“O piloto precisa ter 18 anos ou mais.”**). | [03-identificacao-confirmacao-recibo.md](./03-identificacao-confirmacao-recibo.md) |
| **L-07** | `RF-19` a `RF-23` vs. `PDF p. 8, 10` | O documento de Requisitos Funcionais não trazia o texto exato das mensagens de validação de formulário. | **Resolvido pelo PDF (p. 8 e 10):** Campos vazios exibem **“Informe o nome completo”**, **“Informe o e-mail”**, **“Informe o passaporte”** e **“Informe a data de nascimento”**; menor de 18 anos exibe **“O piloto precisa ter 18 anos ou mais.”**; passaporte já utilizado exibe **“Este passaporte já possui uma locação.”**. | [03-identificacao-confirmacao-recibo.md](./03-identificacao-confirmacao-recibo.md) |
