# Especificação: Tela Inicial e Catálogo da Frota

**Origem:** *PDF Rover Ride — Método ADT* (`p. 1, 3, 4, 5`), *Requisitos Funcionais* (`RF-01` a `RF-09`) e *Modelo de Dados* (`Seções 3, 5.1 e 5.3`)

**Funcionalidade:** Consulta da frota de rovers e disponibilidade no Kiosk  
**Como** cliente no Kiosk da garagem da Rover Ride, **eu quero** visualizar a frota de rovers ordenada por preço e identificar quais unidades estão disponíveis, **para que** eu possa iniciar a reserva de um rover.

## Caminho principal

**Cenário:** Apresentação da tela inicial do Kiosk  
*Regra de origem: RF-01, RF-02, RF-03, PDF p. 1, 3*  
**Dado** que o Kiosk está na tela inicial de atendimento  
**Então** eu devo visualizar a identidade **Rover Ride**, a imagem de destaque com a indicação **“De 1 a 3 diárias”** e o slogan **“A Lua é grande demais para ir a pé.”**  
**E** devem estar disponíveis as ações **“Quero alugar um Rover”** e **“Consultar minha reserva”**

**Cenário:** Exibição da frota em ordem crescente de diária e desempate pelo código do rover  
*Regra de origem: RF-04 a RF-07, MD 3, MD 5.1, PDF p. 4*  
**Dado** que a frota possui os 10 rovers disponíveis cadastrados:  

| código | modelo | lugares | autonomia | diária (USD) |
|---|---|---|---|---|
| RVR-001 | Tycho XR | 1 lugar | 70 km | 50.00 |
| RVR-002 | Vega S | 2 lugares | 110 km | 52.00 |
| RVR-003 | Pulsar RS | 1 lugar | 90 km | 54.00 |
| RVR-004 | Artemis One | 2 lugares | 150 km | 56.00 |
| RVR-005 | Orion | 4 lugares | 180 km | 60.00 |
| RVR-006 | Halo | 3 lugares | 170 km | 62.00 |
| RVR-007 | Meteor GT | 2 lugares | 130 km | 64.00 |
| RVR-008 | Umbra | 4 lugares | 160 km | 66.00 |
| RVR-009 | Selene LX | 6 lugares | 200 km | 68.00 |
| RVR-010 | Atlas XL | 6 lugares | 190 km | 70.00 |

**Quando** eu escolho **“Quero alugar um Rover”**  
**Então** eu devo visualizar o catálogo **“Conheça nossa frota”** em lista única, sem divisão por categorias, ordenado da menor para a maior diária (de **Tycho XR** a **Atlas XL**)  
**E** em caso de empate no valor da diária entre dois rovers, eles devem ser ordenados pelo código do rover (`RVR-XXX`)  
**E** cada rover disponível deve apresentar foto ou ilustração, nome do modelo, número de lugares, autonomia em quilômetros e valor da diária em USD

**Cenário:** Exibição de rover reservado como “Indisponível” e liberação após cancelamento  
*Regra de origem: RF-07, RF-08, MD 5.3, PDF p. 5, 12*  
**Dado** que o rover **RVR-005 (Orion)** possui uma reserva com situação **confirmada**  
**E** o rover **RVR-001 (Tycho XR)** possui apenas uma reserva anterior com situação **cancelada**  
**Quando** eu acesso o catálogo de rovers  
**Então** o rover **Orion** deve continuar visível no catálogo identificado como **“Indisponível”**, sem exibir o valor da diária e sem permitir seleção  
**E** o rover **Tycho XR** deve aparecer disponível com diária de **USD 50.00** e permitir seleção

## Exceções e casos limite

**Cenário:** Catálogo sem rovers cadastrados  
*Regra de origem: RF-09*  
**Dado** que não existem rovers cadastrados na frota  
**Quando** eu escolho **“Quero alugar um Rover”**  
**Então** eu devo ser informado de que não há rovers cadastrados

**Cenário:** Exibição de ilustração padrão quando o rover não possui endereço de imagem cadastrado  
*Regra de origem: RF-06, MD 3 (Lacuna L-02 confirmada)*  
**Dado** que o rover disponível **RVR-006 (Halo)** está cadastrado sem endereço de imagem  
**Quando** eu acesso o catálogo de rovers  
**Então** o rover **Halo** deve ser apresentado com uma ilustração padrão, mantendo visíveis seu modelo, **3 lugares**, **170 km** de autonomia e diária de **USD 62.00**
