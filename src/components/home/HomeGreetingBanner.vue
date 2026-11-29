<script setup lang="ts">
import { mdiHandWaveOutline } from '@mdi/js'
import { useAuthStore } from '@/stores'
import { getGreeting } from '@/utils'
import type { CostCenterOption } from '@/models'

defineProps<{
  costCenters: CostCenterOption[]
  showSelector: boolean
}>()

const projectId = defineModel<number | null>('projectId', { default: null })

const auth = useAuthStore()

const today = new Intl.DateTimeFormat('es-CL', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
}).format(new Date())
</script>

<template>
  <v-card color="primary" variant="flat" rounded="lg" class="pa-4 pa-sm-6" data-testid="home-greeting">
    <div class="d-flex flex-wrap align-center justify-space-between ga-4">
      <div class="greeting__text d-flex align-center ga-3">
        <v-avatar variant="tonal" class="greeting__avatar">
          <v-icon :icon="mdiHandWaveOutline" size="26" />
        </v-avatar>
        <div class="greeting__copy">
          <h1 class="text-h6 text-sm-h5 font-weight-bold">
            {{ getGreeting() }}<template v-if="auth.userName">, {{ auth.userName }}</template>
          </h1>
          <div class="text-body-2 greeting__date">{{ today }}</div>
        </div>
      </div>

      <v-select
        v-if="showSelector"
        v-model="projectId"
        :items="costCenters"
        item-title="title"
        item-value="id"
        label="Centro de costo"
        placeholder="Seleccionar"
        variant="outlined"
        density="comfortable"
        hide-details="auto"
        persistent-placeholder
        class="greeting__select"
        data-testid="home-project-select"
      />
    </div>
  </v-card>
</template>

<style scoped>
.greeting__text {
  flex: 1 1 240px;
  min-width: 0;
}

.greeting__avatar {
  --v-avatar-height: 44px;
}

.greeting__copy {
  min-width: 0;
  overflow-wrap: anywhere;
}

.greeting__date::first-letter {
  text-transform: uppercase;
}

.greeting__select {
  flex: 0 1 340px;
  min-width: min(100%, 240px);
}

/* Sobre el rojo, la opacidad por defecto del borde y la etiqueta no alcanza un contraste legible. */
.greeting__select :deep(.v-field__outline) {
  --v-field-border-opacity: 0.8;
}

.greeting__select :deep(.v-field-label) {
  opacity: 1;
}

@media (max-width: 599px) {
  .greeting__avatar {
    --v-avatar-height: 40px;
  }

  .greeting__select {
    flex-basis: 100%;
  }
}
</style>
