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
