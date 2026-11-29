import { faker } from '@faker-js/faker'
import { CustomerInput } from './types'

/**
 * Retorna a data de nascimento para uma idade específica em relação à data de hoje.
 * Por padrão retorna no formato DD/MM/AAAA (exigido pelo formulário do Kiosk).
 * Caso `format = 'iso'` seja informado, retorna no formato AAAA-MM-DD (usado no banco de dados).
 */
export function birthDateForAge(age: number, format: 'br' | 'iso' = 'br', dayOffset = 0): string {
  const today = new Date()
  const birthDate = new Date(Date.UTC(
    today.getUTCFullYear() - age,
    today.getUTCMonth(),
    today.getUTCDate() + dayOffset
  ))

  const iso = birthDate.toISOString().split('T')[0]
  if (format === 'iso') return iso

  const [year, month, day] = iso.split('-')
  return `${day}/${month}/${year}`
}

/**
 * Formata um valor numérico em USD no padrão exibido pelo Kiosk (ex: "USD 60.00").
 */
export function formatUsd(amount: number): string {
  return amount.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    currencyDisplay: 'code',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

/**
 * Gera um código de reserva válido no padrão LR-XXXXXX (6 caracteres alfanuméricos maiúsculos).
 */
export function generateReservationCode(): string {
  return `LR-${faker.string.alphanumeric({ length: 6, casing: 'upper' })}`
}

/**
 * Gera um passaporte dinâmico válido (5 a 30 caracteres alfanuméricos em maiúsculas).
 */
export function generatePassport(prefix = 'BR', length = 7): string {
  return `${prefix}${faker.string.numeric(length)}`.toUpperCase()
}

/**
 * Gera dados dinâmicos completos de um cliente válido (Piloto) usando Faker e birthDateForAge.
 */
export function buildCustomer(overrides: Partial<CustomerInput> = {}): CustomerInput {
  const firstName = faker.person.firstName()
  const lastName = faker.person.lastName()

  return {
    fullName: `${firstName} ${lastName}`,
    email: faker.internet.email({ firstName, lastName }).toLowerCase(),
    passport: generatePassport(),
    birthDate: birthDateForAge(25, 'br'),
    ...overrides,
  }
}
