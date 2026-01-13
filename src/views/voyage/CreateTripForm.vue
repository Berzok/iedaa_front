<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button :default-href="defaultBackUrl"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ isEditMode ? 'Modifier le voyage' : 'Nouveau voyage' }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <form @submit.prevent="handleSubmit">
        <ion-list>
          <ion-item>
            <ion-input
              v-model="form.title"
              label="Titre du voyage"
              label-placement="floating"
              :clear-input="true"
              required
            ></ion-input>
          </ion-item>

          <ion-item>
            <ion-textarea
              v-model="form.description"
              label="Description"
              label-placement="floating"
              :auto-grow="true"
              :rows="4"
            ></ion-textarea>
          </ion-item>

          <ion-item>
            <ion-input
              v-model="form.destination"
              label="Destination"
              label-placement="floating"
              :clear-input="true"
              required
            ></ion-input>
          </ion-item>

          <ion-item>
            <ion-input
              v-model="form.startDate"
              type="date"
              label="Date de début"
              label-placement="floating"
              required
            ></ion-input>
          </ion-item>

          <ion-item>
            <ion-input
              v-model="form.endDate"
              type="date"
              label="Date de fin"
              label-placement="floating"
              required
            ></ion-input>
          </ion-item>

          <ion-item>
            <ion-input
              v-model.number="form.budget"
              type="number"
              label="Budget (€)"
              label-placement="floating"
              min="0"
              required
            ></ion-input>
          </ion-item>

          <ion-item>
            <ion-select
              v-model="form.status"
              label="Statut"
              label-placement="floating"
            >
              <ion-select-option value="draft">Brouillon</ion-select-option>
              <ion-select-option value="planned">Planifié</ion-select-option>
              <ion-select-option value="ongoing">En cours</ion-select-option>
              <ion-select-option value="completed">Terminé</ion-select-option>
              <ion-select-option value="cancelled">Annulé</ion-select-option>
            </ion-select>
          </ion-item>

          <ion-item>
            <ion-input
              v-model="form.image"
              label="URL de l'image"
              label-placement="floating"
              :clear-input="true"
              placeholder="https://..."
            ></ion-input>
          </ion-item>
        </ion-list>

        <ion-button
          expand="block"
          type="submit"
          :disabled="loading || !isFormValid"
          class="ion-margin-top"
        >
          <ion-spinner v-if="loading" name="crescent"></ion-spinner>
          <span v-else>{{ isEditMode ? 'Enregistrer' : 'Créer le voyage' }}</span>
        </ion-button>

        <p v-if="error" class="error-message">{{ error }}</p>
      </form>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTripsStore } from '@/store/tripStore'
import { useAuthStore } from '@/store/authStore'
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonButton,
  IonList,
  IonItem,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonSpinner,
} from '@ionic/vue'

const route = useRoute()
const router = useRouter()
const tripsStore = useTripsStore()
const authStore = useAuthStore()

const isEditMode = computed(() => !!route.params.id)
const defaultBackUrl = computed(() => isEditMode.value ? `/trips/${route.params.id}` : '/trips')

const form = ref({
  title: '',
  description: '',
  destination: '',
  startDate: '',
  endDate: '',
  budget: 0,
  status: 'draft' as 'draft' | 'planned' | 'ongoing' | 'completed' | 'cancelled',
  image: '',
})

const loading = ref(false)
const error = ref<string | null>(null)

const isFormValid = computed(() => {
  return (
    form.value.title &&
    form.value.destination &&
    form.value.startDate &&
    form.value.endDate &&
    form.value.budget > 0
  )
})

onMounted(async () => {
  if (isEditMode.value) {
    const tripId = route.params.id as string
    await tripsStore.fetchTrip(tripId)
    
    if (tripsStore.currentTrip) {
      const trip = tripsStore.currentTrip
      form.value = {
        title: trip.title,
        description: trip.description,
        destination: trip.destination,
        startDate: trip.startDate.split('T')[0],
        endDate: trip.endDate.split('T')[0],
        budget: trip.budget,
        status: trip.status,
        image: trip.image || '',
      }
    }
  }
})

async function handleSubmit() {
  if (!isFormValid.value) return

  loading.value = true
  error.value = null

  try {
    const tripData = {
      ...form.value,
      startDate: new Date(form.value.startDate).toISOString(),
      endDate: new Date(form.value.endDate).toISOString(),
      createdBy: authStore.user?.id || '',
      participants: [authStore.user?.id || ''],
    }

    if (isEditMode.value) {
      const updated = await tripsStore.updateTrip(route.params.id as string, tripData)
      if (updated) {
        router.push(`/trips/${route.params.id}`)
      }
    } else {
      const created = await tripsStore.createTrip(tripData)
      if (created) {
        router.push('/trips')
      }
    }
  } catch (e: any) {
    error.value = e.message || 'Une erreur est survenue'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.error-message {
  color: var(--ion-color-danger);
  text-align: center;
  margin-top: 1rem;
}
</style>
