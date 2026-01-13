export interface Voyage {
    id: string
    title: string
    description: string
    destination: string
    startDate: string
    endDate: string
    budget: number
    participants: string[] // User IDs
    createdBy: string
    createdAt: string
    updatedAt: string
    status: 'draft' | 'planned' | 'ongoing' | 'completed' | 'cancelled'
    image?: string
}