<script setup lang="ts">
import { computed, toRef } from 'vue'
import { useRouter } from 'vue-router'
import {
  mdiAlertCircleOutline,
  mdiCalendarClockOutline,
  mdiCheckCircleOutline,
  mdiChevronRight,
  mdiClockOutline,
  mdiCloseCircleOutline,
} from '@mdi/js'
import { useAuthStore } from '@/stores'
import { useDashboardSummary } from '@/composables/useDashboardSummary'
import { usePendingRequestsLink } from '@/composables/usePendingRequestsLink'
import { ROUTE } from '@/router/route-names'
import AlertComponent from '@/components/common/AlertComponent.vue'

const props = defineProps<{
  projectId: number | null
}>()

const router = useRouter()
const auth = useAuthStore()
const { data: summary, isPending, isError } = useDashboardSummary(toRef(props, 'projectId'))

// Con un centro de costo elegido, las listas destino llegan ya filtradas por él.
const projectQuery = computed(() => (props.projectId ? { projectId: String(props.projectId) } : {}))

const { goToRequests } = usePendingRequestsLink(toRef(props, 'projectId'))

interface AttentionRow {
  key: string
  icon: string
  color: string
  title: string
  subtitle?: string
  count: number
  go: () => void
}

// Solo se listan los indicadores visibles para el usuario y con valor mayor a cero.
const rows = computed<AttentionRow[]>(() => {
  const data = summary.value
  if (!data) return []
  const result: AttentionRow[] = []
  const pending = data.pendingRequests
  if (pending?.toApprove) {
    result.push({
      key: 'toApprove',
      icon: mdiAlertCircleOutline,
      color: 'warning',
      title: 'Por aprobar',
      count: pending.toApprove,
      go: () => goToRequests('PENDING_APPROVAL'),
    })
  }
  if (pending?.toValidate) {
    result.push({
      key: 'toValidate',
      icon: mdiClockOutline,
      color: 'info',
      title: 'Por validar',
      count: pending.toValidate,
      go: () => goToRequests('PENDING_VALIDATION'),
    })
  }
  if (data.rejectedRequests) {
    result.push({
      key: 'rejected',
      icon: mdiCloseCircleOutline,
      color: 'error',
      title: 'Rechazadas',
      count: data.rejectedRequests,
      go: () => goToRequests('REJECTED', auth.userId),
    })
  }
  if (data.expiringContracts !== null && data.expiringContracts > 0) {
    result.push({
      key: 'expiring',
      icon: mdiCalendarClockOutline,
      color: 'error',
      title: 'Contratos por vencer',
      subtitle: data.expiringContractsDays
        ? `En los próximos ${data.expiringContractsDays} días`
        : undefined,
      count: data.expiringContracts,
      go: () =>
        void router.push({
          name: ROUTE.CONTRACT_LIST,
          query: { ...projectQuery.value, expiringSoon: 'true' },
        }),
    })
  }
  return result
})

const hasAnyAttentionIndicator = computed(
  () =>
    summary.value?.pendingRequests != null ||
    summary.value?.rejectedRequests != null ||
    summary.value?.expiringContracts != null,
)
</script>

<template>
  <v-skeleton-loader v-if="isPending" type="list-item-two-line" data-testid="attention-panel" />
  <AlertComponent v-else-if="isError" type="error" message="No se pudo cargar el resumen." />
  <section v-else-if="hasAnyAttentionIndicator" data-testid="attention-panel">
    <h2 class="text-subtitle-1 font-weight-bold mb-2">Requiere tu atención</h2>

    <div v-if="rows.length > 0" class="attention__grid">
      <v-card
        v-for="row in rows"
        :key="row.key"
        variant="outlined"
        rounded="lg"
        class="attention__card d-flex align-center ga-4 pa-4"
        role="button"
        tabindex="0"
        :data-testid="`attention-${row.key}`"
        @click="row.go()"
        @keydown.enter="row.go()"
        @keydown.space.prevent="row.go()"
      >
        <v-avatar :color="row.color" variant="tonal" rounded="lg" size="52">
          <v-icon :icon="row.icon" size="28" />
        </v-avatar>
        <div class="attention__text flex-grow-1">
          <div class="text-h4 font-weight-bold">{{ row.count }}</div>
          <div class="text-subtitle-2">{{ row.title }}</div>
          <div v-if="row.subtitle" class="text-caption text-medium-emphasis">{{ row.subtitle }}</div>
        </div>
        <v-icon :icon="mdiChevronRight" class="text-medium-emphasis" />
      </v-card>
    </div>

    <v-card
      v-else
      variant="outlined"
      rounded="lg"
      class="d-flex align-center ga-3 pa-4"
      data-testid="attention-clear"
    >
      <v-avatar color="success" variant="tonal" rounded="lg" size="44">
        <v-icon :icon="mdiCheckCircleOutline" size="26" />
      </v-avatar>
      <span class="text-subtitle-2">Todo al día</span>
    </v-card>
  </section>
</template>

<style scoped>
.attention__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 16px;
}

.attention__card {
  cursor: pointer;
  user-select: none;
  border-color: rgba(var(--v-border-color), var(--v-border-opacity));
  transition:
    transform 0.15s ease,
    border-color 0.15s ease;
}

.attention__card:hover,
.attention__card:focus-visible {
  border-color: rgb(var(--v-theme-primary));
  transform: translateY(-2px);
}

.attention__text {
  min-width: 0;
  overflow-wrap: anywhere;
}

@media (prefers-reduced-motion: reduce) {
  .attention__card {
    transition: none;
  }

  .attention__card:hover,
  .attention__card:focus-visible {
    transform: none;
  }
}
</style>
