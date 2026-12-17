import { test, expect } from '../../support'
import { birthDateForAge, generateReservationCode } from '../../support/helpers'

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

  test('N02 - Um rover com reserva confirmada aparece como "Indisponível", sem preço e sem poder ser escolhido', { tag: '@N02' }, async ({ app, confirmedOrder }) => {
    // Act
    await app.kiosk.fleetPage.go()

    // Assert
    const tile = app.kiosk.fleetPage.roverTileByCode(confirmedOrder.rover.code)
    await expect(tile).toHaveAttribute('data-available', 'false')
    await expect(tile.getByTestId('rover-unavailable-badge')).toHaveText('Indisponível')
    await expect(tile.getByTestId('rover-daily-rate')).toHaveCount(0)
    await expect(tile).not.toHaveAttribute('href')
  })

  test.describe('N03 - Cálculo de diárias para o Vega S', () => {
    test.use({ roverCode: 'RVR-021' }) // Vega S (USD 52.00)

    test('N03 - O total para 1, 2 e 3 diárias, com 1 diária como escolha inicial', { tag: '@N03' }, async ({ app, availableRover }) => {
      // Arrange & Act
      await app.kiosk.daysPage.go(availableRover.code)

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
  })

  test.describe('N04 - Recibo completo para o Orion', () => {
    test.use({ roverCode: 'RVR-005' }) // Orion (USD 60.00)

    test('N04 - A reserva confirmada mostra o recibo completo, com o passaporte em maiúsculas e sem e-mail nem data de nascimento', { tag: '@N04' }, async ({ app, availableRover, customer }) => {
      // Arrange
      await app.kiosk.reservationPage.go(availableRover.code, 2)
      await expect(app.kiosk.reservationPage.summaryRoverModel).toHaveText('Orion')
      await expect(app.kiosk.reservationPage.summaryBreakdown).toHaveText('2 diárias × USD 60.00')
      await expect(app.kiosk.reservationPage.summaryTotal).toHaveText('USD 120.00')

      // Act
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
    })
  })

  test('N05 - Depois da reserva, o rover fica indisponível no catálogo', { tag: '@N05' }, async ({ app, availableRover, customer }) => {
    // Arrange
    await app.kiosk.reservationPage.go(availableRover.code, 1)

    // Act
    await app.kiosk.reservationPage.submitCustomer(customer)
    await expect(app.kiosk.receiptPage.title).toHaveText('Reserva confirmada!')

    await app.kiosk.receiptPage.finish()
    await app.kiosk.startPage.startRental()

    // Assert
    const tile = app.kiosk.fleetPage.roverTileByCode(availableRover.code)
    await expect(tile).toHaveAttribute('data-available', 'false')
    await expect(tile.getByTestId('rover-unavailable-badge')).toHaveText('Indisponível')
    await expect(tile.getByTestId('rover-daily-rate')).toHaveCount(0)
  })

  test('N06 - Idade mínima no limite: 18 anos completos hoje confirma; um dia a menos recusa', { tag: '@N06' }, async ({ app, availableRover, customer }) => {
    // Arrange
    const underAgeBirthDate = birthDateForAge(18, 'br', 1) // Completa 18 anos amanhã (1 dia a menos)
    const exact18BirthDate = birthDateForAge(18, 'br', 0)  // Completa 18 anos hoje

    await app.kiosk.reservationPage.go(availableRover.code, 1)

    // Act 1 - Um dia a menos que 18 anos recusa
    await app.kiosk.reservationPage.submitCustomer({
      ...customer,
      birthDate: underAgeBirthDate,
    })

    // Assert 1
    await expect(app.kiosk.reservationPage.birthDateError).toHaveText('O piloto precisa ter 18 anos ou mais.')
    await expect(app.kiosk.reservationPage.fullNameInput).toHaveValue(customer.fullName)

    // Act 2 - Corrige para 18 anos completos hoje e confirma
    await app.kiosk.reservationPage.birthDateInput.fill(exact18BirthDate)
    await app.kiosk.reservationPage.confirm()

    // Assert 2
    await expect(app.kiosk.receiptPage.title).toHaveText('Reserva confirmada!')
    await expect(app.kiosk.receiptPage.roverCode).toHaveText(availableRover.code)
  })

  test('N07 - Validação dos campos com valores-limite (nome 3 e 120, passaporte 5 e 30, e-mail inválido), sem perder os demais dados', { tag: '@N07' }, async ({ app, availableRover, secondAvailableRover, boundaryPassports }) => {
    // Arrange
    const validBirthDate = birthDateForAge(25, 'br')
    const validEmail = 'piloto.limite@lunar.com'

    await app.kiosk.reservationPage.go(availableRover.code, 1)

    // Act & Assert 1 - Abaixo do mínimo (nome 2 chars, passaporte 4 chars, e-mail inválido) -> recusa e mantém dados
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

    // Act & Assert 2 - Acima do máximo (nome 121 chars, passaporte 31 chars) -> recusa e mantém dados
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

    // Act & Assert 3 - Limites mínimos válidos (nome 3 chars, passaporte 5 chars) -> confirma
    await app.kiosk.reservationPage.submitCustomer({
      fullName: 'Ana',
      email: validEmail,
      passport: boundaryPassports.minPassport,
      birthDate: validBirthDate,
    })
    await expect(app.kiosk.receiptPage.title).toHaveText('Reserva confirmada!')

    // Act & Assert 4 - Limites máximos válidos (nome 120 chars, passaporte 30 chars) em outro rover livre -> confirma
    await app.kiosk.reservationPage.go(secondAvailableRover.code, 1)
    await app.kiosk.reservationPage.submitCustomer({
      fullName: 'A'.repeat(120),
      email: validEmail,
      passport: boundaryPassports.maxPassport,
      birthDate: validBirthDate,
    })
    await expect(app.kiosk.receiptPage.title).toHaveText('Reserva confirmada!')
  })

  test('N08 - Um passaporte com reserva confirmada é recusado, com mensagem e dados mantidos', { tag: '@N08' }, async ({ app, confirmedOrder, availableRover }) => {
    // Arrange
    await app.kiosk.reservationPage.go(availableRover.code, 1)

    // Act
    await app.kiosk.reservationPage.submitCustomer({
      fullName: 'Bruno Lima',
      email: 'bruno.lima@lunar.com',
      passport: confirmedOrder.customer.passport,
      birthDate: birthDateForAge(26, 'br'),
    })

    // Assert
    await expect(app.kiosk.reservationPage.orderError).toHaveText('Este passaporte já possui uma locação.')
    await expect(app.kiosk.reservationPage.fullNameInput).toHaveValue('Bruno Lima')
    await expect(app.kiosk.reservationPage.emailInput).toHaveValue('bruno.lima@lunar.com')
    await expect(app.kiosk.reservationPage.passportInput).toHaveValue(confirmedOrder.customer.passport)
  })

  test('N09 - O rover é reservado por outra pessoa enquanto o cliente preenche os dados: a confirmação é recusada', { tag: '@N09' }, async ({ app, availableRover, customer, seedOrder }) => {
    // Arrange - cliente abre a etapa Seus dados enquanto o rover está disponível e preenche seus dados
    await app.kiosk.reservationPage.go(availableRover.code, 1)
    await app.kiosk.reservationPage.fillCustomer(customer)

    // Outra pessoa confirma a reserva do mesmo rover antes do clique em Confirmar reserva
    await seedOrder({ rover: availableRover })

    // Act
    await app.kiosk.reservationPage.confirm()

    // Assert
    await expect(app.kiosk.reservationPage.orderError).toHaveText('Este rover está indisponível.')
    await expect(app.kiosk.reservationPage.fullNameInput).toHaveValue(customer.fullName)
    await expect(app.kiosk.reservationPage.emailInput).toHaveValue(customer.email)
    await expect(app.kiosk.reservationPage.passportInput).toHaveValue(customer.passport)
    await expect(app.kiosk.reservationPage.birthDateInput).toHaveValue(customer.birthDate)
  })

  test('N10 - A consulta encontra a reserva pelo código e pelo passaporte, ignorando maiúsculas e espaços nas pontas', { tag: '@N10' }, async ({ app, confirmedOrder }) => {
    // Arrange
    const { reservationCode } = confirmedOrder.order
    const { fullName, passport } = confirmedOrder.customer

    // Act & Assert 1 - Busca pelo código em minúsculas e com espaços nas pontas
    await app.kiosk.lookupPage.go()
    await app.kiosk.lookupPage.search(`  ${reservationCode.toLowerCase()}  `)

    await expect(app.kiosk.receiptPage.title).toHaveText('Sua reserva')
    await expect(app.kiosk.receiptPage.reservationCode).toHaveText(reservationCode)
    await expect(app.kiosk.receiptPage.customerPassport).toHaveText(passport)

    // Act & Assert 2 - Nova busca pelo passaporte em minúsculas e com espaços nas pontas
    await app.kiosk.receiptPage.startNewSearch()
    await app.kiosk.lookupPage.search(`  ${passport.toLowerCase()}  `)

    await expect(app.kiosk.receiptPage.title).toHaveText('Sua reserva')
    await expect(app.kiosk.receiptPage.reservationCode).toHaveText(reservationCode)
    await expect(app.kiosk.receiptPage.customerName).toHaveText(fullName)
    await expect(app.kiosk.receiptPage.customerPassport).toHaveText(passport)

    // Act & Assert 3 - Verifica que busca parcial pelo código dessa reserva ativa não retorna nada
    await app.kiosk.receiptPage.startNewSearch()
    await app.kiosk.lookupPage.search(reservationCode.slice(0, 6))
    await expect(app.kiosk.lookupPage.queryError).toHaveText('Nenhuma reserva encontrada')
  })

  test('N11 - A consulta não encontra reserva cancelada nem valor parcial: "Nenhuma reserva encontrada"', { tag: '@N11' }, async ({ app, cancelledOrder }) => {
    // Arrange
    const cancelledCode = cancelledOrder.order.reservationCode
    const cancelledPassport = cancelledOrder.customer.passport

    await app.kiosk.lookupPage.go()

    // Act & Assert 1 - Código de reserva cancelada
    await app.kiosk.lookupPage.search(cancelledCode)
    await expect(app.kiosk.lookupPage.queryError).toHaveText('Nenhuma reserva encontrada')

    // Act & Assert 2 - Passaporte de reserva cancelada
    await app.kiosk.lookupPage.search(cancelledPassport)
    await expect(app.kiosk.lookupPage.queryError).toHaveText('Nenhuma reserva encontrada')

    // Act & Assert 3 - Valor parcial de código (ex: LR-5DX)
    await app.kiosk.lookupPage.search(cancelledCode.slice(0, 6))
    await expect(app.kiosk.lookupPage.queryError).toHaveText('Nenhuma reserva encontrada')

    // Act & Assert 4 - Valor parcial de passaporte (ex: BR123)
    await app.kiosk.lookupPage.search(cancelledPassport.slice(0, 5))
    await expect(app.kiosk.lookupPage.queryError).toHaveText('Nenhuma reserva encontrada')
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

  test('B2 - O recibo volta sozinho ao início depois de 60 s', { tag: '@B2' }, async ({ app, page, confirmedOrder }) => {
    // Arrange - instala o controle de relógio e abre uma reserva no recibo via consulta
    await page.clock.install()
    await app.kiosk.lookupPage.go()
    await app.kiosk.lookupPage.search(confirmedOrder.order.reservationCode)
    await expect(app.kiosk.receiptPage.title).toHaveText('Sua reserva')
    await expect(app.kiosk.receiptPage.countdown).toHaveText('60 s')

    // Act - avança 60 segundos do relógio do recibo (1s por tick do setTimeout)
    for (let i = 0; i < 60; i++) {
      await page.clock.runFor(1_000)
    }

    // Assert - o Kiosk encerra o recibo e volta sozinho à tela inicial
    await expect(app.kiosk.startPage.screen).toBeVisible()
    await expect(app.kiosk.startPage.slogan).toBeVisible()
  })

  test('B3 - Quando o termo da consulta corresponde a um código de reserva e a um passaporte, o código tem prioridade', { tag: '@B3' }, async ({ app, seedOrder }) => {
    // Arrange - Termo compartilhado no formato LR-XXXXXX (válido tanto como reservation_code quanto como passaporte de 9 chars)
    const sharedTerm = generateReservationCode()

    // Reserva 1: cujo reservation_code é igual a sharedTerm
    const orderByCode = await seedOrder({
      reservationCode: sharedTerm,
      customer: { fullName: 'Piloto Prioridade Codigo' },
    })

    // Reserva 2: cujo customer_passport é igual a sharedTerm
    await seedOrder({
      customer: {
        fullName: 'Piloto Com Passaporte Colidente',
        passport: sharedTerm,
      },
      daysCount: 2,
    })

    // Act - pesquisa pelo termo que corresponde ao código da Reserva 1 e ao passaporte da Reserva 2
    await app.kiosk.lookupPage.go()
    await app.kiosk.lookupPage.search(sharedTerm)

    // Assert - deve exibir a Reserva 1 (prioridade para o código da reserva)
    await expect(app.kiosk.receiptPage.title).toHaveText('Sua reserva')
    await expect(app.kiosk.receiptPage.reservationCode).toHaveText(sharedTerm)
    await expect(app.kiosk.receiptPage.customerName).toHaveText(orderByCode.customer.fullName)
    await expect(app.kiosk.receiptPage.customerPassport).toHaveText(orderByCode.customer.passport)
  })
})
