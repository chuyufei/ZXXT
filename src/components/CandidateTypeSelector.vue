<template>
  <div class="candidate-selector">
    <div class="selector-tabs">
      <button
        class="selector-tab"
        :class="{ active: store.candidateType === 'normal' }"
        @click="store.setCandidateType('normal')"
      >
        普通考生
      </button>
      <button
        class="selector-tab"
        :class="{ active: store.candidateType === 'special' }"
        @click="store.setCandidateType('special')"
      >
        特殊考生
      </button>
    </div>
    <p class="type-hint">
      <span v-if="store.candidateType === 'normal'">
        适用于普通类专升本考生，使用普通类一分一段表查询名次
      </span>
      <span v-else>
        适用于特殊类型（退役大学生士兵等）考生，使用特殊类一分一段表查询名次
      </span>
    </p>
  </div>
</template>

<script setup>
import { useQueryStore } from '../stores/queryStore'

const store = useQueryStore()
</script>

<style scoped>
.candidate-selector {
  padding: var(--space-4) var(--space-5) 0;
  border-bottom: 1px solid var(--border);
}

.selector-tabs {
  display: flex;
  gap: var(--space-1);
}

.selector-tab {
  padding: var(--space-2) var(--space-4);
  cursor: pointer;
  border: none;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  font-family: inherit;
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  color: var(--text-muted);
  background: transparent;
  transition: all var(--transition-fast);
  user-select: none;
}

.selector-tab:hover {
  color: var(--text-secondary);
}

.selector-tab.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
  font-weight: var(--weight-semibold);
}

.type-hint {
  font-size: var(--text-xs);
  color: var(--text-muted);
  margin-top: var(--space-2);
  padding-bottom: var(--space-3);
}

@media (min-width: 768px) {
  .candidate-selector {
    padding: var(--space-5) var(--space-6) 0;
  }
}

@media (max-width: 767px) {
  .selector-tab {
    min-height: 44px;
    display: inline-flex;
    align-items: center;
  }
}
</style>
