import { Page, Locator } from '@playwright/test'

export class FleetPage {
  readonly page: Page
  readonly screen: Locator
  readonly heading: Locator
  readonly roverList: Locator
  readonly roverTiles: Locator
  readonly roverModels: Locator
  readonly emptyMessage: Locator
  readonly restartLink: Locator

  constructor(page: Page) {
    this.page = page
    this.screen = page.getByTestId('select-rover-screen')
    this.heading = page.getByRole('heading', { name: 'Conheça nossa frota' })
    this.roverList = page.getByTestId('rover-list')
    this.roverTiles = page.getByTestId('rover-tile')
    this.roverModels = page.getByTestId('rover-model')
    this.emptyMessage = page.getByTestId('rover-list-empty')
    this.restartLink = page.getByTestId('restart-link')
  }

  async go() {
    await this.page.goto('/rovers')
  }

  roverTileByCode(code: string): Locator {
    return this.page.locator(`[data-testid="rover-tile"][data-rover-code="${code.toUpperCase()}"]`)
  }

  roverTileByModel(model: string): Locator {
    return this.roverTiles.filter({ has: this.page.getByRole('heading', { name: model, exact: true }) })
  }

  async selectRoverByCode(code: string) {
    await this.roverTileByCode(code).click()
  }

  async selectRoverByModel(model: string) {
    await this.roverTileByModel(model).click()
  }
}
