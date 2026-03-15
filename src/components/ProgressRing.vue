<template>
  <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`" class="progress-ring">
    <!-- Track -->
    <circle
      :cx="cx" :cy="cy" :r="radius"
      fill="none"
      stroke="rgba(255,255,255,0.07)"
      :stroke-width="stroke"
    />
    <!-- Fill -->
    <circle
      :cx="cx" :cy="cy" :r="radius"
      fill="none"
      stroke="url(#ringGrad)"
      :stroke-width="stroke"
      stroke-linecap="round"
      :stroke-dasharray="circumference"
      :stroke-dashoffset="dashOffset"
      transform="rotate(-90)"
      :transform-origin="`${cx} ${cy}`"
    />
    <defs>
      <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%"   stop-color="#5b8dee" />
        <stop offset="100%" stop-color="#a78bfa" />
      </linearGradient>
    </defs>
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  percent: { type: Number, default: 0 },
  size:    { type: Number, default: 80 },
  stroke:  { type: Number, default: 8 },
})

const cx = computed(() => props.size / 2)
const cy = computed(() => props.size / 2)
const radius      = computed(() => (props.size / 2) - props.stroke)
const circumference = computed(() => 2 * Math.PI * radius.value)
const dashOffset    = computed(() => circumference.value * (1 - props.percent / 100))
</script>

<style scoped>
.progress-ring circle { transition: stroke-dashoffset 0.6s ease; }
</style>
