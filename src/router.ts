import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '@/store/authStore';

const routes: Array<RouteRecordRaw> = [
    {
        path: '/',
        redirect: '/voyage',
    },
    {
        path: '/login',
        name: 'Login',
        component: () => import('@/views/auth/LoginPage.vue'),
        meta: {requiresAuth: false},
    },
    {
        path: '/register',
        name: 'Register',
        component: () => import('@/views/auth/RegisterPage.vue'),
        meta: {requiresAuth: false},
    },
    {
        path: '/voyage',
        name: 'Voyage',
        component: () => import('@/views/voyage/TripOverviewPage.vue'),
        meta: {requiresAuth: true},
    },
    {
        path: '/voyage/create',
        name: 'CreateTrip',
        component: () => import('@/views/voyage/CreateTripForm.vue'),
        meta: {requiresAuth: true},
    },
    {
        path: '/voyage/:id',
        name: 'TripDetail',
        component: () => import('@/views/voyage/TripDetailPage.vue'),
        meta: {requiresAuth: true},
    },
    // {
    //     path: '/voyage/:id/edit',
    //     name: 'EditTrip',
    //     component: () => import('@/views/voyage/TripFormPage.vue'),
    //     meta: {requiresAuth: true},
    // },
    {
        path: '/admin',
        name: 'Admin',
        component: () => import('@/views/admin/DashboardComponent.vue'),
        meta: {requiresAuth: true, requiresAdmin: true},
    },
    // {
    //     path: '/profile',
    //     name: 'Profile',
    //     component: () => import('@/views/ProfilePage.vue'),
    //     meta: {requiresAuth: true},
    // },
]

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
})

router.beforeEach((to, _from, next) => {
    const authStore = useAuthStore()
    authStore.initializeAuth()

    const requiresAuth = to.meta.requiresAuth !== false
    const requiresAdmin = to.meta.requiresAdmin === true

    if (requiresAuth && !authStore.isAuthenticated) {
        next({name: 'Login', query: {redirect: to.fullPath}})
    } else if (requiresAdmin && !authStore.isAdmin) {
        next({name: 'Voyage'})
    } else if (to.name === 'Login' && authStore.isAuthenticated) {
        next({name: 'Voyage'})
    } else {
        next()
    }
})

export default router