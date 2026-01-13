export interface Expense {
    id: string
    tripId: string
    title: string
    amount: number
    paidBy: string
    splitBetween: string[]
    date: string
    category: string
}