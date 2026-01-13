<template>
  <ion-page>
    <ion-content :fullscreen="true" class="ion-padding">
      <div class="login-container">
        <div class="login-card">
          <h1>Connexion</h1>
          <p class="subtitle">Planifiez vos voyages en groupe</p>

          <ion-list>
            <ion-item>
              <ion-input
                v-model="email"
                type="email"
                label="Email"
                label-placement="floating"
                :clear-input="true"
              ></ion-input>
            </ion-item>

            <ion-item>
              <ion-input
                v-model="password"
                type="password"
                label="Mot de passe"
                label-placement="floating"
                :clear-input="true"
              ></ion-input>
            </ion-item>
          </ion-list>

          <ion-button
            expand="block"
            @click="handleLogin"
            :disabled="loading"
            class="ion-margin-top"
          >
            <ion-spinner v-if="loading" name="crescent"></ion-spinner>
            <span v-else>Se connecter</span>
          </ion-button>

          <p v-if="error" class="error-message">{{ error }}</p>

          <div class="register-link">
            <p>Pas encore de compte ?</p>
            <ion-button fill="clear" router-link="/register">S'inscrire</ion-button>
          </div>

          <div class="demo-info">
            <p><strong>Démo :</strong></p>
            <p>Admin: admin@test.com</p>
            <p>User: user@test.com</p>
            <p>Mot de passe: n'importe quoi</p>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/store/authStore'
import {
  IonPage,
  IonContent,
  IonInput,
  IonButton,
  IonList,
  IonItem,
  IonSpinner,
} from '@ionic/vue'

const router = useRouter()
const authStore = useAuthStore()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref<string | null>(null)

async function handleLogin() {
  loading.value = true
  error.value = null

  const success = await authStore.login(email.value, password.value)

  if (success) {
    const redirect = router.currentRoute.value.query.redirect as string
    router.push(redirect || '/trips')
  } else {
    error.value = authStore.error
  }

  loading.value = false
}
</script>

<style scoped>
.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
}

.login-card {
  max-width: 400px;
  width: 100%;
}

h1 {
  text-align: center;
  margin-bottom: 0.5rem;
}

.subtitle {
  text-align: center;
  color: var(--ion-color-medium);
  margin-bottom: 2rem;
}

.error-message {
  color: var(--ion-color-danger);
  text-align: center;
  margin-top: 1rem;
}

.register-link {
  text-align: center;
  margin-top: 2rem;
}

.register-link p {
  margin-bottom: 0.5rem;
}

.demo-info {
  margin-top: 2rem;
  padding: 1rem;
  background: var(--ion-color-light);
  border-radius: 8px;
  text-align: center;
}

.demo-info p {
  margin: 0.25rem 0;
  font-size: 0.9rem;
}
</style>
