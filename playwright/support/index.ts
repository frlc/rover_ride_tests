import { test as base, expect, Page } from '@playwright/test'

import { StartPage } from './pages/kiosk/start.page'
import { FleetPage } from './pages/kiosk/fleet.page'
import { DaysPage } from './pages/kiosk/days.page'
import { ReservationPage } from './pages/kiosk/reservation.page'
import { ReceiptPage } from './pages/kiosk/receipt.page'
import { LookupPage } from './pages/kiosk/lookup.page'
import { IdleDialog } from './pages/kiosk/idle.dialog'

const createApp = (page: Page) => ({
  kiosk: {
    startPage: new StartPage(page),
    fleetPage: new FleetPage(page),
    daysPage: new DaysPage(page),
    reservationPage: new ReservationPage(page),
    receiptPage: new ReceiptPage(page),
    lookupPage: new LookupPage(page),
    idleDialog: new IdleDialog(page),
  },
})

type App = ReturnType<typeof createApp>

export const test = base.extend<{ app: App }>({
  app: async ({ page }, use) => {
    await use(createApp(page))
  },
})

export { expect }
