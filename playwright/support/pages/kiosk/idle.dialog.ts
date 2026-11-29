import { Page, Locator } from '@playwright/test'

export class IdleDialog {
  readonly page: Page
  readonly dialog: Locator
  readonly heading: Locator
  readonly countdown: Locator
  readonly continueButton: Locator
  readonly restartButton: Locator

  constructor(page: Page) {
    this.page = page
    this.dialog = page.getByTestId('idle-dialog')
    this.heading = page.getByRole('heading', { name: 'Ainda está aí?' })
    this.countdown = page.getByTestId('idle-countdown')
    this.continueButton = page.getByTestId('idle-continue-button')
    this.restartButton = page.getByTestId('idle-restart-button')
  }

  async continueSession() {
    await this.continueButton.click()
  }

  async restartSession() {
    await this.restartButton.click()
  }
}
