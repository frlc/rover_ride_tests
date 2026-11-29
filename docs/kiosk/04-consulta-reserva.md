# Especificação: Consulta de Reserva

**Origem:** *PDF Rover Ride — Método ADT* (`p. 10, 12`), *Requisitos Funcionais* (`RF-32` a `RF-38`, `Seções 4.1 e 4.2`) e *Modelo de Dados* (`Seções 4, 5.1 e 5.3`)

**Funcionalidade:** Consulta de reserva confirmada pelo passaporte ou código da reserva  
**Como** cliente com uma reserva confirmada, **eu quero** consultar minha locação pelo passaporte ou pelo código da reserva, **para que** eu possa visualizar novamente o ticket do meu recibo no Kiosk.

**Contexto:**  
**Dado** que existe uma reserva confirmada de código **LR-5DX44R** para a piloto **Ana Souza**, passaporte **BR1234567**, referente ao rover **RVR-005 (Orion)** por **2 diárias** a **USD 60.00** (total **USD 120.00**)

## Caminho principal

**Esquema do Cenário:** Localização de reserva confirmada por código ou passaporte ignorando caixa e espaços nas pontas  
*Regra de origem: RF-32, RF-34, RF-36, RF-38, MD 4, MD 5.1, PDF p. 10*  
**Quando** eu escolho **“Consultar minha reserva”** na tela inicial  
**E** na tela **“Encontre sua reserva”** eu pesquiso pelo termo <termo_busca>  
**Então** o Kiosk deve exibir o ticket sob o título **“Sua reserva”** contendo o código **LR-5DX44R**, o rover **Orion (RVR-005)**, **2 diárias × USD 60.00**, **TOTAL USD 120.00** e a piloto **Ana Souza (BR1234567)**  
**E** devem estar disponíveis as ações **“Nova busca”** e **“Concluir”**

**Exemplos:**

| termo_busca | variação testada |
|---|---|
| "LR-5DX44R" | código da reserva exato |
| "  lr-5dx44r  " | código da reserva em minúsculas e com espaços nas pontas |
| "BR1234567" | passaporte exato |
| " br1234567 " | passaporte em minúsculas e com espaços nas pontas |

**Cenário:** Prioridade do código da reserva quando o termo pesquisado coincide com o passaporte de outra reserva  
*Regra de origem: RF 4.2, MD 5.1, MD 5.2*  
**Dado** que existe uma segunda reserva confirmada de código **LR-9K8M1P** cujo cliente possui o passaporte **LR-5DX44R**  
**Quando** eu consulto a reserva informando o termo **LR-5DX44R**  
**Então** o Kiosk deve apresentar o recibo **“Sua reserva”** referente ao código de reserva **LR-5DX44R** (da piloto **Ana Souza**, passaporte **BR1234567**)

**Cenário:** Preservação do valor da diária contratada na reserva após reajuste de preço no catálogo  
*Regra de origem: RF 4.1, MD 4, MD 5.3*  
**Dado** que o valor da diária do rover **RVR-005 (Orion)** foi alterado na tabela de catálogo de **USD 60.00** para **USD 85.00** após a confirmação da reserva **LR-5DX44R**  
**Quando** eu consulto a reserva pelo código **LR-5DX44R**  
**Então** o recibo **“Sua reserva”** deve exibir o valor unitário contratado de **USD 60.00** e o total de **USD 120.00**

**Cenário:** Encerramento automático do recibo “Sua reserva” após 60 segundos na jornada de consulta  
*Regra de origem: RF-31, RF-36, RF-44, PDF p. 10 (Lacuna L-05 confirmada)*  
**Dado** que eu consultei a reserva **LR-5DX44R** e o recibo **“Sua reserva”** está em exibição no Kiosk  
**Quando** decorrem **60 segundos** sem interação  
**Então** a exibição do recibo deve ser encerrada automaticamente e o Kiosk deve retornar à tela inicial

## Exceções e casos limite

**Esquema do Cenário:** Exibição de “Nenhuma reserva encontrada” para código inexistente, reserva cancelada ou busca parcial  
*Regra de origem: RF-34, RF-35, RF-37, MD 5.3, PDF p. 10, 12*  
**Dado** que existe uma reserva com situação **cancelada** de código **LR-7D2X5Q** e passaporte **BR4827103**  
**Quando** eu acesso **“Consultar minha reserva”** e pesquiso pelo termo <termo_busca>  
**Então** o Kiosk deve exibir a mensagem **“Nenhuma reserva encontrada”** na tela de busca  
**E** deve permitir que eu realize uma nova busca ou volte ao início

**Exemplos:**

| termo_busca | motivo |
|---|---|
| "LR-000000" | código de reserva inexistente (conforme exemplo do PDF p. 10) |
| "LR-7D2X5Q" | código de uma reserva cancelada |
| "BR4827103" | passaporte de uma reserva cancelada |
| "LR-5DX4" | busca parcial pelo prefixo do código confirmado LR-5DX44R |
| "BR12345" | busca parcial pelo prefixo do passaporte confirmado BR1234567 |

**Cenário:** Exigência de preenchimento do campo antes de buscar reserva  
*Regra de origem: RF-33*  
**Quando** eu acesso **“Consultar minha reserva”** e aciono **“Buscar”** com o campo de passaporte ou código vazio  
**Então** o sistema deve exigir o preenchimento do campo antes de executar a consulta
