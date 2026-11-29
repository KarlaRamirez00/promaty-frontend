<script setup lang="ts">
import { computed, ref } from 'vue'
import { useQuery } from '@tanstack/vue-query'
import { mdiCakeVariantOutline, mdiChevronLeft, mdiChevronRight } from '@mdi/js'
import { getDashboardBirthdaysAction } from '@/actions'
import AlertComponent from '@/components/common/AlertComponent.vue'

const props = defineProps<{
  projectId: number | null
}>()

const MONTH_FORMAT = new Intl.DateTimeFormat('es-CL', { month: 'long' })

const month = ref(new Date().getMonth() + 1)

const monthLabel = computed(() => MONTH_FORMAT.format(new Date(2000, month.value - 1, 1)))

const { data, isPending, isError } = useQuery({
  queryKey: computed(() => ['dashboard', 'birthdays', props.projectId, month.value]),
  queryFn: () => getDashboardBirthdaysAction({ projectId: props.projectId, month: month.value }),
})

// Solo se muestran personas del mes elegido, aunque la respuesta traiga otro mes.
const birthdays = computed(() => (data.value ?? []).filter((item) => item.month === month.value))

function initials(fullName: string) {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')
}

function shiftMonth(step: number) {
  month.value = ((month.value - 1 + step + 12) % 12) + 1
}
</script>

<template>
  <v-card
    variant="outlined"
    rounded="lg"
    class="birthday pa-4 pa-sm-5 d-flex flex-column"
    data-testid="birthday-list"
  >
    <div class="birthday__header d-flex flex-column">
      <h2 class="d-flex align-center ga-2 text-subtitle-1 font-weight-bold">
        <v-icon :icon="mdiCakeVariantOutline" size="22" color="primary" />
        Cumpleaños del mes
      </h2>

      <div class="d-flex flex-grow-1 align-center justify-space-between">
        <v-btn
          :icon="mdiChevronLeft"
          variant="text"
          density="comfortable"
          aria-label="Mes anterior"
          data-testid="birthday-prev"
          @click="shiftMonth(-1)"
        />
        <span class="text-body-2 font-weight-bold text-capitalize">{{ monthLabel }}</span>
        <v-btn
          :icon="mdiChevronRight"
          variant="text"
          density="comfortable"
          aria-label="Mes siguiente"
          data-testid="birthday-next"
          @click="shiftMonth(1)"
        />
      </div>
    </div>

    <v-divider class="mb-2" />

    <div class="birthday-body">
      <div class="birthday-scroll">
      <v-skeleton-loader v-if="isPending" type="list-item-avatar-two-line@3" />
      <AlertComponent v-else-if="isError" type="error" message="No se pudieron cargar los cumpleaños." />
      <div v-else-if="birthdays.length === 0" class="d-flex flex-column align-center ga-3 py-8 text-center">
        <v-icon :icon="mdiCakeVariantOutline" size="48" class="text-disabled" />
        <p class="text-body-2 text-medium-emphasis">Sin cumpleaños este mes</p>
      </div>
      <template v-else>
        <div
          v-for="item in birthdays"
          :key="item.staffId"
          :class="['d-flex align-center ga-3 pa-2 rounded-lg', { 'birthday__today': item.isToday }]"
          data-testid="birthday-item"
        >
          <v-avatar color="primary" :variant="item.isToday ? 'flat' : 'tonal'" size="44">
            <span class="text-subtitle-2 font-weight-bold">{{ initials(item.fullName) }}</span>
          </v-avatar>
          <div class="birthday__text flex-grow-1">
            <div class="text-subtitle-1 font-weight-bold">{{ item.fullName }}</div>
            <div class="text-body-2 text-medium-emphasis text-capitalize">{{ item.dayLabel }}</div>
          </div>
          <v-chip v-if="item.isToday" color="primary" size="small" variant="flat">Hoy</v-chip>
        </div>
      </template>
      </div>
    </div>
  </v-card>
</template>

<style scoped>
.birthday {
  border-color: rgba(var(--v-border-color), var(--v-border-opacity));
}

.birthday__header {
  min-height: var(--home-card-header);
}

.birthday__today {
  background: rgba(var(--v-theme-primary), 0.12);
}

/* La lista ocupa el alto sobrante y hace scroll por dentro: la tarjeta iguala a la de al lado. */
.birthday-body {
  position: relative;
  flex: 1 1 0;
  min-height: 240px;
}

.birthday-scroll {
  position: absolute;
  inset: 0;
  overflow-y: auto;
}

/* Los nombres largos hacen salto de línea: el usuario necesita leerlos completos. */
.birthday__text {
  min-width: 0;
  overflow-wrap: anywhere;
}
</style>
