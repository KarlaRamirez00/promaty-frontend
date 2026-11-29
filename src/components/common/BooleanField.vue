<script setup lang="ts">
defineProps<{
  label: string
}>()

const model = defineModel<boolean>({ default: false })
</script>

<template>
  <!-- fieldset y legend cortan el borde de forma nativa, sin pintar un fondo detrás de la etiqueta. -->
  <fieldset class="boolean-field">
    <legend class="boolean-field__label">{{ label }}</legend>
    <div class="boolean-field__control d-flex align-center justify-space-between px-1">
      <span class="text-body-2 text-medium-emphasis">{{ model ? 'Sí' : 'No' }}</span>
      <v-switch v-model="model" color="primary" density="compact" hide-details :aria-label="label" />
    </div>
  </fieldset>
</template>

<style scoped>
.boolean-field {
  /* Compensa la mitad de la etiqueta para que el borde quede alineado con los campos vecinos. */
  margin-top: -6px;
  min-width: 0;
  padding: 0 12px 6px;
  border: thin solid rgba(var(--v-theme-on-surface), 0.38);
  border-radius: 4px;
  background: rgb(var(--v-theme-surface));
}

.boolean-field__label {
  padding: 0 4px;
  font-size: 12px;
  line-height: 1;
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

.boolean-field__control {
  min-height: 36px;
}
</style>
