import 'dotenv/config'
import { Pool } from 'pg'
import { Kysely, PostgresDialect, CamelCasePlugin } from 'kysely'

import { Rover, Order } from './types'

interface Database {
  rovers: Rover
  orders: Order
}

const connectionString = process.env.DATABASE_URL
if (!connectionString) throw new Error('Defina DATABASE_URL (veja .env.example).')

const dialect = new PostgresDialect({
  pool: new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
  }),
})

export const db = new Kysely<Database>({
  dialect,
  plugins: [new CamelCasePlugin()],
})

// ---- rovers ----

export async function getRoverByCode(code: string): Promise<Rover> {
  const rover = await db
    .selectFrom('rovers')
    .selectAll()
    .where('code', '=', code.toUpperCase())
    .executeTakeFirst()

  if (!rover) {
    throw new Error(`Rover com código "${code}" não encontrado no banco.`)
  }

  return {
    ...rover,
    dailyRate: Number(rover.dailyRate),
  }
}

export async function updateRoverDailyRate(code: string, dailyRate: number) {
  await db
    .updateTable('rovers')
    .set({ dailyRate })
    .where('code', '=', code.toUpperCase())
    .execute()
}

export async function insertRover(rover: Rover) {
  await db
    .insertInto('rovers')
    .values(rover)
    .execute()
}

export async function deleteRoverByCode(code: string) {
  const existing = await db
    .selectFrom('rovers')
    .select('id')
    .where('code', '=', code.toUpperCase())
    .executeTakeFirst()

  if (existing?.id) {
    await db
      .deleteFrom('orders')
      .where('roverId', '=', existing.id)
      .execute()

    await db
      .deleteFrom('rovers')
      .where('id', '=', existing.id)
      .execute()
  }
}

export async function cleanAndInsertRover(rover: Rover) {
  await deleteRoverByCode(rover.code)
  await insertRover(rover)
}

export async function freeRoverByCode(code: string) {
  const rover = await getRoverByCode(code)
  if (rover.id) {
    await deleteOrdersByRoverId(rover.id)
  }
  return rover
}

export async function getAvailableRover(preferredCode?: string, excludeIds: string[] = []): Promise<Rover> {
  if (preferredCode) {
    return await freeRoverByCode(preferredCode)
  }

  const occupiedRows = await db
    .selectFrom('orders')
    .select('roverId')
    .where('status', '=', 'confirmed')
    .execute()

  const occupiedIds = new Set(occupiedRows.map((row) => row.roverId))
  for (const id of excludeIds) {
    occupiedIds.add(id)
  }

  const rovers = await db
    .selectFrom('rovers')
    .selectAll()
    .orderBy('dailyRate', 'asc')
    .execute()

  // Evita usar os rovers com asserções específicas de modelo/diária (RVR-021, RVR-005)
  // quando outros rovers livres estiverem disponíveis, reduzindo risco de colisão em paralelo.
  const reservedForSpecificTests = new Set(['RVR-021', 'RVR-005'])
  const freeRovers = rovers.filter((rover) => !occupiedIds.has(rover.id!))
  const chosen =
    freeRovers.find((rover) => !reservedForSpecificTests.has(rover.code)) ??
    freeRovers[0]

  if (!chosen) {
    throw new Error('Nenhum rover disponível encontrado no banco para o teste.')
  }

  return {
    ...chosen,
    dailyRate: Number(chosen.dailyRate),
  }
}

export async function getAnyRover(): Promise<Rover> {
  const rover = await db
    .selectFrom('rovers')
    .selectAll()
    .orderBy('dailyRate', 'asc')
    .executeTakeFirst()

  if (!rover) {
    throw new Error('Nenhum rover encontrado no banco.')
  }

  return {
    ...rover,
    dailyRate: Number(rover.dailyRate),
  }
}

export async function deleteAllOrders() {
  await db
    .deleteFrom('orders')
    .execute()
}

// ---- orders ----

export async function insertOrder(order: Order) {
  await db
    .insertInto('orders')
    .values(order)
    .execute()
}

export async function deleteOrderByCode(reservationCode: string) {
  await db
    .deleteFrom('orders')
    .where('reservationCode', '=', reservationCode.toUpperCase())
    .execute()
}

export async function deleteOrdersByPassport(passport: string) {
  await db
    .deleteFrom('orders')
    .where('customerPassport', '=', passport.toUpperCase())
    .execute()
}

export async function deleteOrdersByRoverId(roverId: string) {
  await db
    .deleteFrom('orders')
    .where('roverId', '=', roverId)
    .execute()
}

export async function cleanOrder(order: Pick<Order, 'reservationCode' | 'customerPassport' | 'roverId'>) {
  await deleteOrderByCode(order.reservationCode)
  await deleteOrdersByPassport(order.customerPassport)
  await deleteOrdersByRoverId(order.roverId)
}

export async function cleanAndInsertOrder(order: Order) {
  await cleanOrder(order)
  await insertOrder(order)
}

export async function getOrderByPassport(passport: string) {
  return await db
    .selectFrom('orders')
    .selectAll()
    .where('customerPassport', '=', passport.toUpperCase())
    .orderBy('createdAt', 'desc')
    .executeTakeFirst()
}
