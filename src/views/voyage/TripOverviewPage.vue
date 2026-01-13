<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Mes Voyages</ion-title>
        <ion-buttons slot="end">
          <ion-button router-link="/profile">
            <ion-icon :icon="personCircleOutline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <div class="ion-padding">
        <ion-button expand="block" router-link="/voyage/create" class="ion-margin-bottom">
          <ion-icon slot="start" :icon="addOutline"></ion-icon>
          Créer un voyage
        </ion-button>

        <div v-if="loading && trips.length === 0" class="loading-container">
          <ion-spinner></ion-spinner>
        </div>

        <ion-grid v-else-if="trips.length > 0">
          <ion-row>
            <ion-col
              v-for="trip in trips"
              :key="trip.id"
              size="12"
              size-md="6"
              size-lg="4"
            >
              <ion-card button @click="goToTrip(trip.id)">
                <img
                  v-if="trip.image"
                  :src="trip.image"
                  :alt="trip.title"
                  class="trip-image"
                />
                <ion-card-header>
                  <ion-card-subtitle>{{ trip.destination }}</ion-card-subtitle>
                  <ion-card-title>{{ trip.title }}</ion-card-title>
                </ion-card-header>
                <ion-card-content>
                  <p>{{ formatDateRange(trip.startDate, trip.endDate) }}</p>
                  <ion-badge :color="getStatusColor(trip.status)">
                    {{ getStatusLabel(trip.status) }}
                  </ion-badge>
                  <p class="budget">Budget: {{ trip.budget }}€</p>
                </ion-card-content>
              </ion-card>
            </ion-col>
          </ion-row>
        </ion-grid>

        <div v-else class="empty-state">
          <ion-icon :icon="airplaneOutline" size="large"></ion-icon>
          <p>Aucun voyage pour le moment</p>
          <ion-button router-link="/voyage/create">Créer votre premier voyage</ion-button>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useTripsStore } from '@/store/tripStore'
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonButtons,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCardContent,
  IonGrid,
  IonRow,
  IonCol,
  IonBadge,
  IonSpinner,
  IonRefresher,
  IonRefresherContent,
} from '@ionic/vue'
import { addOutline, personCircleOutline, airplaneOutline } from 'ionicons/icons'

const router = useRouter()
const tripsStore = useTripsStore()
const { trips, loading } = tripsStore

onMounted(() => {
  tripsStore.fetchTrips()
})

function goToTrip(id: string) {
  router.push(`/trips/${id}`)
}

function formatDateRange(start: string, end: string) {
  const startDate = new Date(start).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
  const endDate = new Date(end).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
  return `${startDate} - ${endDate}`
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

async function handleRefresh(event: any) {
  await tripsStore.fetchTrips()
  event.target.complete()
}
</script>

<style scoped>
.trip-image {
  height: 200px;
  object-fit: cover;
}

.budget {
  margin-top: 0.5rem;
  font-weight: bold;
  color: var(--ion-color-primary);
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 2rem;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
  text-align: center;
}

.empty-state ion-icon {
  color: var(--ion-color-medium);
  margin-bottom: 1rem;
}

.empty-state p {
  color: var(--ion-color-medium);
  margin-bottom: 1.5rem;
}
</style>
