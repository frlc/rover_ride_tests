import { Page, Locator } from '@playwright/test'

export class LookupPage {
  readonly page: Page
  readonly screen: Locator
  readonly heading: Locator
  readonly queryInput: Locator
  readonly queryError: Locator
  readonly searchButton: Locator
  readonly backLink: Locator
  readonly restartLink: Locator

  constructor(page: Page) {
    this.page = page
    this.screen = page.getByTestId('lookup-screen')
    this.heading = page.getByRole('heading', { name: /Encontre sua reserva/i })
    this.queryInput = page.getByLabel('Passaporte ou código da reserva')
    this.queryError = page.getByTestId('reservation-query-error')
    this.searchButton = page.getByRole('button', { name: 'Buscar' })
    this.backLink = page.getByTestId('back-link')
    this.restartLink = page.getByTestId('restart-link')
  }

  async go() {
    await this.page.goto('/lookup')
  }

  async search(query: string) {
    await this.queryInput.fill(query)
    await this.searchButton.click()
  }
}
