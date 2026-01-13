import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Voyage } from '@/interfaces/Voyage'
import api from '@/services/apiService'

export const useTripsStore = defineStore('trips', () => {
    const trips = ref<Voyage[]>([])
    const currentTrip = ref<Voyage | null>(null)
    const loading = ref(false)
    const error = ref<string | null>(null)

    async function fetchTrips() {
        loading.value = true
        error.value = null
        try {
            trips.value = await api.getTrips()
        } catch (e: any) {
            error.value = e.message || 'Erreur lors du chargement des voyages'
        } finally {
            loading.value = false
        }
    }

    async function fetchTrip(id: string) {
        loading.value = true
        error.value = null
        try {
            currentTrip.value = await api.getTrip(id)
        } catch (e: any) {
            error.value = e.message || 'Erreur lors du chargement du voyage'
        } finally {
            loading.value = false
        }
    }

    async function createTrip(data: Partial<Voyage>) {
        loading.value = true
        error.value = null
        try {
            const newTrip = await api.createTrip(data)
            trips.value.unshift(newTrip)
            return newTrip
        } catch (e: any) {
            error.value = e.message || 'Erreur lors de la création du voyage'
            return null
        } finally {
            loading.value = false
        }
    }

    async function updateTrip(id: string, data: Partial<Voyage>) {
        loading.value = true
        error.value = null
        try {
            const updatedTrip = await api.updateTrip(id, data)
            const index = trips.value.findIndex(t => t.id === id)
            if (index !== -1) {
                trips.value[index] = updatedTrip
            }
            if (currentTrip.value?.id === id) {
                currentTrip.value = updatedTrip
            }
            return updatedTrip
        } catch (e: any) {
            error.value = e.message || 'Erreur lors de la mise à jour du voyage'
            return null
        } finally {
            loading.value = false
        }
    }

    async function deleteTrip(id: string) {
        loading.value = true
        error.value = null
        try {
            await api.deleteTrip(id)
            trips.value = trips.value.filter(t => t.id !== id)
            if (currentTrip.value?.id === id) {
                currentTrip.value = null
            }
            return true
        } catch (e: any) {
            error.value = e.message || 'Erreur lors de la suppression du voyage'
            return false
        } finally {
            loading.value = false
        }
    }

    return {
        trips,
        currentTrip,
        loading,
        error,
        fetchTrips,
        fetchTrip,
        createTrip,
        updateTrip,
        deleteTrip,
    }
});