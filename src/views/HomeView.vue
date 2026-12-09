<script setup lang="ts">
import { computed, ref } from 'vue'
import { mdiHandWaveOutline } from '@mdi/js'
import { useAuthStore } from '@/stores'
import { useCostCenterScope } from '@/composables/useCostCenterScope'
import { useDashboardSummary } from '@/composables/useDashboardSummary'
import { useFillViewport } from '@/composables/useFillViewport'
import HomeGreetingBanner from '@/components/home/HomeGreetingBanner.vue'
import BirthdayList from '@/components/home/BirthdayList.vue'
import AttentionPanel from '@/components/home/AttentionPanel.vue'
import StaffSummary from '@/components/home/StaffSummary.vue'

const auth = useAuthStore()
const canSeeBirthdays = computed(() => auth.permissions.includes('staff.read'))

const grid = ref<HTMLElement | null>(null)
useFillViewport(grid)

const { costCenters, projectId, showSelector, ready } = useCostCenterScope()

const { data: summary, isPending, isError } = useDashboardSummary(projectId, ready)

// Las cifras de "Este mes" solas no justifican un dashboard: hace falta algo accionable o cumpleaños.
const hasAttentionIndicator = computed(
  () =>
    summary.value?.pendingRequests != null ||
    summary.value?.rejectedRequests != null ||
    summary.value?.expiringContracts != null,
)

// Si el resumen falla no se vuelve a la bienvenida: el usuario debe ver el aviso y poder reintentar.
const showWelcome = computed(
  () =>
    ready.value &&
    !isPending.value &&
    !isError.value &&
    !hasAttentionIndicator.value &&
    !canSeeBirthdays.value,
)
</script>

<template>
  <div
    v-if="showWelcome"
    class="d-flex flex-column align-center justify-center text-center pa-8"
    style="min-height: 60vh"
  >
    <v-icon :icon="mdiHandWaveOutline" size="64" color="primary" class="mb-4" />
    <p v-if="auth.userName" class="text-medium-emphasis mb-1 home-greeting-name">{{ auth.userName }}</p>
    <h1 class="text-h4 font-weight-bold mb-2">Te damos la bienvenida a Promaty</h1>
    <p class="text-body-1 text-medium-emphasis">Usa el menú principal para gestionar tus solicitudes.</p>
  </div>

  <template v-else>
    <HomeGreetingBanner
      v-model:project-id="projectId"
      :cost-centers="costCenters ?? []"
      :show-selector="showSelector"
      class="mb-4"
    />

    <template v-if="ready">
      <AttentionPanel :project-id="projectId" class="mb-4" />
    </template>

    <div ref="grid" class="home-grid">
      <template v-if="ready">
        <StaffSummary :project-id="projectId" />
        <BirthdayList v-if="canSeeBirthdays" :project-id="projectId" />
      </template>
      <v-skeleton-loader v-else type="card" />
    </div>
  </template>
</template>

<style scoped>
.home-grid {
  /* Alto común de las cabeceras para que la primera línea divisoria de las tarjetas coincida. */
  --home-card-header: 112px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
  gap: 16px;
}

.home-greeting-name {
  font-style: italic;
  font-size: 1rem;
}
</style>
