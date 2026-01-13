import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/interfaces/User'
import api from '@/services/apiService';

export const useAuthStore = defineStore('auth', () => {
    const user = ref<User | null>(null)
    const token = ref<string | null>(localStorage.getItem('auth_token'))
    const loading = ref(false)
    const error = ref<string | null>(null)

    const isAuthenticated = computed(() => !!token.value && !!user.value)
    const isAdmin = computed(() => user.value?.role === 'admin')

    async function login(email: string, password: string) {
        loading.value = true
        error.value = null
        try {
            const response = await api.login(email, password)
            user.value = response.user
            token.value = response.token
            localStorage.setItem('auth_token', response.token)
            localStorage.setItem('user', JSON.stringify(response.user))
            return true
        } catch (e: any) {
            error.value = e.message || 'Erreur de connexion'
            return false
        } finally {
            loading.value = false
        }
    }

    async function register(data: { email: string; password: string; firstName: string; lastName: string }) {
        loading.value = true
        error.value = null
        try {
            const response = await api.register(data)
            user.value = response.user
            token.value = response.token
            localStorage.setItem('auth_token', response.token)
            localStorage.setItem('user', JSON.stringify(response.user))
            return true
        } catch (e: any) {
            error.value = e.message || 'Erreur lors de l\'inscription'
            return false
        } finally {
            loading.value = false
        }
    }

    async function logout() {
        loading.value = true
        try {
            await api.logout()
        } finally {
            user.value = null
            token.value = null
            localStorage.removeItem('auth_token')
            localStorage.removeItem('user')
            loading.value = false
        }
    }

    function initializeAuth() {
        const storedUser = localStorage.getItem('user')
        if (storedUser && token.value) {
            user.value = JSON.parse(storedUser)
        }
    }

    return {
        user,
        token,
        loading,
        error,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout,
        initializeAuth,
    }
})