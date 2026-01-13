
<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/trips"></ion-back-button>
        </ion-buttons>
        <ion-title>Administration</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <ion-card>
        <ion-card-header>
          <ion-card-title>Tableau de bord</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <ion-grid>
            <ion-row>
              <ion-col size="12" size-md="6">
                <div class="stat-card">
                  <ion-icon :icon="peopleOutline" size="large"></ion-icon>
                  <h2>{{ stats.totalUsers }}</h2>
                  <p>Utilisateurs</p>
                </div>
              </ion-col>
              <ion-col size="12" size-md="6">
                <div class="stat-card">
                  <ion-icon :icon="airplaneOutline" size="large"></ion-icon>
                  <h2>{{ stats.totalTrips }}</h2>
                  <p>Voyages</p>
                </div>
              </ion-col>
              <ion-col size="12" size-md="6">
                <div class="stat-card">
                  <ion-icon :icon="calendarOutline" size="large"></ion-icon>
                  <h2>{{ stats.activeTrips }}</h2>
                  <p>Voyages actifs</p>
                </div>
              </ion-col>
              <ion-col size="12" size-md="6">
                <div class="stat-card">
                  <ion-icon :icon="cashOutline" size="large"></ion-icon>
                  <h2>{{ stats.totalBudget }}€</h2>
                  <p>Budget total</p>
                </div>
              </ion-col>
            </ion-row>
          </ion-grid>
        </ion-card-content>
      </ion-card>

      <ion-card>
        <ion-card-header>
          <ion-card-title>Utilisateurs</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <ion-list v-if="users.length > 0">
            <ion-item v-for="user in users" :key="user.id">
              <ion-avatar slot="start">
                <img :src="user.avatar || 'https://ionicframework.com/docs/img/demos/avatar.svg'" />
              </ion-avatar>
              <ion-label>
                <h3>{{ user.firstName }} {{ user.lastName }}</h3>
                <p>{{ user.email }}</p>
              </ion-label>
              <ion-badge slot="end" :color="user.role === 'admin' ? 'primary' : 'medium'">
                {{ user.role }}
              </ion-badge>
            </ion-item>
          </ion-list>
          <div v-else class="loading-container">
            <ion-spinner></ion-spinner>
          </div>
        </ion-card-content>
      </ion-card>

      <ion-card>
        <ion-card-header>
          <ion-card-title>Tous les voyages</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <ion-list v-if="allTrips.length > 0">
            <ion-item v-for="trip in allTrips" :key="trip.id" button @click="goToTrip(trip.id)">
              <ion-label>
                <h3>{{ trip.title }}</h3>
                <p>{{ trip.destination }}</p>
                <p>{{ formatDate(trip.startDate) }} - Budget: {{ trip.budget }}€</p>
              </ion-label>
              <ion-badge slot="end" :color="getStatusColor(trip.status)">
                {{ getStatusLabel(trip.status) }}
              </ion-badge>
            </ion-item>
          </ion-list>
          <div v-else class="loading-container">
            <ion-spinner></ion-spinner>
          </div>
        </ion-card-content>
      </ion-card>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTripsStore } from '@/stores/trips'
import api from '@/services/api'
import type { User } from '@/interfaces'
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonList,
  IonItem,
  IonLabel,
  IonAvatar,
  IonBadge,
  IonIcon,
  IonSpinner,
} from '@ionic/vue'
import {
  peopleOutline,
  airplaneOutline,
  calendarOutline,
  cashOutline,
} from 'ionicons/icons'

const router = useRouter()
const tripsStore = useTripsStore()

const users = ref<User[]>([])
const allTrips = computed(() => tripsStore.trips)

const stats = computed(() => {
  return {
    totalUsers: users.value.length,
    totalTrips: allTrips.value.length,
    activeTrips: allTrips.value.filter(t => t.status === 'ongoing' || t.status === 'planned').length,
    totalBudget: allTrips.value.reduce((sum, trip) => sum + trip.budget, 0),
  }
})

onMounted(async () => {
  await tripsStore.fetchTrips()
  users.value = await api.getUsers()
})

function goToTrip(id: string) {
  router.push(`/trips/${id}`)
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
}

function getStatusColor(status: string) {
  const colors: Record<string, string> = {
    draft: 'medium',
    planned: 'primary',
    ongoing: 'success',
    completed: 'dark',
    cancelled: 'danger',
  }
  return colors[status] || 'medium'
}

function getStatusLabel(status: string) {
  const labels: Record<string, string> = {
    draft: 'Brouillon',
    planned: 'Planifié',
    ongoing: 'En cours',
    completed: 'Terminé',
    cancelled: 'Annulé',
  }
  return labels[status] || status
}
</script>

<style scoped>
.stat-card {
  background: var(--ion-color-light);
  border-radius: 12px;
  padding: 1.5rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.stat-card ion-icon {
  color: var(--ion-color-primary);
}

.stat-card h2 {
  margin: 0;
  font-size: 2rem;
  font-weight: bold;
  color: var(--ion-color-dark);
}

.stat-card p {
  margin: 0;
  color: var(--ion-color-medium);
  font-size: 0.9rem;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 2rem;
}
</style>
