<template>
  <span class="tag" :class="cssClass">
    <span class="tag-dot"></span>{{ text }}
  </span>
</template>

<script setup>
import { computed } from 'vue'
import { getRiskLabel, getRiskClass } from '../utils/riskLabeler'

const props = defineProps({
  label: {
    type: String,
    default: 'unknown'
  }
})

const text = computed(() => getRiskLabel(props.label))
const cssClass = computed(() => getRiskClass(props.label))
</script>
