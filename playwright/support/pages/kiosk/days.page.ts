import { Page, Locator } from '@playwright/test'
import { DaysCount } from '../../types'

export class DaysPage {
  readonly page: Page
  readonly screen: Locator
  readonly roverModel: Locator
  readonly roverDescription: Locator
  readonly roverDailyRate: Locator
  readonly specSeats: Locator
  readonly specRange: Locator
  readonly specCabin: Locator
  readonly specSpeed: Locator
  readonly orderBreakdown: Locator
  readonly orderTotal: Locator
  readonly backLink: Locator
  readonly continueLink: Locator
  readonly unavailableScreen: Locator
  readonly notFoundScreen: Locator

  constructor(page: Page) {
    this.page = page
    this.screen = page.getByTestId('days-screen')
    this.roverModel = page.getByTestId('rover-model')
    this.roverDescription = page.getByTestId('rover-description')
    this.roverDailyRate = page.getByTestId('rover-daily-rate')
    this.specSeats = page.getByTestId('rover-spec-seats')
    this.specRange = page.getByTestId('rover-spec-range')
    this.specCabin = page.getByTestId('rover-spec-cabin')
    this.specSpeed = page.getByTestId('rover-spec-speed')
    this.orderBreakdown = page.getByTestId('order-breakdown')
    this.orderTotal = page.getByTestId('order-total')
    this.backLink = page.getByTestId('back-link')
    this.continueLink = page.getByTestId('continue-link')
    this.unavailableScreen = page.getByTestId('rover-unavailable-screen')
    this.notFoundScreen = page.getByTestId('rover-not-found-screen')
  }

  async go(roverCode: string, days?: DaysCount) {
    const query = days ? `?days=${days}` : ''
    await this.page.goto(`/rovers/${roverCode}${query}`)
  }

  daysOption(days: DaysCount): Locator {
    return this.page.getByTestId(`days-option-${days}`)
  }

  async selectDays(days: DaysCount) {
    await this.daysOption(days).click({ force: true })
  }

  async continue() {
    await this.continueLink.click()
  }

  async back() {
    await this.backLink.click()
  }
}
