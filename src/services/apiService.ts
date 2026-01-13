import axios, { AxiosInstance } from 'axios'
import { faker } from '@faker-js/faker'
import { User } from '@/interfaces/User';
import { Voyage } from '@/interfaces/Voyage';
import { Expense } from '@/interfaces/Expense';
import { Activity } from '@/interfaces/Activity';

class ApiService {
  private api: AxiosInstance

  constructor() {
    this.api = axios.create({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
      timeout: 10000,
    })

    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('auth_token')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    })
  }

  // Simuler un délai réseau
  private delay(ms: number = 500) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  // ==================== AUTH ====================
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    await this.delay()
    const user: User = {
      id: faker.string.uuid(),
      email,
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      role: email.includes('admin') ? 'admin' : 'user',
      avatar: faker.image.avatar(),
    }
    const token = faker.string.alphanumeric(40)
    return { user, token }
  }

  async register(data: { email: string; password: string; firstName: string; lastName: string }): Promise<{ user: User; token: string }> {
    await this.delay()
    const user: User = {
      id: faker.string.uuid(),
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      role: 'user',
      avatar: faker.image.avatar(),
    }
    const token = faker.string.alphanumeric(40)
    return { user, token }
  }

  async logout(): Promise<void> {
    await this.delay(200)
  }

  // ==================== TRIPS ====================
  async getTrips(): Promise<Voyage[]> {
    await this.delay()
    return Array.from({ length: 8 }, () => this.generateTrip())
  }

  async getTrip(id: string): Promise<Voyage> {
    await this.delay()
    return this.generateTrip(id)
  }

  async createTrip(data: Partial<Voyage>): Promise<Voyage> {
    await this.delay()
    return {
      ...this.generateTrip(),
      ...data,
      id: faker.string.uuid(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    } as Voyage
  }

  async updateTrip(id: string, data: Partial<Voyage>): Promise<Voyage> {
    await this.delay()
    return {
      ...this.generateTrip(id),
      ...data,
      updatedAt: new Date().toISOString(),
    }
  }

  async deleteTrip(id: string): Promise<void> {
    await this.delay()
  }

  // ==================== ACTIVITIES ====================
  async getActivities(tripId: string): Promise<Activity[]> {
    await this.delay()
    return Array.from({ length: 5 }, () => this.generateActivity(tripId))
  }

  async createActivity(data: Partial<Activity>): Promise<Activity> {
    await this.delay()
    return {
      ...this.generateActivity(data.tripId || ''),
      ...data,
      id: faker.string.uuid(),
    } as Activity
  }

  async updateActivity(id: string, data: Partial<Activity>): Promise<Activity> {
    await this.delay()
    return {
      ...this.generateActivity(data.tripId || ''),
      ...data,
      id,
    } as Activity
  }

  async deleteActivity(id: string): Promise<void> {
    await this.delay()
  }

  // ==================== EXPENSES ====================
  async getExpenses(tripId: string): Promise<Expense[]> {
    await this.delay()
    return Array.from({ length: 6 }, () => this.generateExpense(tripId))
  }

  async createExpense(data: Partial<Expense>): Promise<Expense> {
    await this.delay()
    return {
      ...this.generateExpense(data.tripId || ''),
      ...data,
      id: faker.string.uuid(),
    } as Expense
  }

  async deleteExpense(id: string): Promise<void> {
    await this.delay()
  }

  // ==================== USERS ====================
  async getUsers(): Promise<User[]> {
    await this.delay()
    return Array.from({ length: 10 }, () => this.generateUser())
  }

  // ==================== GENERATORS ====================
  private generateTrip(id?: string): Voyage {
    return {
      id: id || faker.string.uuid(),
      title: faker.location.city() + ' ' + new Date().getFullYear(),
      description: faker.lorem.paragraph(),
      destination: faker.location.city() + ', ' + faker.location.country(),
      startDate: faker.date.future().toISOString(),
      endDate: faker.date.future().toISOString(),
      budget: faker.number.int({ min: 500, max: 5000 }),
      participants: Array.from({ length: faker.number.int({ min: 2, max: 8 }) }, () => faker.string.uuid()),
      createdBy: faker.string.uuid(),
      createdAt: faker.date.past().toISOString(),
      updatedAt: faker.date.recent().toISOString(),
      status: faker.helpers.arrayElement(['draft', 'planned', 'ongoing', 'completed', 'cancelled']),
      image: faker.image.urlLoremFlickr({ category: 'travel' }),
    }
  }

  private generateActivity(tripId: string): Activity {
    return {
      id: faker.string.uuid(),
      tripId,
      title: faker.lorem.words(3),
      description: faker.lorem.sentence(),
      date: faker.date.future().toISOString().split('T')[0],
      time: faker.date.future().toISOString().split('T')[1].substring(0, 5),
      location: faker.location.streetAddress(),
      cost: faker.number.int({ min: 0, max: 200 }),
    }
  }

  private generateExpense(tripId: string): Expense {
    return {
      id: faker.string.uuid(),
      tripId,
      title: faker.commerce.productName(),
      amount: faker.number.float({ min: 10, max: 500, precision: 0.01 }),
      paidBy: faker.string.uuid(),
      splitBetween: Array.from({ length: faker.number.int({ min: 2, max: 5 }) }, () => faker.string.uuid()),
      date: faker.date.recent().toISOString(),
      category: faker.helpers.arrayElement(['Hébergement', 'Transport', 'Nourriture', 'Activités', 'Autre']),
    }
  }

  private generateUser(): User {
    return {
      id: faker.string.uuid(),
      email: faker.internet.email(),
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      role: faker.helpers.arrayElement(['admin', 'user']),
      avatar: faker.image.avatar(),
    }
  }
}

export default new ApiService()
