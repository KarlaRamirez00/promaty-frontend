<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useSidebarRail } from '@/composables/useSidebarRail'
import { usePermissions } from '@/composables/usePermissions'
import { mainMenu, adminMenu, type MenuItem } from '@/data/menu'
import { useAuthStore } from '@/stores'
import PromatyLogo from '@/components/PromatyLogo.vue'
import { ROUTE } from '@/router/route-names'

const { rail, open, mobile } = useSidebarRail()
const route = useRoute()
const { hasModulePermission } = usePermissions()
const auth = useAuthStore()

const isRail = computed(() => !mobile.value && rail.value)

const opened = ref(['RRHH', 'Mantenedores'])

const isSuperadmin = computed(() => auth.isSystemRole)

// Superadmin ve todo el mapa, incluidos los módulos aún no construidos. El resto solo ve lo que sus
// permisos habilitan: un grupo aparece si algún submódulo es visible, y un ítem sin permiso (módulo
// por construir) queda oculto.
function isVisible(item: MenuItem): boolean {
  if (item.hidden) return false
  if (isSuperadmin.value) return true
  if (item.submenu) return visibleSubmenu(item).length > 0
  if (!item.module || !item.permission) return false
  return hasModulePermission(item.module, item.permission)
}

function visibleSubmenu(item: MenuItem): MenuItem[] {
  return (item.submenu ?? []).filter(isVisible)
}

const visibleMainMenu = computed(() => mainMenu.filter(isVisible))
const visibleAdminMenu = computed(() => adminMenu.filter(isVisible))

function isActive(item: MenuItem) {
  return !!item.to && route.path === item.to
}

function expandFromRail() {
  rail.value = false
}

function selectItem() {
  if (mobile.value) open.value = false
}
</script>

<template>
  <v-navigation-drawer
    v-model="open"
    :rail="!mobile && rail"
    :permanent="!mobile"
    :temporary="mobile"
    width="260"
    rail-width="72"
  >
    <div class="d-flex align-center py-4" :class="isRail ? 'justify-center' : 'px-4'">
      <RouterLink
        :to="{ name: ROUTE.HOME }"
        class="sidebar-logo"
        aria-label="Ir al inicio"
        data-testid="sidebar-logo"
        @click="selectItem"
      >
        <PromatyLogo :icon-only="isRail" />
      </RouterLink>
    </div>

    <v-list v-if="isRail" density="compact" nav>
      <template v-for="item in visibleMainMenu" :key="item.title">
        <v-menu v-if="item.submenu" open-on-hover :open-on-click="false" location="end">
          <template #activator="{ props }">
            <v-list-item v-bind="props" :prepend-icon="item.icon" @click="expandFromRail" />
          </template>

          <v-list density="compact" nav min-width="220">
            <v-list-item
              v-for="sub in visibleSubmenu(item)"
              :key="sub.title"
              :to="sub.to"
              :prepend-icon="sub.icon"
              :title="sub.title"
              :active="isActive(sub)"
              :color="isActive(sub) ? 'primary' : undefined"
              @click="selectItem"
            />
          </v-list>
        </v-menu>

        <v-list-item
          v-else
          :to="item.to"
          :prepend-icon="item.icon"
          :active="isActive(item)"
          :color="isActive(item) ? 'primary' : undefined"
          @click="selectItem"
        />
      </template>

      <template v-for="item in visibleAdminMenu" :key="item.title">
        <v-menu v-if="item.submenu" open-on-hover :open-on-click="false" location="end">
          <template #activator="{ props }">
            <v-list-item v-bind="props" :prepend-icon="item.icon" @click="expandFromRail" />
          </template>

          <v-list density="compact" nav min-width="220">
            <v-list-item
              v-for="sub in visibleSubmenu(item)"
              :key="sub.title"
              :to="sub.to"
              :prepend-icon="sub.icon"
              :title="sub.title"
              :active="isActive(sub)"
              :color="isActive(sub) ? 'primary' : undefined"
              @click="selectItem"
            />
          </v-list>
        </v-menu>

        <v-list-item
          v-else
          :to="item.to"
          :prepend-icon="item.icon"
          :active="isActive(item)"
          :color="isActive(item) ? 'primary' : undefined"
          @click="selectItem"
        />
      </template>
    </v-list>

    <v-list v-else v-model:opened="opened" density="compact" nav>
      <template v-for="item in visibleMainMenu" :key="item.title">
        <v-list-group v-if="item.submenu" :value="item.title">
          <template #activator="{ props }">
            <v-list-item v-bind="props" :prepend-icon="item.icon" :title="item.title" />
          </template>

          <v-list-item
            v-for="sub in visibleSubmenu(item)"
            :key="sub.title"
            :to="sub.to"
            :prepend-icon="sub.icon"
            :title="sub.title"
            :active="isActive(sub)"
            :variant="isActive(sub) ? 'flat' : 'text'"
            :color="isActive(sub) ? 'primary' : undefined"
            @click="selectItem"
          />
        </v-list-group>

        <v-list-item
          v-else
          :to="item.to"
          :prepend-icon="item.icon"
          :title="item.title"
          :active="isActive(item)"
          :variant="isActive(item) ? 'flat' : 'text'"
          :color="isActive(item) ? 'primary' : undefined"
          @click="selectItem"
        />
      </template>

      <template v-for="item in visibleAdminMenu" :key="item.title">
        <v-list-group v-if="item.submenu" :value="item.title">
          <template #activator="{ props }">
            <v-list-item v-bind="props" :prepend-icon="item.icon" :title="item.title" />
          </template>

          <v-list-item
            v-for="sub in visibleSubmenu(item)"
            :key="sub.title"
            :to="sub.to"
            :prepend-icon="sub.icon"
            :title="sub.title"
            :active="isActive(sub)"
            :variant="isActive(sub) ? 'flat' : 'text'"
            :color="isActive(sub) ? 'primary' : undefined"
            @click="selectItem"
          />
        </v-list-group>

        <v-list-item
          v-else
          :to="item.to"
          :prepend-icon="item.icon"
          :title="item.title"
          :active="isActive(item)"
          :variant="isActive(item) ? 'flat' : 'text'"
          :color="isActive(item) ? 'primary' : undefined"
          @click="selectItem"
        />
      </template>
    </v-list>
  </v-navigation-drawer>
</template>

<style scoped>
.sidebar-logo,
.sidebar-logo:hover,
.sidebar-logo:focus,
.sidebar-logo:active {
  color: inherit;
  text-decoration: none;
}

:deep(.v-list-group__items .v-list-item) {
  padding-inline-start: 38px !important;
}
</style>
