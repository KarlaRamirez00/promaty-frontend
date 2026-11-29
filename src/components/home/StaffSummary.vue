<script setup lang="ts">
import { computed, toRef } from 'vue'
import {
  mdiAccountLockOutline,
  mdiAccountMultipleOutline,
  mdiCalendarArrowRight,
  mdiFileDocumentRemoveOutline,
  mdiFileSign,
} from '@mdi/js'
import { useDashboardSummary } from '@/composables/useDashboardSummary'

const props = defineProps<{
  projectId: number | null
}>()

// La carga y el error del resumen los informa AttentionPanel, que comparte esta consulta.
const { data: summary } = useDashboardSummary(toRef(props, 'projectId'))

const activeStaff = computed(() => summary.value?.activeStaff ?? null)

interface StaffRow {
  icon: string
  label: string
  value: number
}

const rows = computed<StaffRow[]>(() => {
  const data = summary.value
  if (!data) return []
  const result: StaffRow[] = []
  const add = (icon: string, label: string, value: number | null) => {
    if (value !== null) result.push({ icon, label, value })
  }
  add(mdiAccountLockOutline, 'Colaboradores bloqueados', data.blockedStaff)
  add(mdiFileSign, 'Ingresos este mes', data.hiresThisMonth)
  add(mdiCalendarArrowRight, 'Ingresos el próximo mes', data.hiresNextMonth)
  add(mdiFileDocumentRemoveOutline, 'Finiquitos este mes', data.terminationsThisMonth)
  return result
})
</script>

<template>
  <v-card
    v-if="activeStaff !== null || rows.length > 0"
    variant="outlined"
    rounded="lg"
    class="staff pa-4 pa-sm-5 d-flex flex-column"
    data-testid="staff-summary"
  >
    <div class="staff__header">
      <h2 class="d-flex align-center ga-2 text-subtitle-1 font-weight-bold mb-3">
        <v-icon :icon="mdiAccountMultipleOutline" size="22" color="primary" />
        Personal
      </h2>

      <div v-if="activeStaff !== null" class="d-flex flex-wrap align-baseline ga-3 mb-3">
        <span :class="['text-h2 font-weight-bold', activeStaff === 0 ? 'text-medium-emphasis' : 'text-primary']">
          {{ activeStaff }}
        </span>
        <span class="text-body-2 text-medium-emphasis">
          {{ activeStaff === 1 ? 'Colaborador activo' : 'Colaboradores activos' }}
        </span>
      </div>
    </div>

    <div class="d-flex flex-column flex-grow-1">
      <div v-for="row in rows" :key="row.label" class="staff__row d-flex align-center ga-3 py-3">
        <v-icon :icon="row.icon" size="20" class="text-medium-emphasis" />
        <span class="staff__label text-body-2 flex-grow-1">{{ row.label }}</span>
        <span :class="['text-h6 font-weight-bold', { 'text-medium-emphasis': row.value === 0 }]">{{ row.value }}</span>
      </div>
    </div>
  </v-card>
</template>

<style scoped>
.staff {
  border-color: rgba(var(--v-border-color), var(--v-border-opacity));
}

.staff__header {
  min-height: var(--home-card-header);
}

.staff__row {
  border-top: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.staff__label {
  min-width: 0;
  overflow-wrap: anywhere;
}
</style>
