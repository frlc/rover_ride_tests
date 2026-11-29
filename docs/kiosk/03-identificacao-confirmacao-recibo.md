# Especificação: Seus Dados, Confirmação e Ticket do Recibo

**Origem:** *PDF Rover Ride — Método ADT* (`p. 3, 7, 8, 9, 12, 13`), *Requisitos Funcionais* (`RF-16` a `RF-31`, `Seções 4.1 e 4.2`) e *Modelo de Dados* (`Seções 4, 5.1 a 5.3`)

**Funcionalidade:** Identificação do cliente, validação das regras da reserva e emissão do ticket  
**Como** cliente, **eu quero** preencher meus dados pessoais e confirmar a locação, **para que** eu receba na tela o ticket da reserva com o código para retirada do rover.

**Contexto:**  
**Dado** que hoje é **24/11/2026**  
**E** o rover **RVR-005 (Orion)** está disponível com diária de **USD 60.00**

## Caminho principal

**Cenário:** Confirmação de reserva com dados válidos e emissão do ticket de recibo  
*Regra de origem: RF-16 a RF-29, MD 4, MD 5.1, MD 5.2, PDF p. 3, 7, 9, 13*  
**Dado** que não existe reserva confirmada para o passaporte **BR1234567**  
**Quando** eu escolho o rover **Orion** para **2 diárias**  
**E** na etapa **Seus dados** eu confirmo a reserva informando nome **Ana Souza**, e-mail **Ana.Souza@example.com**, passaporte **br1234567** e data de nascimento **14/03/1990**  
**Então** eu devo ter visualizado antes da confirmação o resumo do rover **Orion** com **2 diárias × USD 60.00** e total **USD 120.00**  
**E** a reserva deve ser registrada com situação **confirmada**, e-mail salvo em minúsculas (**ana.souza@example.com**) e passaporte em maiúsculas (**BR1234567**)  
**E** o Kiosk deve apresentar a mensagem **“Reserva confirmada!”** e o ticket contendo:
- data e hora da reserva
- código da reserva no padrão **LR-** seguido de 6 caracteres alfanuméricos maiúsculos (ex.: **LR-5DX44R**)
- modelo **Orion** e código do rover **RVR-005**
- **2 diárias × USD 60.00**, **TOTAL USD 120.00** e a informação **“Pagamento na retirada”**
- identificação sob o rótulo **“Piloto”** com nome **Ana Souza** e passaporte **BR1234567**, sem exibir e-mail nem data de nascimento
- orientação **“Apresente este código na retirada.”**

**Cenário:** Confirmação de reserva para passaporte cuja locação anterior foi cancelada  
*Regra de origem: RF-21, RF 4.1, MD 5.3, PDF p. 12*  
**Dado** que o passaporte **BR1234567** possui apenas uma reserva anterior com situação **cancelada**  
**Quando** eu seleciono o rover **Orion** para **1 diária** e confirmo a reserva com o passaporte **BR1234567** e demais dados válidos  
**Então** a nova reserva deve ser confirmada com sucesso e o ticket do recibo deve ser exibido

**Cenário:** Encerramento do recibo imediatamente pelo botão “Concluir” ou automaticamente após 60 segundos  
*Regra de origem: RF-30, RF-31, RF-44, PDF p. 9*  
**Dado** que eu confirmei uma reserva e o ticket do recibo está em exibição com a contagem regressiva de **60 segundos**  
**Quando** decorrem **60 segundos** sem interação (ou quando eu aciono **“Concluir”**)  
**Então** a exibição do recibo deve ser encerrada e o Kiosk deve retornar à tela inicial

## Exceções e casos limite

**Cenário:** Tentativa de confirmar reserva com todos os campos obrigatórios vazios  
*Regra de origem: RF-17, RF-19, PDF p. 8 (Lacuna L-07 resolvida pelo PDF)*  
**Quando** eu escolho o rover **Orion** para **2 diárias** e tento confirmar a reserva na etapa **Seus dados** sem preencher nenhum campo  
**Então** a reserva não deve ser realizada e o Kiosk deve indicar os campos obrigatórios com as mensagens:
- **“Informe o nome completo”**
- **“Informe o e-mail”**
- **“Informe o passaporte”**
- **“Informe a data de nascimento”**

**Esquema do Cenário:** Validação dos valores-limite de comprimento e formato de Nome completo e Passaporte  
*Regra de origem: RF-17 a RF-19, MD 5.2, PDF p. 7, 8 (Lacuna L-03 confirmada)*  
**Quando** eu escolho o rover **Orion** para **1 diária**  
**E** tento confirmar a reserva informando nome <nome>, passaporte <passaporte>, e-mail **ana.souza@example.com** e data de nascimento **14/03/1990**  
**Então** o resultado deve ser <resultado>

**Exemplos:**

| nome | passaporte | resultado |
|---|---|---|
| "Al" (2 caracteres) | "BR1234567" | reserva recusada, indicando erro no campo nome completo e mantendo os dados digitados |
| "  A  " (1 caractere útil com espaços) | "BR1234567" | reserva recusada, indicando erro no campo nome completo e mantendo os dados digitados |
| "12345" (apenas números) | "BR1234567" | reserva recusada, indicando erro no campo nome completo e mantendo os dados digitados |
| "Ana" (3 caracteres) | "BR123" (5 caracteres) | reserva confirmada com sucesso |
| 120 caracteres válidos | 30 caracteres válidos | reserva confirmada com sucesso |
| 121 caracteres | "BR1234567" | reserva recusada, indicando erro no campo nome completo e mantendo os dados digitados |
| "Ana Souza" | "BR12" (4 caracteres) | reserva recusada, indicando erro no campo passaporte e mantendo os dados digitados |
| "Ana Souza" | "  BR1  " (3 caracteres úteis) | reserva recusada, indicando erro no campo passaporte e mantendo os dados digitados |
| "Ana Souza" | "BR@12#$" (caracteres especiais) | reserva recusada, indicando erro no campo passaporte e mantendo os dados digitados |
| "Ana Souza" | 31 caracteres | reserva recusada, indicando erro no campo passaporte e mantendo os dados digitados |

**Esquema do Cenário:** Recusa de reserva para cliente com menos de 18 anos completos ou data inválida  
*Regra de origem: RF-18 a RF-20, PDF p. 7, 8 (Lacunas L-06 e L-07 confirmadas)*  
**Dado** que a data atual da reserva no Kiosk é <data_reserva>  
**Quando** eu escolho o rover **Orion** para **2 diárias**  
**E** tento confirmar a reserva informando nome **Ana Souza**, e-mail **ana.souza@example.com**, passaporte **BR1234567** e data de nascimento <data_nascimento>  
**Então** a reserva deve ser recusada exibindo a indicação <motivo_esperado> no campo de data de nascimento  
**E** todos os dados digitados devem continuar no formulário para correção

**Exemplos:**

| data_reserva | data_nascimento | motivo_esperado |
|---|---|---|
| 24/11/2026 | 10/05/2010 | “O piloto precisa ter 18 anos ou mais.” (cliente com 16 anos, conforme exemplo do PDF p. 8) |
| 24/11/2026 | 25/11/2008 | “O piloto precisa ter 18 anos ou mais.” (valor-limite: completa 18 anos apenas no dia seguinte) |
| 28/02/2026 | 29/02/2008 | “O piloto precisa ter 18 anos ou mais.” (nascido em ano bissexto ainda não completou 18 anos em 28/02) |
| 24/11/2026 | 31/02/1990 | data de nascimento inválida / inexistente no calendário |

**Cenário:** Recusa de reserva quando o passaporte já possui uma locação confirmada  
*Regra de origem: RF-21, RF-23, MD 5.3, PDF p. 8, 12*  
**Dado** que o passaporte **BR1234567** já possui uma reserva confirmada ativa  
**Quando** eu seleciono o rover disponível **Tycho XR (USD 50.00)** para **1 diária**  
**E** tento confirmar a reserva informando nome **Bruno Lima**, e-mail **bruno@example.com**, passaporte **BR1234567** e data de nascimento **02/02/1985**  
**Então** a confirmação deve ser recusada com a mensagem **“Este passaporte já possui uma locação.”**  
**E** os dados digitados devem permanecer preenchidos no formulário

**Cenário:** Recusa de reserva quando o rover foi reservado enquanto o cliente preenchia os dados  
*Regra de origem: RF-21, RF-23, MD 5.3, PDF p. 12*  
**Dado** que eu estou na etapa **Seus dados** preenchendo o formulário para o rover **Orion**  
**E** o rover **Orion** tem sua reserva confirmada por outro atendimento antes do meu envio  
**Quando** eu aciono **“Confirmar reserva”** com meus dados válidos  
**Então** a confirmação deve ser recusada informando que o rover não está mais disponível  
**E** os dados digitados devem permanecer preenchidos no formulário

**Cenário:** Impedimento de confirmação duplicada durante o processamento da reserva  
*Regra de origem: RF-22*  
**Dado** que eu preenchi todos os dados válidos na etapa **Seus dados** para o rover **Orion**  
**Quando** eu aciono **“Confirmar reserva”** e tento acionar novamente enquanto a solicitação está sendo processada  
**Então** o sistema deve bloquear o envio duplicado e registrar apenas uma única reserva
