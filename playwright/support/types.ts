export type OrderStatus = 'confirmed' | 'cancelled'

export type DaysCount = 1 | 2 | 3

export interface Rover {
  id?: string
  code: string
  model: string
  seats: number
  rangeKm: number
  maxSpeedKmh: number
  pressurized: boolean
  dailyRate: number
  description: string
  features: string[]
  imageUrl?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface Order {
  id?: string
  reservationCode: string
  roverId: string
  customerName: string
  customerEmail: string
  customerPassport: string
  customerBirthDate: string
  daysCount: DaysCount
  dailyRate: number
  totalAmount: number
  status: OrderStatus
  createdAt?: string
}

export interface CustomerInput {
  fullName: string
  email: string
  passport: string
  birthDate: string
}
