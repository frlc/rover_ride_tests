import { test, expect } from '../../support'

import { Order } from '../../support/types'
import {
  getRoverByCode,
  freeRoverByCode,
  deleteOrdersByPassport,
  cleanAndInsertOrder,
  insertOrder,
  deleteOrderByCode,
} from '../../support/db'
import {
  birthDateForAge,
  buildCustomer,
  generateReservationCode,
} from '../../support/helpers'

test.describe('Kiosk - Escopo de Automação (N01 a N12)', () => {
  test('N01 - O catálogo mostra os 10 rovers em ordem crescente de diária', { tag: '@N01' }, async ({ app }) => {
    // Arrange & Act
    await app.kiosk.startPage.go()
    await app.kiosk.startPage.startRental()

    // Assert
    await expect(app.kiosk.fleetPage.roverTiles).toHaveCount(10)
    await expect(app.kiosk.fleetPage.roverModels).toHaveText([
      'Tycho XR',
      'Vega S',
      'Pulsar RS',
      'Artemis One',
      'Orion',
      'Halo',
      'Meteor GT',
      'Umbra',
      'Selene LX',
      'Atlas XL',
    ])
  })

  test('N02 - Um rover com reserva confirmada aparece como "Indisponível", sem preço e sem poder ser escolhido', { tag: '@N02' }, async ({ app }) => {
    // Arrange
    const rover = await freeRoverByCode('RVR-001')
    const customer = buildCustomer()
    const reservationCode = generateReservationCode()

    const order: Order = {
      reservationCode,
      roverId: rover.id!,
      customerName: customer.fullName,
      customerEmail: customer.email,
      customerPassport: customer.passport,
      customerBirthDate: birthDateForAge(25, 'iso'),
      daysCount: 1,
      dailyRate: rover.dailyRate,
      totalAmount: rover.dailyRate,
      status: 'confirmed',
    }

    await cleanAndInsertOrder(order)

    try {
      // Act
      await app.kiosk.fleetPage.go()

      // Assert
      const tile = app.kiosk.fleetPage.roverTileByCode('RVR-001')
      await expect(tile).toHaveAttribute('data-available', 'false')
      await expect(tile.getByTestId('rover-unavailable-badge')).toHaveText('Indisponível')
      await expect(tile.getByTestId('rover-daily-rate')).toHaveCount(0)
      await expect(tile).not.toHaveAttribute('href')
    } finally {
      await deleteOrderByCode(reservationCode)
    }
  })

  test('N03 - O total para 1, 2 e 3 diárias, com 1 diária como escolha inicial', { tag: '@N03' }, async ({ app }) => {
    // Arrange
    const rover = await freeRoverByCode('RVR-021') // Vega S (USD 52.00)

    // Act
    await app.kiosk.daysPage.go(rover.code)

    // Assert - 1 diária como escolha inicial
    await expect(app.kiosk.daysPage.daysOption(1)).toBeChecked()
    await expect(app.kiosk.daysPage.orderBreakdown).toHaveText('USD 52.00 × 1 diária')
    await expect(app.kiosk.daysPage.orderTotal).toHaveText('USD 52.00')

    // Act & Assert - 2 diárias
    await app.kiosk.daysPage.selectDays(2)
    await expect(app.kiosk.daysPage.daysOption(2)).toBeChecked()
    await expect(app.kiosk.daysPage.orderBreakdown).toHaveText('USD 52.00 × 2 diárias')
    await expect(app.kiosk.daysPage.orderTotal).toHaveText('USD 104.00')

    // Act & Assert - 3 diárias
    await app.kiosk.daysPage.selectDays(3)
    await expect(app.kiosk.daysPage.daysOption(3)).toBeChecked()
    await expect(app.kiosk.daysPage.orderBreakdown).toHaveText('USD 52.00 × 3 diárias')
    await expect(app.kiosk.daysPage.orderTotal).toHaveText('USD 156.00')
  })

  test('N04 - A reserva confirmada mostra o recibo completo, com o passaporte em maiúsculas e sem e-mail nem data de nascimento', { tag: '@N04' }, async ({ app }) => {
    // Arrange
    const rover = await freeRoverByCode('RVR-005') // Orion (USD 60.00)
    const customer = buildCustomer({
      birthDate: birthDateForAge(28, 'br'),
    })
    await deleteOrdersByPassport(customer.passport)

    try {
      // Act
      await app.kiosk.reservationPage.go(rover.code, 2)
      await expect(app.kiosk.reservationPage.summaryRoverModel).toHaveText('Orion')
      await expect(app.kiosk.reservationPage.summaryBreakdown).toHaveText('2 diárias × USD 60.00')
      await expect(app.kiosk.reservationPage.summaryTotal).toHaveText('USD 120.00')

      await app.kiosk.reservationPage.submitCustomer({
        ...customer,
        passport: customer.passport.toLowerCase(),
      })

      // Assert
      await expect(app.kiosk.receiptPage.title).toHaveText('Reserva confirmada!')
      await expect(app.kiosk.receiptPage.createdAt).toHaveText(/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/)
      await expect(app.kiosk.receiptPage.reservationCode).toHaveText(/^LR-[A-Z0-9]{6}$/)
      await expect(app.kiosk.receiptPage.roverModel).toHaveText('Orion')
      await expect(app.kiosk.receiptPage.roverCode).toHaveText('RVR-005')
      await expect(app.kiosk.receiptPage.subtotal).toHaveText('USD 120.00')
      await expect(app.kiosk.receiptPage.total).toHaveText('USD 120.00')
      await expect(app.kiosk.receiptPage.receipt).toContainText('2 diárias × USD 60.00')
      await expect(app.kiosk.receiptPage.receipt).toContainText('Pagamento na retirada')
      await expect(app.kiosk.receiptPage.receipt).toContainText('Apresente este código na retirada.')
      await expect(app.kiosk.receiptPage.customerName).toHaveText(customer.fullName)
      await expect(app.kiosk.receiptPage.customerPassport).toHaveText(customer.passport.toUpperCase())
      await expect(app.kiosk.receiptPage.receipt).not.toContainText(customer.email)
      await expect(app.kiosk.receiptPage.receipt).not.toContainText(customer.birthDate)
    } finally {
      await deleteOrdersByPassport(customer.passport)
      await freeRoverByCode('RVR-005')
    }
  })

  test('N05 - Depois da reserva, o rover fica indisponível no catálogo', { tag: '@N05' }, async ({ app }) => {
    // Arrange
    const rover = await freeRoverByCode('RVR-020') // Pulsar RS (USD 54.00)
    const customer = buildCustomer()
    await deleteOrdersByPassport(customer.passport)

    try {
      // Act
      await app.kiosk.reservationPage.go(rover.code, 1)
      await app.kiosk.reservationPage.submitCustomer(customer)
      await expect(app.kiosk.receiptPage.title).toHaveText('Reserva confirmada!')

      await app.kiosk.receiptPage.finish()
      await app.kiosk.startPage.startRental()

      // Assert
      const tile = app.kiosk.fleetPage.roverTileByCode('RVR-020')
      await expect(tile).toHaveAttribute('data-available', 'false')
      await expect(tile.getByTestId('rover-unavailable-badge')).toHaveText('Indisponível')
      await expect(tile.getByTestId('rover-daily-rate')).toHaveCount(0)
    } finally {
      await deleteOrdersByPassport(customer.passport)
      await freeRoverByCode('RVR-020')
    }
  })

  test('N06 - Idade mínima no limite: 18 anos completos hoje confirma; um dia a menos recusa', { tag: '@N06' }, async ({ app }) => {
    // Arrange
    const rover = await freeRoverByCode('RVR-011') // Artemis One (USD 56.00)
    const underAgeBirthDate = birthDateForAge(18, 'br', 1) // Completa 18 anos amanhã (1 dia a menos)
    const exact18BirthDate = birthDateForAge(18, 'br', 0)  // Completa 18 anos hoje
    const customer = buildCustomer({
      birthDate: underAgeBirthDate,
    })
    await deleteOrdersByPassport(customer.passport)

    try {
      // Act 1 - Um dia a menos que 18 anos recusa
      await app.kiosk.reservationPage.go(rover.code, 1)
      await app.kiosk.reservationPage.submitCustomer(customer)

      // Assert 1
      await expect(app.kiosk.reservationPage.birthDateError).toHaveText('O piloto precisa ter 18 anos ou mais.')
      await expect(app.kiosk.reservationPage.fullNameInput).toHaveValue(customer.fullName)

      // Act 2 - Corrige para 18 anos completos hoje e confirma
      await app.kiosk.reservationPage.birthDateInput.fill(exact18BirthDate)
      await app.kiosk.reservationPage.confirm()

      // Assert 2
      await expect(app.kiosk.receiptPage.title).toHaveText('Reserva confirmada!')
      await expect(app.kiosk.receiptPage.roverCode).toHaveText('RVR-011')
    } finally {
      await deleteOrdersByPassport(customer.passport)
      await freeRoverByCode('RVR-011')
    }
  })

  test('N07 - Validação dos campos com valores-limite (nome 3 e 120, passaporte 5 e 30, e-mail inválido), sem perder os demais dados', { tag: '@N07' }, async ({ app }) => {
    // Arrange
    const rover = await freeRoverByCode('RVR-012') // Halo (USD 62.00)
    const validBirthDate = birthDateForAge(25, 'br')
    const validEmail = 'piloto.limite@lunar.com'
    const minPassport = 'BR123' // 5 caracteres
    const maxPassport = `BR${'9'.repeat(28)}` // 30 caracteres
    await deleteOrdersByPassport(minPassport)
    await deleteOrdersByPassport(maxPassport)

    try {
      await app.kiosk.reservationPage.go(rover.code, 1)

      // 1) Abaixo do mínimo (nome 2 chars, passaporte 4 chars, e-mail inválido) -> recusa e mantém dados
      await app.kiosk.reservationPage.submitCustomer({
        fullName: 'Al',
        email: 'email-invalido',
        passport: 'BR12',
        birthDate: validBirthDate,
      })

      await expect(app.kiosk.reservationPage.fullNameError).toHaveText('O nome deve ter pelo menos 3 caracteres')
      await expect(app.kiosk.reservationPage.emailError).toHaveText('Informe um e-mail válido')
      await expect(app.kiosk.reservationPage.passportError).toHaveText('O passaporte deve ter pelo menos 5 caracteres')
      await expect(app.kiosk.reservationPage.fullNameInput).toHaveValue('Al')
      await expect(app.kiosk.reservationPage.emailInput).toHaveValue('email-invalido')
      await expect(app.kiosk.reservationPage.passportInput).toHaveValue('BR12')
      await expect(app.kiosk.reservationPage.birthDateInput).toHaveValue(validBirthDate)

      // 2) Acima do máximo (nome 121 chars, passaporte 31 chars) -> recusa e mantém dados
      const name121 = 'A'.repeat(121)
      const passport31 = 'P'.repeat(31)
      await app.kiosk.reservationPage.submitCustomer({
        fullName: name121,
        email: validEmail,
        passport: passport31,
        birthDate: validBirthDate,
      })

      await expect(app.kiosk.reservationPage.fullNameError).toHaveText('O nome deve ter no máximo 120 caracteres')
      await expect(app.kiosk.reservationPage.passportError).toHaveText('O passaporte deve ter no máximo 30 caracteres')
      await expect(app.kiosk.reservationPage.fullNameInput).toHaveValue(name121)
      await expect(app.kiosk.reservationPage.emailInput).toHaveValue(validEmail)
      await expect(app.kiosk.reservationPage.passportInput).toHaveValue(passport31)
      await expect(app.kiosk.reservationPage.birthDateInput).toHaveValue(validBirthDate)

      // 3) Limites mínimos válidos (nome 3 chars, passaporte 5 chars) -> confirma
      await app.kiosk.reservationPage.submitCustomer({
        fullName: 'Ana',
        email: validEmail,
        passport: minPassport,
        birthDate: validBirthDate,
      })
      await expect(app.kiosk.receiptPage.title).toHaveText('Reserva confirmada!')

      // Libera rover para validar o limite máximo válido (nome 120 chars, passaporte 30 chars)
      await freeRoverByCode('RVR-012')
      await app.kiosk.reservationPage.go(rover.code, 1)

      await app.kiosk.reservationPage.submitCustomer({
        fullName: 'A'.repeat(120),
        email: validEmail,
        passport: maxPassport,
        birthDate: validBirthDate,
      })
      await expect(app.kiosk.receiptPage.title).toHaveText('Reserva confirmada!')
    } finally {
      await deleteOrdersByPassport(minPassport)
      await deleteOrdersByPassport(maxPassport)
      await freeRoverByCode('RVR-012')
    }
  })

  test('N08 - Um passaporte com reserva confirmada é recusado, com mensagem e dados mantidos', { tag: '@N08' }, async ({ app }) => {
    // Arrange - RVR-013 (Umbra) possui reserva ativa para o passaporte, e cliente tenta reservar RVR-006 (Selene LX)
    const occupiedRover = await freeRoverByCode('RVR-013')
    const targetRover = await freeRoverByCode('RVR-006')
    const existingCustomer = buildCustomer()
    const reservationCode = generateReservationCode()

    const activeOrder: Order = {
      reservationCode,
      roverId: occupiedRover.id!,
      customerName: existingCustomer.fullName,
      customerEmail: existingCustomer.email,
      customerPassport: existingCustomer.passport,
      customerBirthDate: birthDateForAge(30, 'iso'),
      daysCount: 1,
      dailyRate: occupiedRover.dailyRate,
      totalAmount: occupiedRover.dailyRate,
      status: 'confirmed',
    }

    await cleanAndInsertOrder(activeOrder)

    try {
      // Act
      await app.kiosk.reservationPage.go(targetRover.code, 1)
      await app.kiosk.reservationPage.submitCustomer({
        fullName: 'Bruno Lima',
        email: 'bruno.lima@lunar.com',
        passport: existingCustomer.passport,
        birthDate: birthDateForAge(26, 'br'),
      })

      // Assert
      await expect(app.kiosk.reservationPage.orderError).toHaveText('Este passaporte já possui uma locação.')
      await expect(app.kiosk.reservationPage.fullNameInput).toHaveValue('Bruno Lima')
      await expect(app.kiosk.reservationPage.emailInput).toHaveValue('bruno.lima@lunar.com')
      await expect(app.kiosk.reservationPage.passportInput).toHaveValue(existingCustomer.passport)
    } finally {
      await deleteOrderByCode(reservationCode)
      await freeRoverByCode('RVR-013')
      await freeRoverByCode('RVR-006')
    }
  })

  test('N09 - O rover é reservado por outra pessoa enquanto o cliente preenche os dados: a confirmação é recusada', { tag: '@N09' }, async ({ app }) => {
    // Arrange
    const rover = await freeRoverByCode('RVR-014') // Atlas XL (USD 70.00)
    const myCustomer = buildCustomer()
    const otherCustomer = buildCustomer()
    const concurrentCode = generateReservationCode()
    await deleteOrdersByPassport(myCustomer.passport)

    try {
      // Cliente abre a etapa Seus dados enquanto o rover está disponível e preenche seus dados
      await app.kiosk.reservationPage.go(rover.code, 1)
      await app.kiosk.reservationPage.fillCustomer(myCustomer)

      // Outra pessoa confirma a reserva do mesmo rover antes do clique em Confirmar reserva
      await cleanAndInsertOrder({
        reservationCode: concurrentCode,
        roverId: rover.id!,
        customerName: otherCustomer.fullName,
        customerEmail: otherCustomer.email,
        customerPassport: otherCustomer.passport,
        customerBirthDate: birthDateForAge(29, 'iso'),
        daysCount: 1,
        dailyRate: rover.dailyRate,
        totalAmount: rover.dailyRate,
        status: 'confirmed',
      })

      // Act
      await app.kiosk.reservationPage.confirm()

      // Assert
      await expect(app.kiosk.reservationPage.orderError).toHaveText('Este rover está indisponível.')
      await expect(app.kiosk.reservationPage.fullNameInput).toHaveValue(myCustomer.fullName)
      await expect(app.kiosk.reservationPage.emailInput).toHaveValue(myCustomer.email)
      await expect(app.kiosk.reservationPage.passportInput).toHaveValue(myCustomer.passport)
      await expect(app.kiosk.reservationPage.birthDateInput).toHaveValue(myCustomer.birthDate)
    } finally {
      await deleteOrderByCode(concurrentCode)
      await deleteOrdersByPassport(myCustomer.passport)
      await freeRoverByCode('RVR-014')
    }
  })

  test('N10 - A consulta encontra a reserva pelo código e pelo passaporte, ignorando maiúsculas e espaços nas pontas', { tag: '@N10' }, async ({ app }) => {
    // Arrange
    const rover = await freeRoverByCode('RVR-022') // Meteor GT (USD 64.00)
    const customer = buildCustomer()
    const reservationCode = generateReservationCode()

    const order: Order = {
      reservationCode,
      roverId: rover.id!,
      customerName: customer.fullName,
      customerEmail: customer.email,
      customerPassport: customer.passport,
      customerBirthDate: birthDateForAge(30, 'iso'),
      daysCount: 2,
      dailyRate: rover.dailyRate,
      totalAmount: rover.dailyRate * 2,
      status: 'confirmed',
    }

    await cleanAndInsertOrder(order)

    try {
      // Act & Assert 1 - Busca pelo código em minúsculas e com espaços nas pontas
      await app.kiosk.lookupPage.go()
      await app.kiosk.lookupPage.search(`  ${reservationCode.toLowerCase()}  `)

      await expect(app.kiosk.receiptPage.title).toHaveText('Sua reserva')
      await expect(app.kiosk.receiptPage.reservationCode).toHaveText(reservationCode)
      await expect(app.kiosk.receiptPage.customerPassport).toHaveText(customer.passport)

      // Act & Assert 2 - Nova busca pelo passaporte em minúsculas e com espaços nas pontas
      await app.kiosk.receiptPage.startNewSearch()
      await app.kiosk.lookupPage.search(`  ${customer.passport.toLowerCase()}  `)

      await expect(app.kiosk.receiptPage.title).toHaveText('Sua reserva')
      await expect(app.kiosk.receiptPage.reservationCode).toHaveText(reservationCode)
      await expect(app.kiosk.receiptPage.customerName).toHaveText(customer.fullName)
      await expect(app.kiosk.receiptPage.customerPassport).toHaveText(customer.passport)

      // Act & Assert 3 - Verifica que busca parcial pelo código ou passaporte dessa reserva ativa não retorna nada
      await app.kiosk.receiptPage.startNewSearch()
      await app.kiosk.lookupPage.search(reservationCode.slice(0, 6))
      await expect(app.kiosk.lookupPage.queryError).toHaveText('Nenhuma reserva encontrada')
    } finally {
      await deleteOrderByCode(reservationCode)
      await freeRoverByCode('RVR-022')
    }
  })

  test('N11 - A consulta não encontra reserva cancelada nem valor parcial: "Nenhuma reserva encontrada"', { tag: '@N11' }, async ({ app }) => {
    // Arrange
    const rover = await getRoverByCode('RVR-005')
    const cancelledCustomer = buildCustomer()
    const cancelledCode = generateReservationCode()

    // Semeia uma reserva cancelada (não ocupa o rover RVR-005 nem colide com reservas confirmadas)
    await deleteOrderByCode(cancelledCode)
    await deleteOrdersByPassport(cancelledCustomer.passport)
    await insertOrder({
      reservationCode: cancelledCode,
      roverId: rover.id!,
      customerName: cancelledCustomer.fullName,
      customerEmail: cancelledCustomer.email,
      customerPassport: cancelledCustomer.passport,
      customerBirthDate: birthDateForAge(27, 'iso'),
      daysCount: 1,
      dailyRate: rover.dailyRate,
      totalAmount: rover.dailyRate,
      status: 'cancelled',
    })

    try {
      await app.kiosk.lookupPage.go()

      // 1) Código de reserva cancelada
      await app.kiosk.lookupPage.search(cancelledCode)
      await expect(app.kiosk.lookupPage.queryError).toHaveText('Nenhuma reserva encontrada')

      // 2) Passaporte de reserva cancelada
      await app.kiosk.lookupPage.search(cancelledCustomer.passport)
      await expect(app.kiosk.lookupPage.queryError).toHaveText('Nenhuma reserva encontrada')

      // 3) Valor parcial de código (ex: LR-5DX)
      await app.kiosk.lookupPage.search(cancelledCode.slice(0, 6))
      await expect(app.kiosk.lookupPage.queryError).toHaveText('Nenhuma reserva encontrada')

      // 4) Valor parcial de passaporte (ex: BR123)
      await app.kiosk.lookupPage.search(cancelledCustomer.passport.slice(0, 5))
      await expect(app.kiosk.lookupPage.queryError).toHaveText('Nenhuma reserva encontrada')
    } finally {
      await deleteOrderByCode(cancelledCode)
    }
  })

  test('N12 - A consulta exige o campo preenchido', { tag: '@N12' }, async ({ app }) => {
    // Arrange
    await app.kiosk.lookupPage.go()

    // Act
    await app.kiosk.lookupPage.search('   ')

    // Assert
    await expect(app.kiosk.lookupPage.queryError).toHaveText('Informe o passaporte ou o código da reserva')
  })

  test('B1 - Depois de 75 s sem toque aparece "Ainda está aí?" e, sem resposta em 15 s, o Kiosk volta ao início', { tag: '@B1' }, async ({ app, page }) => {
    // Arrange - instala o controle de relógio do Playwright antes da navegação
    await page.clock.install()
    await app.kiosk.lookupPage.go()
    await app.kiosk.lookupPage.queryInput.fill('LR-TEST75')
    await expect(app.kiosk.idleDialog.dialog).toBeHidden()

    // Act 1 - avança 75 segundos sem toque
    await page.clock.runFor(75_000)

    // Assert 1 - aparece o diálogo "Ainda está aí?" com contagem de 15 s
    await expect(app.kiosk.idleDialog.dialog).toBeVisible()
    await expect(app.kiosk.idleDialog.heading).toHaveText('Ainda está aí?')
    await expect(app.kiosk.idleDialog.countdown).toHaveText('15 s')

    // Act 2 - avança os 15 segundos da contagem regressiva (1s por tick do setTimeout)
    for (let i = 0; i < 15; i++) {
      await page.clock.runFor(1_000)
    }

    // Assert 2 - o Kiosk volta automaticamente ao início
    await expect(app.kiosk.startPage.screen).toBeVisible()
    await expect(app.kiosk.startPage.slogan).toBeVisible()
  })

  test('B2 - O recibo volta sozinho ao início depois de 60 s', { tag: '@B2' }, async ({ app, page }) => {
    // Arrange - instala o controle de relógio e abre uma reserva no recibo via consulta
    await page.clock.install()
    const rover = await getRoverByCode('RVR-005')
    const customer = buildCustomer()
    const reservationCode = generateReservationCode()

    await deleteOrderByCode(reservationCode)
    await deleteOrdersByPassport(customer.passport)

    // Semeia uma reserva confirmada temporária usando rover livre ou busca via lookup
    const tempRover = await freeRoverByCode('RVR-013')
    await cleanAndInsertOrder({
      reservationCode,
      roverId: tempRover.id!,
      customerName: customer.fullName,
      customerEmail: customer.email,
      customerPassport: customer.passport,
      customerBirthDate: birthDateForAge(28, 'iso'),
      daysCount: 1,
      dailyRate: rover.dailyRate,
      totalAmount: rover.dailyRate,
      status: 'confirmed',
    })

    try {
      await app.kiosk.lookupPage.go()
      await app.kiosk.lookupPage.search(reservationCode)
      await expect(app.kiosk.receiptPage.title).toHaveText('Sua reserva')
      await expect(app.kiosk.receiptPage.countdown).toHaveText('60 s')

      // Act - avança 60 segundos do relógio do recibo (1s por tick do setTimeout)
      for (let i = 0; i < 60; i++) {
        await page.clock.runFor(1_000)
      }

      // Assert - o Kiosk encerra o recibo e volta sozinho à tela inicial
      await expect(app.kiosk.startPage.screen).toBeVisible()
      await expect(app.kiosk.startPage.slogan).toBeVisible()
    } finally {
      await deleteOrderByCode(reservationCode)
      await freeRoverByCode('RVR-013')
    }
  })

  test('B3 - Quando o termo da consulta corresponde a um código de reserva e a um passaporte, o código tem prioridade', { tag: '@B3' }, async ({ app }) => {
    // Arrange - Termo compartilhado no formato LR-XXXXXX (válido tanto como reservation_code quanto como passaporte de 9 chars)
    const sharedTerm = generateReservationCode()
    const secondCode = generateReservationCode()

    const customerByCode = buildCustomer({ fullName: 'Piloto Prioridade Codigo' })
    const customerByPassport = buildCustomer({
      fullName: 'Piloto Com Passaporte Colidente',
      passport: sharedTerm,
    })

    const roverA = await freeRoverByCode('RVR-001')
    const roverB = await freeRoverByCode('RVR-021')

    // Reserva 1: cujo reservation_code é igual a sharedTerm
    await cleanAndInsertOrder({
      reservationCode: sharedTerm,
      roverId: roverA.id!,
      customerName: customerByCode.fullName,
      customerEmail: customerByCode.email,
      customerPassport: customerByCode.passport,
      customerBirthDate: birthDateForAge(30, 'iso'),
      daysCount: 1,
      dailyRate: roverA.dailyRate,
      totalAmount: roverA.dailyRate,
      status: 'confirmed',
    })

    // Reserva 2: cujo customer_passport é igual a sharedTerm
    await cleanAndInsertOrder({
      reservationCode: secondCode,
      roverId: roverB.id!,
      customerName: customerByPassport.fullName,
      customerEmail: customerByPassport.email,
      customerPassport: sharedTerm,
      customerBirthDate: birthDateForAge(32, 'iso'),
      daysCount: 2,
      dailyRate: roverB.dailyRate,
      totalAmount: roverB.dailyRate * 2,
      status: 'confirmed',
    })

    try {
      // Act - pesquisa pelo termo que corresponde ao código da Reserva 1 e ao passaporte da Reserva 2
      await app.kiosk.lookupPage.go()
      await app.kiosk.lookupPage.search(sharedTerm)

      // Assert - deve exibir a Reserva 1 (prioridade para o código da reserva)
      await expect(app.kiosk.receiptPage.title).toHaveText('Sua reserva')
      await expect(app.kiosk.receiptPage.reservationCode).toHaveText(sharedTerm)
      await expect(app.kiosk.receiptPage.customerName).toHaveText(customerByCode.fullName)
      await expect(app.kiosk.receiptPage.customerPassport).toHaveText(customerByCode.passport)
    } finally {
      await deleteOrderByCode(sharedTerm)
      await deleteOrderByCode(secondCode)
      await freeRoverByCode('RVR-001')
      await freeRoverByCode('RVR-021')
    }
  })
})
