<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/trips"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ currentTrip?.title || 'Détails du voyage' }}</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="editTrip">
            <ion-icon :icon="createOutline"></ion-icon>
          </ion-button>
          <ion-button @click="confirmDelete" color="danger">
            <ion-icon :icon="trashOutline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <div v-if="loading" class="loading-container">
        <ion-spinner></ion-spinner>
      </div>

      <div v-else-if="currentTrip" class="ion-padding">
        <!-- Image principale -->
        <img
          v-if="currentTrip.image"
          :src="currentTrip.image"
          :alt="currentTrip.title"
          class="trip-hero-image"
        />

        <!-- Informations principales -->
        <ion-card>
          <ion-card-header>
            <ion-card-subtitle>{{ currentTrip.destination }}</ion-card-subtitle>
            <ion-card-title>{{ currentTrip.title }}</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <p>{{ currentTrip.description }}</p>
            
            <ion-list lines="none">
              <ion-item>
                <ion-icon :icon="calendarOutline" slot="start"></ion-icon>
                <ion-label>
                  <h3>Dates</h3>
                  <p>{{ formatDateRange(currentTrip.startDate, currentTrip.endDate) }}</p>
                </ion-label>
              </ion-item>

              <ion-item>
                <ion-icon :icon="cashOutline" slot="start"></ion-icon>
                <ion-label>
                  <h3>Budget</h3>
                  <p>{{ currentTrip.budget }}€</p>
                </ion-label>
              </ion-item>

              <ion-item>
                <ion-icon :icon="peopleOutline" slot="start"></ion-icon>
                <ion-label>
                  <h3>Participants</h3>
                  <p>{{ currentTrip.participants.length }} personnes</p>
                </ion-label>
              </ion-item>

              <ion-item>
                <ion-label>
                  <h3>Statut</h3>
                  <ion-badge :color="getStatusColor(currentTrip.status)">
                    {{ getStatusLabel(currentTrip.status) }}
                  </ion-badge>
                </ion-label>
              </ion-item>
            </ion-list>
          </ion-card-content>
        </ion-card>

        <!-- Sections avec segments -->
        <ion-segment v-model="selectedSegment" class="ion-margin-top">
          <ion-segment-button value="activities">
            <ion-label>Activités</ion-label>
          </ion-segment-button>
          <ion-segment-button value="expenses">
            <ion-label>Dépenses</ion-label>
          </ion-segment-button>
          <ion-segment-button value="participants">
            <ion-label>Participants</ion-label>
          </ion-segment-button>
        </ion-segment>

        <!-- Contenu des segments -->
        <div v-show="selectedSegment === 'activities'" class="segment-content">
          <ion-card>
            <ion-card-header>
              <ion-card-title>Activités prévues</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <ion-list v-if="activities.length > 0">
                <ion-item v-for="activity in activities" :key="activity.id">
                  <ion-label>
                    <h3>{{ activity.title }}</h3>
                    <p>{{ activity.description }}</p>
                    <p>{{ formatDate(activity.date) }} à {{ activity.time }}</p>
                    <p>{{ activity.location }} - {{ activity.cost }}€</p>
                  </ion-label>
                </ion-item>
              </ion-list>
              <p v-else class="empty-message">Aucune activité prévue</p>
            </ion-card-content>
          </ion-card>
        </div>

        <div v-show="selectedSegment === 'expenses'" class="segment-content">
          <ion-card>
            <ion-card-header>
              <ion-card-title>Dépenses</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <ion-list v-if="expenses.length > 0">
                <ion-item v-for="expense in expenses" :key="expense.id">
                  <ion-label>
                    <h3>{{ expense.title }}</h3>
                    <p>{{ expense.category }} - {{ formatDate(expense.date) }}</p>
                    <p class="expense-amount">{{ expense.amount }}€</p>
                  </ion-label>
                </ion-item>
              </ion-list>
              <p v-else class="empty-message">Aucune dépense enregistrée</p>
              
              <div v-if="expenses.length > 0" class="total-expenses">
                <strong>Total: {{ totalExpenses }}€</strong>
              </div>
            </ion-card-content>
          </ion-card>
        </div>

        <div v-show="selectedSegment === 'participants'" class="segment-content">
          <ion-card>
            <ion-card-header>
              <ion-card-title>Participants</ion-card-title>
            </ion-card-header>
            <ion-card-content>
              <p class="empty-message">Fonctionnalité à venir</p>
            </ion-card-content>
          </ion-card>
        </div>
      </div>

      <div v-else class="error-container">
        <p>Voyage introuvable</p>
        <ion-button router-link="/trips">Retour aux voyages</ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTripsStore } from '@/stores/trips'
import api from '@/services/api'
import type { Activity, Expense } from '@/interfaces'
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonButton,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonBadge,
  IonSpinner,
  IonSegment,
  IonSegmentButton,
  alertController,
} from '@ionic/vue'
import {
  createOutline,
  trashOutline,
  calendarOutline,
  cashOutline,
  peopleOutline,
} from 'ionicons/icons'

const route = useRoute()
const router = useRouter()
const tripsStore = useTripsStore()
const { currentTrip, loading } = tripsStore

const selectedSegment = ref('activities')
const activities = ref<Activity[]>([])
const expenses = ref<Expense[]>([])

const totalExpenses = computed(() => {
  return expenses.value.reduce((sum, expense) => sum + expense.amount, 0).toFixed(2)
})

onMounted(async () => {
  const tripId = route.params.id as string
  await tripsStore.fetchTrip(tripId)
  
  if (currentTrip.value) {
    activities.value = await api.getActivities(tripId)
    expenses.value = await api.getExpenses(tripId)
  }
})

function editTrip() {
  router.push(`/trips/${route.params.id}/edit`)
}

async function confirmDelete() {
  const alert = await alertController.create({
    header: 'Confirmer la suppression',
    message: 'Êtes-vous sûr de vouloir supprimer ce voyage ?',
    buttons: [
      {
        text: 'Annuler',
        role: 'cancel',
      },
      {
        text: 'Supprimer',
        role: 'destructive',
        handler: async () => {
          const success = await tripsStore.deleteTrip(route.params.id as string)
          if (success) {
            router.push('/trips')
          }
        },
      },
    ],
  })

  await alert.present()
}

function formatDateRange(start: string, end: string) {
  const startDate = new Date(start).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })
  const endDate = new Date(end).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
  return `${startDate} - ${endDate}`
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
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
.trip-hero-image {
  width: 100%;
  height: 250px;
  object-fit: cover;
}

.loading-container,
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 1rem;
}

.segment-content {
  margin-top: 1rem;
}

.empty-message {
  color: var(--ion-color-medium);
  text-align: center;
  padding: 2rem 0;
}

.expense-amount {
  font-weight: bold;
  color: var(--ion-color-primary);
}

.total-expenses {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--ion-color-light);
  text-align: right;
  font-size: 1.2rem;
}
</style>
