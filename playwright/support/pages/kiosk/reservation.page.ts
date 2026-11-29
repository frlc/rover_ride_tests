import { Page, Locator } from '@playwright/test'
import { CustomerInput, DaysCount } from '../../types'

export class ReservationPage {
  readonly page: Page
  readonly screen: Locator
  readonly heading: Locator
  readonly orderSummary: Locator
  readonly summaryRoverModel: Locator
  readonly summaryBreakdown: Locator
  readonly summaryTotal: Locator
  readonly fullNameInput: Locator
  readonly emailInput: Locator
  readonly passportInput: Locator
  readonly birthDateInput: Locator
  readonly fullNameError: Locator
  readonly emailError: Locator
  readonly passportError: Locator
  readonly birthDateError: Locator
  readonly orderError: Locator
  readonly backLink: Locator
  readonly confirmButton: Locator
  readonly restartLink: Locator

  constructor(page: Page) {
    this.page = page
    this.screen = page.getByTestId('customer-screen')
    this.heading = page.getByRole('heading', { name: 'Seus dados' })
    this.orderSummary = page.getByTestId('order-summary')
    this.summaryRoverModel = this.orderSummary.getByTestId('rover-model')
    this.summaryBreakdown = this.orderSummary.getByTestId('order-breakdown')
    this.summaryTotal = this.orderSummary.getByTestId('order-total')
    this.fullNameInput = page.getByLabel('Nome completo')
    this.emailInput = page.getByLabel('E-mail')
    this.passportInput = page.getByLabel('Passaporte')
    this.birthDateInput = page.getByLabel('Data de nascimento')
    this.fullNameError = page.getByTestId('customer-name-error')
    this.emailError = page.getByTestId('customer-email-error')
    this.passportError = page.getByTestId('customer-passport-error')
    this.birthDateError = page.getByTestId('customer-birth-date-error')
    this.orderError = page.getByTestId('order-error')
    this.backLink = page.getByTestId('back-link')
    this.confirmButton = page.getByRole('button', { name: 'Confirmar reserva' })
    this.restartLink = page.getByTestId('restart-link')
  }

  async go(roverCode: string, days: DaysCount = 1) {
    await this.page.goto(`/reservation/${roverCode}?days=${days}`)
  }

  async fillCustomer(customer: CustomerInput) {
    await this.fullNameInput.fill(customer.fullName)
    await this.emailInput.fill(customer.email)
    await this.passportInput.fill(customer.passport)
    await this.birthDateInput.fill(customer.birthDate)
  }

  async submitCustomer(customer: CustomerInput) {
    await this.fillCustomer(customer)
    await this.confirmButton.click()
  }

  async confirm() {
    await this.confirmButton.click()
  }

  async back() {
    await this.backLink.click()
  }
}
