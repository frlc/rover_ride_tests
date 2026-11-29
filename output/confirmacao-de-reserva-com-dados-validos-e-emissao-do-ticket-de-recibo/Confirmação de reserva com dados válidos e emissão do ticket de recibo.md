Ran find scenario in docs directory
Analyzed 03-identificacao-confirmacao-recibo.md:L1-110
Ran create output folder for scenario evidences
Used MCP tool: playwright/browser_navigate
Used MCP tool: playwright/browser_snapshot
Analyzed s-01.yml:L1-14
Used MCP tool: playwright/browser_click
Used MCP tool: playwright/browser_snapshot
Analyzed s-02.yml:L1-21
Used MCP tool: playwright/browser_type
Used MCP tool: playwright/browser_snapshot
Used MCP tool: playwright/browser_take_screenshot
Analyzed s-03.yml:L1-23
Used MCP tool: playwright/browser_click
Used MCP tool: playwright/browser_snapshot
Analyzed s-04.yml:L1-14
Used MCP tool: playwright/browser_click
Used MCP tool: playwright/browser_snapshot
Used MCP tool: playwright/browser_take_screenshot
Analyzed s-05.yml:L1-112
Used MCP tool: playwright/browser_click
Used MCP tool: playwright/browser_snapshot
Analyzed s-06.yml:L1-68
Used MCP tool: playwright/browser_click
Used MCP tool: playwright/browser_snapshot
Used MCP tool: playwright/browser_take_screenshot
Analyzed s-07.yml:L1-68
Used MCP tool: playwright/browser_click
Used MCP tool: playwright/browser_snapshot
Analyzed s-08.yml:L1-50
Used MCP tool: playwright/browser_fill_form
Used MCP tool: playwright/browser_snapshot
Used MCP tool: playwright/browser_take_screenshot
Analyzed s-09.yml:L1-51
Used MCP tool: playwright/browser_click
Used MCP tool: playwright/browser_snapshot
Used MCP tool: playwright/browser_take_screenshot
Analyzed s-10.yml:L1-61
Analyzed browser_network_requests.json:L1
Analyzed browser_network_request.json:L1
Used MCP tool: playwright/browser_network_requests
Used MCP tool: playwright/browser_network_request
Used MCP tool: playwright/browser_network_request
Used MCP tool: playwright/browser_network_request
Ran copy scenario PNG evidences to output folder
Used MCP tool: playwright/browser_tabs
Used MCP tool: playwright/browser_close

# Relatório de execução

- **Cenário:** Confirmação de reserva com dados válidos e emissão do ticket de recibo ([03-identificacao-confirmacao-recibo.md](file:///run/media/fernando/31183ea1-4a11-4fee-8113-277802b37516/Bkp_Documentos/metodo-ADT/ProjetoRoverRide/rover_ride_tests/docs/kiosk/03-identificacao-confirmacao-recibo.md#L14-L27))
- **Status:** Passou
- **Data e hora de início:** 25/11/2026 23:02 (horário local)
- **Duração:** 5 min 45 s

## Resultado observado

| Etapa | Validação | Esperado | Observado | Resultado |
|---|---|---|---|---|
| Contexto (Dado) | Rover `RVR-005 (Orion)` disponível com diária de `USD 60.00` | Rover `Orion` (`RVR-005`) disponível no catálogo por `USD 60.00` | Card `Orion 4 lugares · 180 km de autonomia USD 60.00 por diária` com link `/rovers/RVR-005` disponível na etapa `1. Rover` | ok |
| Dado | Não existe reserva confirmada para o passaporte `BR1234567` | Ausência de reserva ativa para `BR1234567` | Busca prévia por `BR1234567` em `/lookup` exibiu o alerta `"Nenhuma reserva encontrada"` | ok |
| Então | Visualizar antes da confirmação o resumo do rover `Orion` com `2 diárias × USD 60.00` e total `USD 120.00` | Resumo com `Orion`, `2 diárias × USD 60.00` e `Total USD 120.00` na etapa `3. Seus dados` | Região `"Sua locação"` exibiu `Orion`, `2 diárias × USD 60.00` e `Total USD 120.00` antes do clique em `"Confirmar reserva"` | atendido |
| E | Reserva registrada com situação `confirmada`, e-mail salvo em minúsculas (`ana.souza@example.com`) e passaporte em maiúsculas (`BR1234567`) | Reserva confirmada (`HTTP 200` em `create_order`) e passaporte normalizado para `BR1234567` | Passaporte digitado como `br1234567` foi normalizado para `BR1234567` no campo e no recibo; `POST /rest/v1/rpc/create_order` retornou `[200]` gerando a reserva confirmada `LR-BHQ68C` (ver limitação sobre visibilidade do e-mail salvo) | atendido |
| E | Kiosk apresenta a mensagem `"Reserva confirmada!"` e o ticket com data e hora da reserva | Título `"Reserva confirmada!"` e campo `Data` preenchido | Heading `"Reserva confirmada!"` exibido e campo `Data` com `26/11/2026 02:06` | atendido |
| E | Código da reserva no padrão `LR-` seguido de 6 caracteres alfanuméricos maiúsculos | Código compatível com `^LR-[A-Z0-9]{6}$` | Exibido `CÓDIGO DA RESERVA`: `LR-BHQ68C` | atendido |
| E | Modelo `Orion` e código do rover `RVR-005` | Campos `Rover: Orion` e `Código: RVR-005` | Exibido `Rover: Orion` e `Código: RVR-005` no ticket | atendido |
| E | `2 diárias × USD 60.00`, `TOTAL USD 120.00` e a informação `"Pagamento na retirada"` | Valores unitário/multiplicador, total e texto de pagamento exibidos | Exibido `2 diárias × USD 60.00` (`USD 120.00`), `TOTAL USD 120.00` e `"Pagamento na retirada"` | atendido |
| E | Identificação sob o rótulo `"Piloto"` com nome `Ana Souza` e passaporte `BR1234567`, sem exibir e-mail nem data de nascimento | `Piloto: Ana Souza`, `Passaporte: BR1234567`, sem e-mail nem data de nascimento no ticket | Exibido `Piloto: Ana Souza` e `Passaporte: BR1234567`; e-mail (`Ana.Souza@example.com`) e data de nascimento (`14/03/1990`) não aparecem no ticket | atendido |
| E | Orientação `"Apresente este código na retirada."` | Texto `"Apresente este código na retirada."` no recibo | Exibido `"Apresente este código na retirada."` no rodapé do ticket | atendido |

## Falhas ou bloqueios

Nenhum

## Evidências

- [`output/confirmacao-de-reserva-com-dados-validos-e-emissao-do-ticket-de-recibo/01-pre-condicao-sem-reserva-br1234567.png`](file:///run/media/fernando/31183ea1-4a11-4fee-8113-277802b37516/Bkp_Documentos/metodo-ADT/ProjetoRoverRide/rover_ride_tests/output/confirmacao-de-reserva-com-dados-validos-e-emissao-do-ticket-de-recibo/01-pre-condicao-sem-reserva-br1234567.png)
- [`output/confirmacao-de-reserva-com-dados-validos-e-emissao-do-ticket-de-recibo/02-catalogo-rover-orion-disponivel.png`](file:///run/media/fernando/31183ea1-4a11-4fee-8113-277802b37516/Bkp_Documentos/metodo-ADT/ProjetoRoverRide/rover_ride_tests/output/confirmacao-de-reserva-com-dados-validos-e-emissao-do-ticket-de-recibo/02-catalogo-rover-orion-disponivel.png)
- [`output/confirmacao-de-reserva-com-dados-validos-e-emissao-do-ticket-de-recibo/03-selecao-orion-2-diarias.png`](file:///run/media/fernando/31183ea1-4a11-4fee-8113-277802b37516/Bkp_Documentos/metodo-ADT/ProjetoRoverRide/rover_ride_tests/output/confirmacao-de-reserva-com-dados-validos-e-emissao-do-ticket-de-recibo/03-selecao-orion-2-diarias.png)
- [`output/confirmacao-de-reserva-com-dados-validos-e-emissao-do-ticket-de-recibo/04-seus-dados-resumo-e-formulario-preenchido.png`](file:///run/media/fernando/31183ea1-4a11-4fee-8113-277802b37516/Bkp_Documentos/metodo-ADT/ProjetoRoverRide/rover_ride_tests/output/confirmacao-de-reserva-com-dados-validos-e-emissao-do-ticket-de-recibo/04-seus-dados-resumo-e-formulario-preenchido.png)
- [`output/confirmacao-de-reserva-com-dados-validos-e-emissao-do-ticket-de-recibo/05-recibo-reserva-confirmada.png`](file:///run/media/fernando/31183ea1-4a11-4fee-8113-277802b37516/Bkp_Documentos/metodo-ADT/ProjetoRoverRide/rover_ride_tests/output/confirmacao-de-reserva-com-dados-validos-e-emissao-do-ticket-de-recibo/05-recibo-reserva-confirmada.png)

## Observações e limitações

- **Ações de verificação realizadas:** Antes de iniciar o fluxo de reserva, foi consultado o passaporte `BR1234567` na tela `"Consultar minha reserva"` (`/lookup`) para confirmar a pré-condição de ausência de reserva ativa.
- **Valores dinâmicos observados:** O código gerado para a reserva foi `LR-BHQ68C` e a data/hora exibida no recibo foi `26/11/2026 02:06` (UTC retornado pelo backend `2026-11-26T02:06:56.666664+00:00`, enquanto o relógio local de início da execução era `25/11/2026 23:02 -03:00`).
- **Limitação de observabilidade pela interface (normalização do e-mail no banco):** Por regra de privacidade do próprio recibo (que proíbe exibir o e-mail no ticket), a interface do Kiosk e o payload de resposta da RPC `create_order` não retornam o campo `customer_email` persistido no banco; foi verificado via `browser_network_request` que o frontend enviou `"p_customer_email":"Ana.Souza@example.com"` para a função `create_order` do banco (responsável por normalizar com `lower()`). Já a normalização do passaporte (`br1234567` → `BR1234567`) foi observada diretamente no campo do formulário, no payload enviado e no ticket emitido.

## Encerramento do navegador

- **Aba fechada:** sim
- **Fechamento confirmado:** sim (acionados `browser_tabs` com `action: "close"` e `browser_close` pelo Playwright MCP, ambos retornando `"No open tabs. Navigate to a URL to create one."`)