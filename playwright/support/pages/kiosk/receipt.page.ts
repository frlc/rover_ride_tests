import { Page, Locator } from '@playwright/test'

export class ReceiptPage {
  readonly page: Page
  readonly screen: Locator
  readonly title: Locator
  readonly receipt: Locator
  readonly createdAt: Locator
  readonly reservationCode: Locator
  readonly roverModel: Locator
  readonly roverCode: Locator
  readonly subtotal: Locator
  readonly total: Locator
  readonly customerName: Locator
  readonly customerPassport: Locator
  readonly countdown: Locator
  readonly finishLink: Locator
  readonly newSearchButton: Locator
  readonly restartLink: Locator

  constructor(page: Page) {
    this.page = page
    this.screen = page.getByTestId('receipt-screen')
    this.title = page.getByTestId('receipt-title')
    this.receipt = page.getByTestId('receipt')
    this.createdAt = page.getByTestId('receipt-created-at')
    this.reservationCode = page.getByTestId('reservation-code')
    this.roverModel = page.getByTestId('receipt-rover-model')
    this.roverCode = page.getByTestId('receipt-rover-code')
    this.subtotal = page.getByTestId('receipt-subtotal')
    this.total = page.getByTestId('receipt-total')
    this.customerName = page.getByTestId('receipt-customer-name')
    this.customerPassport = page.getByTestId('receipt-customer-passport')
    this.countdown = page.getByTestId('receipt-countdown')
    this.finishLink = page.getByTestId('finish-link')
    this.newSearchButton = page.getByTestId('new-search-button')
    this.restartLink = page.getByTestId('restart-link')
  }

  async finish() {
    await this.finishLink.click()
  }

  async startNewSearch() {
    await this.newSearchButton.click()
  }
}
