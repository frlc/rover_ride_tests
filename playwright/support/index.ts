import { test as base, expect, Page } from '@playwright/test'
import { faker } from '@faker-js/faker'

import { StartPage } from './pages/kiosk/start.page'
import { FleetPage } from './pages/kiosk/fleet.page'
import { DaysPage } from './pages/kiosk/days.page'
import { ReservationPage } from './pages/kiosk/reservation.page'
import { ReceiptPage } from './pages/kiosk/receipt.page'
import { LookupPage } from './pages/kiosk/lookup.page'
import { IdleDialog } from './pages/kiosk/idle.dialog'

import {
  cleanAndInsertOrder,
  deleteOrderByCode,
  deleteOrdersByPassport,
  getAnyRover,
  getAvailableRover,
} from './db'
import {
  birthDateForAge,
  buildCustomer,
  generateReservationCode,
} from './helpers'
import { CustomerInput, DaysCount, Order, OrderStatus, Rover } from './types'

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

export interface SeededOrder {
  order: Order
  rover: Rover
  customer: CustomerInput
}

export interface SeedOrderOptions {
  rover?: Rover
  customer?: Partial<CustomerInput>
  reservationCode?: string
  daysCount?: DaysCount
  status?: OrderStatus
}

export interface BoundaryPassports {
  minPassport: string
  maxPassport: string
}

type KioskFixtures = {
  app: App
  roverCode: string | undefined
  acquireRover: (preferredCode?: string) => Promise<Rover>
  availableRover: Rover
  secondAvailableRover: Rover
  customer: CustomerInput
  boundaryPassports: BoundaryPassports
  seedOrder: (options?: SeedOrderOptions) => Promise<SeededOrder>
  confirmedOrder: SeededOrder
  cancelledOrder: SeededOrder
}

async function runCleanup(label: string, action: () => Promise<void>) {
  try {
    await action()
  } catch (error) {
    console.warn(`[fixture-cleanup] Falha ao limpar ${label}:`, error)
  }
}

export const test = base.extend<KioskFixtures>({
  app: async ({ page }, use) => {
    await use(createApp(page))
  },

  roverCode: [undefined, { option: true }],

  acquireRover: async ({}, use) => {
    const allocatedIds: string[] = []
    let queue: Promise<unknown> = Promise.resolve()

    const acquire = (preferredCode?: string): Promise<Rover> => {
      const task = queue.then(async () => {
        const rover = await getAvailableRover(preferredCode, allocatedIds)
        allocatedIds.push(rover.id!)
        return rover
      })
      queue = task.catch(() => undefined)
      return task
    }

    await use(acquire)
  },

  availableRover: async ({ acquireRover, roverCode }, use) => {
    const rover = await acquireRover(roverCode)
    await use(rover)
  },

  secondAvailableRover: async ({ acquireRover }, use) => {
    const rover = await acquireRover()
    await use(rover)
  },

  customer: async ({}, use) => {
    const generated = buildCustomer()
    await deleteOrdersByPassport(generated.passport)

    try {
      await use(generated)
    } finally {
      await runCleanup(`passaporte ${generated.passport}`, () =>
        deleteOrdersByPassport(generated.passport)
      )
    }
  },

  boundaryPassports: async ({}, use) => {
    const minPassport = faker.string.alphanumeric({ length: 5, casing: 'upper' })
    const maxPassport = faker.string.alphanumeric({ length: 30, casing: 'upper' })

    await deleteOrdersByPassport(minPassport)
    await deleteOrdersByPassport(maxPassport)

    try {
      await use({ minPassport, maxPassport })
    } finally {
      await runCleanup(`passaporte mínimo ${minPassport}`, () =>
        deleteOrdersByPassport(minPassport)
      )
      await runCleanup(`passaporte máximo ${maxPassport}`, () =>
        deleteOrdersByPassport(maxPassport)
      )
    }
  },

  seedOrder: async ({ acquireRover }, use) => {
    const trackedOrders: Array<{ reservationCode: string; passport: string }> = []

    const create = async (options: SeedOrderOptions = {}): Promise<SeededOrder> => {
      const status = options.status ?? 'confirmed'
      const rover =
        options.rover ??
        (status === 'cancelled' ? await getAnyRover() : await acquireRover())

      const customer = buildCustomer(options.customer)
      const reservationCode = options.reservationCode ?? generateReservationCode()
      const daysCount = options.daysCount ?? 1

      const order: Order = {
        reservationCode,
        roverId: rover.id!,
        customerName: customer.fullName,
        customerEmail: customer.email,
        customerPassport: customer.passport,
        customerBirthDate: birthDateForAge(28, 'iso'),
        daysCount,
        dailyRate: rover.dailyRate,
        totalAmount: rover.dailyRate * daysCount,
        status,
      }

      // Registra antes de inserir para garantir limpeza mesmo se houver falha parcial.
      trackedOrders.push({ reservationCode, passport: customer.passport })
      await cleanAndInsertOrder(order)

      return { order, rover, customer }
    }

    try {
      await use(create)
    } finally {
      for (const { reservationCode, passport } of [...trackedOrders].reverse()) {
        await runCleanup(`reserva ${reservationCode}`, () =>
          deleteOrderByCode(reservationCode)
        )
        await runCleanup(`passaporte ${passport}`, () =>
          deleteOrdersByPassport(passport)
        )
      }
    }
  },

  confirmedOrder: async ({ seedOrder }, use) => {
    const seeded = await seedOrder({ status: 'confirmed' })
    await use(seeded)
  },

  cancelledOrder: async ({ seedOrder }, use) => {
    const seeded = await seedOrder({ status: 'cancelled' })
    await use(seeded)
  },
})

export { expect }
