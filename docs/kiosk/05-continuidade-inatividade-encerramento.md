# Especificação: Continuidade, Navegação e Inatividade (“Ainda está aí?”)

**Origem:** *PDF Rover Ride — Método ADT* (`p. 3, 11`) e *Requisitos Funcionais* (`Jornada 3.1`, `RF-12`, `RF-14`, `RF-39` a `RF-46`)

**Funcionalidade:** Controle de etapas, retorno entre passos e encerramento por inatividade  
**Como** cliente utilizando o Kiosk, **eu quero** navegar entre as etapas da reserva e ter meu atendimento protegido por controle de inatividade, **para que** eu possa revisar minhas escolhas ou ter meus dados descartados caso eu abandone o totem.

## Caminho principal e navegação entre etapas

**Cenário:** Indicação de progresso dos 4 passos e disponibilidade da ação “Recomeçar”  
*Regra de origem: RF-39, RF-40, PDF p. 3*  
**Quando** eu avanço pelas etapas **Passo 1 de 4 · Rover**, **Passo 2 de 4 · Diárias** e **Passo 3 de 4 · Seus dados**  
**Então** o cabeçalho do Kiosk deve indicar o passo atual no indicador de 4 etapas e exibir o botão **“Recomeçar”**  
**E** ao chegar no **Passo 4 de 4 · Recibo**, o botão **“Recomeçar”** não deve mais ser exibido

**Cenário:** Preservação dos dados preenchidos ao voltar de “Seus dados” para “Diárias”  
*Regra de origem: Jornada 3.1, RF-14, PDF p. 3 (Lacuna L-04 confirmada)*  
**Dado** que eu escolhi o rover **Orion**, selecionei **2 diárias** e preenchi meus dados na etapa **Seus dados**  
**Quando** eu aciono **“Voltar”** para a etapa **Diárias** e avanço novamente em **“Continuar”**  
**Então** a escolha de **2 diárias** e os dados pessoais que eu havia digitado em **Seus dados** devem permanecer preservados

**Cenário:** Reinício da quantidade de diárias para o padrão de 1 diária ao voltar ao catálogo e trocar de rover  
*Regra de origem: Jornada 3.1, RF-12, RF-14, PDF p. 3, 6 (Lacuna L-04 confirmada)*  
**Dado** que eu escolhi o rover **Orion** e alterei a duração para **3 diárias**  
**Quando** eu volto ao catálogo na etapa **Rover** e seleciono outro rover disponível (**Vega S**)  
**Então** a etapa **Diárias** do novo rover deve iniciar com **1 diária** selecionada por padrão

## Inatividade e tratamento de erros

**Cenário:** Toques antes de 75 segundos zeram a contagem e alerta “Ainda está aí?” permite continuar o atendimento  
*Regra de origem: RF-41, RF-42, PDF p. 11*  
**Dado** que eu estou na etapa **Seus dados** com informações preenchidas e cada toque meu entre **0 e 75 segundos** zera a contagem de inatividade  
**Quando** eu permaneço **75 segundos sem toque** no Kiosk  
**Então** o Kiosk deve exibir o alerta **“Ainda está aí?”** com uma contagem regressiva de **15 segundos** e as opções **“Sim, continuar”** e **“Recomeçar”**  
**E** ao escolher **“Sim, continuar”** antes do término dos 15 segundos, o alerta deve fechar e eu devo permanecer na etapa **Seus dados** com minhas informações mantidas

**Cenário:** Descarte da reserva não confirmada ao escolher “Recomeçar” no alerta ou ao completar 90 segundos sem toque  
*Regra de origem: RF-41 a RF-43, PDF p. 11*  
**Dado** que eu estou na etapa **Seus dados** com informações preenchidas e o alerta **“Ainda está aí?”** foi exibido aos **75 segundos** sem toque  
**Quando** decorrem mais **15 segundos** sem resposta (totalizando **90 segundos** sem toque) ou eu escolho **“Recomeçar”**  
**Então** a reserva não confirmada deve ser descartada e o Kiosk deve retornar à tela inicial

**Cenário:** Tratamento de erro sistêmico durante a navegação ou confirmação  
*Regra de origem: RF-45*  
**Dado** que ocorre uma falha técnica inesperada que impede a continuidade da operação  
**Então** o Kiosk deve explicar o problema ao cliente  
**E** deve apresentar as opções para **tentar novamente** ou **voltar ao início**
