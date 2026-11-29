import { Page, Locator } from '@playwright/test'

export class StartPage {
  readonly page: Page
  readonly screen: Locator
  readonly brandMark: Locator
  readonly slogan: Locator
  readonly badgeDays: Locator
  readonly startRentalLink: Locator
  readonly startLookupLink: Locator

  constructor(page: Page) {
    this.page = page
    this.screen = page.getByTestId('start-screen')
    this.brandMark = page.getByTestId('brand-mark')
    this.slogan = page.getByRole('heading', { name: /A Lua é grande demais para ir a pé\./i })
    this.badgeDays = page.getByText('De 1 a 3 diárias')
    this.startRentalLink = page.getByRole('link', { name: 'Quero alugar um Rover' })
    this.startLookupLink = page.getByRole('link', { name: 'Consultar minha reserva' })
  }

  async go() {
    await this.page.goto('/')
  }

  async startRental() {
    await this.startRentalLink.click()
  }

  async startLookup() {
    await this.startLookupLink.click()
  }
}
