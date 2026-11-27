export type TransactionType = 'INCOME' | 'EXPENSE'
export type PaymentMethod = 'UPI' | 'CARD' | 'CASH'

export interface Category {
  id: number
  name: string
  type: TransactionType
  colorHex: string | null
}

export interface Transaction {
  id: number
  categoryId: number
  categoryName: string
  amount: number | string
  type: TransactionType
  transactionDate: string
  paymentMethod: PaymentMethod
  note: string | null
}

export interface CategoryBreakdown {
  categoryId: number
  categoryName: string
  type: TransactionType
  totalAmount: number | string
}

export interface Summary {
  totalIncome: number | string
  totalExpense: number | string
  netBalance: number | string
  categoryBreakdown: CategoryBreakdown[]
}

export interface TransactionCreatePayload {
  categoryId: number
  amount: number
  type: TransactionType
  transactionDate: string
  paymentMethod: PaymentMethod
  note?: string
}
