<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/login"></ion-back-button>
        </ion-buttons>
        <ion-title>Inscription</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <div class="register-container">
        <ion-list>
          <ion-item>
            <ion-input
              v-model="form.firstName"
              label="Prénom"
              label-placement="floating"
              :clear-input="true"
            ></ion-input>
          </ion-item>

          <ion-item>
            <ion-input
              v-model="form.lastName"
              label="Nom"
              label-placement="floating"
              :clear-input="true"
            ></ion-input>
          </ion-item>

          <ion-item>
            <ion-input
              v-model="form.email"
              type="email"
              label="Email"
              label-placement="floating"
              :clear-input="true"
            ></ion-input>
          </ion-item>

          <ion-item>
            <ion-input
              v-model="form.password"
              type="password"
              label="Mot de passe"
              label-placement="floating"
              :clear-input="true"
            ></ion-input>
          </ion-item>

          <ion-item>
            <ion-input
              v-model="form.confirmPassword"
              type="password"
              label="Confirmer le mot de passe"
              label-placement="floating"
              :clear-input="true"
            ></ion-input>
          </ion-item>
        </ion-list>

        <ion-button
          expand="block"
          @click="handleRegister"
          :disabled="loading || !isFormValid"
          class="ion-margin-top"
        >
          <ion-spinner v-if="loading" name="crescent"></ion-spinner>
          <span v-else>S'inscrire</span>
        </ion-button>

        <p v-if="error" class="error-message">{{ error }}</p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonInput,
  IonButton,
  IonList,
  IonItem,
  IonButtons,
  IonBackButton,
  IonSpinner,
} from '@ionic/vue'

const router = useRouter()
const authStore = useAuthStore()

const form = ref({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
})

const loading = ref(false)
const error = ref<string | null>(null)

const isFormValid = computed(() => {
  return (
    form.value.firstName &&
    form.value.lastName &&
    form.value.email &&
    form.value.password &&
    form.value.password === form.value.confirmPassword
  )
})

async function handleRegister() {
  if (!isFormValid.value) return

  loading.value = true
  error.value = null

  const success = await authStore.register({
    firstName: form.value.firstName,
    lastName: form.value.lastName,
    email: form.value.email,
    password: form.value.password,
  })

  if (success) {
    router.push('/trips')
  } else {
    error.value = authStore.error
  }

  loading.value = false
}
</script>

<style scoped>
.register-container {
  max-width: 400px;
  margin: 0 auto;
}

.error-message {
  color: var(--ion-color-danger);
  text-align: center;
  margin-top: 1rem;
}
</style>
