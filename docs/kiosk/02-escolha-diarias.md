# Especificação: Escolha das Diárias e Ficha Técnica

**Origem:** *PDF Rover Ride — Método ADT* (`p. 3, 6`), *Requisitos Funcionais* (`RF-10` a `RF-15`) e *Modelo de Dados* (`Seções 3 e 5.2`)

**Funcionalidade:** Consulta da ficha técnica e escolha de 1, 2 ou 3 diárias  
**Como** cliente, **eu quero** conferir a ficha técnica do rover escolhido e selecionar entre 1, 2 ou 3 diárias, **para que** eu veja o valor total atualizado antes de informar meus dados.

## Caminho principal

**Esquema do Cenário:** Exibição da ficha técnica do rover e atualização do total conforme as diárias  
*Regra de origem: RF-10 a RF-13, MD 3, MD 5.2, PDF p. 6*  
**Dado** que o rover **RVR-005 (Orion)** está disponível com diária de **USD 60.00**, **4 lugares**, autonomia de **180 km**, cabine **Pressurizada** e velocidade máxima de **25 km/h**  
**Quando** eu seleciono o rover **Orion** no catálogo  
**E** defino a quantidade para <diarias>  
**Então** eu devo visualizar a foto, a descrição do rover **Orion** e sua ficha técnica com **4 pessoas/lugares**, **180 km**, cabine **Pressurizada** e **25 km/h**  
**E** o resumo financeiro deve exibir o cálculo <calculo> e o total de <total_usd>

**Exemplos:**

| diarias | calculo | total_usd |
|---|---|---|
| 1 diária (seleção inicial padrão) | USD 60.00 × 1 diária | USD 60.00 |
| 2 diárias | USD 60.00 × 2 diárias | USD 120.00 |
| 3 diárias | USD 60.00 × 3 diárias | USD 180.00 |

**Cenário:** Exibição das características adicionais do rover quando cadastradas e omissão quando vazias  
*Regra de origem: RF-10, MD 3 (Lacuna L-01 confirmada)*  
**Dado** que o rover **RVR-005 (Orion)** possui descrição e características adicionais cadastradas  
**E** o rover **RVR-001 (Tycho XR)** está com descrição vazia e lista de características adicionais vazia  
**Quando** eu seleciono o rover **Orion** no catálogo  
**Então** eu devo visualizar sua descrição, ficha técnica e características adicionais  
**E** quando eu volto ao catálogo e seleciono o rover **Tycho XR**, devo visualizar sua ficha técnica normalmente sem seções vazias quebradas

## Exceções e casos limite

**Cenário:** Rover selecionado torna-se indisponível antes de avançar para os dados do cliente  
*Regra de origem: RF-15*  
**Dado** que eu selecionei o rover **Orion** no catálogo  
**Mas** o rover **Orion** passa a ter uma reserva confirmada por outro atendimento antes de eu prosseguir para o preenchimento dos dados  
**Quando** eu tento continuar para a etapa de dados  
**Então** eu devo ser informado de que o rover não está mais disponível  
**E** devem ser oferecidas as opções de retornar ao catálogo ou voltar ao início
