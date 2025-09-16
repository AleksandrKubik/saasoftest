<script lang="ts" setup>
import type { ToasterProps } from 'vue-sonner'
import { Toaster as Sonner, toast } from 'vue-sonner'

const props = defineProps<ToasterProps>()

if (typeof window !== 'undefined') {
  window.addEventListener('sonner:toast', (e: Event) => {
    const detail = (e as CustomEvent<{ message: string }>).detail
    if (detail?.message) toast(detail.message)
  })
}
</script>

<template>
  <Sonner
    class="toaster group"
    v-bind="props"
    :style="{
      '--normal-bg': 'var(--popover)',
      '--normal-text': 'var(--popover-foreground)',
      '--normal-border': 'var(--border)',
    }"
  />
</template>
