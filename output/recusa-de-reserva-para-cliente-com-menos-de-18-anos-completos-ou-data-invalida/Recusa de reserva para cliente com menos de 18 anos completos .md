# Relatório de execução — Linha 1

- **Cenário:** Recusa de reserva para cliente com menos de 18 anos completos ou data inválida — **Linha 1** (`data_reserva: 24/11/2026`, `data_nascimento: 10/05/2010`, `motivo_esperado: “O piloto precisa ter 18 anos ou mais.”`)
- **Status:** Passou
- **Data e hora de início:** 26/11/2026 22:18 (horário local)
- **Duração:** 2 min 57 s

## Resultado observado

| Etapa | Validação | Esperado | Observado | Resultado |
|---|---|---|---|---|
| Contexto (Dado) | Rover `RVR-005 (Orion)` disponível com diária de `USD 60.00` | Card `Orion` disponível e clicável em `/rovers` | Card `Orion 4 lugares · 180 km de autonomia USD 60.00 por diária` disponível em `/rovers` | ok |
| Dado | Data atual da reserva e cliente nascido em `10/05/2010` (16 anos) | Cliente com menos de 18 anos completos (16 anos) | Mesmo na data local `26/11/2026`, a data de nascimento `10/05/2010` corresponde a 16 anos | ok |
| Então | A reserva deve ser recusada exibindo a indicação `"O piloto precisa ter 18 anos ou mais."` no campo de data de nascimento | Permanecer na etapa `3. Seus dados` (`/reservation/RVR-005?days=2`), marcar o campo `Data de nascimento` como inválido e exibir `"O piloto precisa ter 18 anos ou mais."` | Permaneceu na etapa `3. Seus dados`, o campo `Data de nascimento` ficou `[invalid]` e exibiu o alerta `"O piloto precisa ter 18 anos ou mais."` | atendido |
| E | Todos os dados digitados devem continuar no formulário para correção | Campos mantidos com `Ana Souza`, `ana.souza@example.com`, `BR1234567` e `10/05/2010` | Todos os 4 campos permaneceram preenchidos com `Ana Souza`, `ana.souza@example.com`, `BR1234567` e `10/05/2010` | atendido |

## Falhas ou bloqueios

Nenhum

## Evidências

- [`output/recusa-de-reserva-para-cliente-com-menos-de-18-anos-completos-ou-data-invalida/linha-1-01-recusa-menor-de-18-anos-10-05-2010.png`](file:///run/media/fernando/31183ea1-4a11-4fee-8113-277802b37516/Bkp_Documentos/metodo-ADT/ProjetoRoverRide/rover_ride_tests/output/recusa-de-reserva-para-cliente-com-menos-de-18-anos-completos-ou-data-invalida/linha-1-01-recusa-menor-de-18-anos-10-05-2010.png)

## Observações e limitações

- Embora a data do ambiente seja `26/11/2026` (e não `24/11/2026`), a classe de equivalência desta linha (`10/05/2010`, 16 anos de idade) permanece dentro da faixa de menor de 18 anos e pôde ser validada integralmente.

## Encerramento do navegador

- **Aba fechada:** sim
- **Fechamento confirmado:** sim (`browser_tabs` com `action: "close"` retornou `"No open tabs. Navigate to a URL to create one."`)
