<template>
  <div v-if="store.summary" class="summary-panel">
    <div class="summary-header">
      <div class="header-left">
        <span class="section-eyebrow">03 综合判定</span>
        <h3 class="section-title">综合判定</h3>
      </div>
      <div class="header-right">
        <span class="overall-label">整体风险</span>
        <span class="tag" :class="overallClass">
          <span class="tag-dot"></span>{{ overallText }}
        </span>
      </div>
    </div>

    <!-- 兜底判定结论带 -->
    <div class="conclusion-band" :class="{ 'can-bottom': store.summary.canBottomLine }">
      <div class="conclusion-icon">
        <Check v-if="store.summary.canBottomLine" :size="16" />
        <AlertTriangle v-else :size="16" />
      </div>
      <div class="conclusion-content">
        <p class="conclusion-title">
          {{ store.summary.canBottomLine ? '可兜底' : '无法兜底' }}
        </p>
        <p class="conclusion-message">{{ store.summary.message }}</p>
        <p class="conclusion-evidence">
          依据：单代码普通名额合计 <span class="evidence-num">{{ store.summary.sumSingle }}</span> 人，
          与名次上界 <span class="evidence-num">{{ store.summary.rankUpper }}</span> 名对照
        </p>
      </div>
    </div>

    <!-- 两列统计 -->
    <div class="stats-container">
      <div class="stat-column">
        <h4 class="stat-column-title">单代码专业</h4>
        <div class="stat-rows">
          <div class="stat-row">
            <span class="stat-label"><span class="dot dot-safe"></span>安全</span>
            <span class="stat-count">{{ singleStats.safe }}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label"><span class="dot dot-target"></span>目标</span>
            <span class="stat-count">{{ singleStats.target }}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label"><span class="dot dot-risk"></span>风险</span>
            <span class="stat-count">{{ singleStats.risk }}</span>
          </div>
        </div>
        <div class="stat-footer">
          合计名额 <span class="stat-total-num">{{ store.summary.sumSingle }}</span> 人
        </div>
      </div>

      <div class="stat-divider"></div>

      <div class="stat-column">
        <h4 class="stat-column-title">交叉代码专业</h4>
        <div class="stat-rows">
          <div class="stat-row">
            <span class="stat-label"><span class="dot dot-safe"></span>安全</span>
            <span class="stat-count">{{ crossStats.safe }}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label"><span class="dot dot-target"></span>目标</span>
            <span class="stat-count">{{ crossStats.target }}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label"><span class="dot dot-risk"></span>风险</span>
            <span class="stat-count">{{ crossStats.risk }}</span>
          </div>
        </div>
        <div class="stat-footer">
          专业数 <span class="stat-total-num">{{ store.crossCodeMajors.length }}</span> 个
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Check, AlertTriangle } from 'lucide-vue-next'
import { useQueryStore } from '../stores/queryStore'
import { getRiskLabel, getRiskClass } from '../utils/riskLabeler'

const store = useQueryStore()

const overallText = computed(() => getRiskLabel(store.overallRisk))
const overallClass = computed(() => getRiskClass(store.overallRisk))

function countByLabel(majors) {
  return {
    safe: majors.filter(m => m.riskLabel === 'safe').length,
    target: majors.filter(m => m.riskLabel === 'target').length,
    risk: majors.filter(m => m.riskLabel === 'risk').length
  }
}

const singleStats = computed(() => countByLabel(store.singleCodeMajors))
const crossStats = computed(() => countByLabel(store.crossCodeMajors))
</script>

<style scoped>
.summary-panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  padding: var(--space-4) var(--space-5);
  margin-top: var(--space-4);
}

@media (min-width: 768px) {
  .summary-panel {
    padding: var(--space-5) var(--space-6);
  }
}

/* === Header === */
.summary-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-3);
  flex-wrap: wrap;
  gap: var(--space-2);
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.overall-label {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  font-weight: var(--weight-medium);
}

/* === 结论带 (压缩高度) === */
.conclusion-band {
  display: flex;
  gap: var(--space-2);
  align-items: flex-start;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-3);
  border: 1px solid;
}

.conclusion-band.can-bottom {
  background: var(--safe-soft);
  border-color: rgba(60, 138, 105, 0.2);
}

.conclusion-band:not(.can-bottom) {
  background: var(--target-soft);
  border-color: rgba(211, 154, 50, 0.2);
}

.conclusion-icon {
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 2px;
}

.can-bottom .conclusion-icon {
  color: var(--safe);
}

.conclusion-band:not(.can-bottom) .conclusion-icon {
  color: var(--target);
}

.conclusion-title {
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
  margin-bottom: 1px;
}

.can-bottom .conclusion-title {
  color: var(--safe);
}

.conclusion-band:not(.can-bottom) .conclusion-title {
  color: var(--target);
}

.conclusion-message {
  font-size: var(--text-xs);
  color: var(--text-secondary);
  line-height: var(--leading-normal);
}

.conclusion-evidence {
  font-size: var(--text-xs);
  color: var(--text-muted);
  margin-top: 2px;
  line-height: var(--leading-normal);
}

.evidence-num {
  font-family: var(--font-mono);
  font-weight: var(--weight-semibold);
  color: var(--text-secondary);
}

/* === 两列统计 === */
.stats-container {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

@media (min-width: 768px) {
  .stats-container {
    flex-direction: row;
  }

  .stat-column {
    flex: 1;
  }

  .stat-divider {
    width: 1px;
    background: var(--border);
    flex-shrink: 0;
  }
}

.stat-column-title {
  font-size: var(--text-xs);
  color: var(--text-secondary);
  margin-bottom: var(--space-2);
  font-weight: var(--weight-semibold);
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

.stat-rows {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.stat-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stat-label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.dot-safe { background: var(--safe); }
.dot-target { background: var(--target); }
.dot-risk { background: var(--risk); }

.stat-count {
  font-size: var(--text-base);
  font-weight: var(--weight-semibold);
  color: var(--text-primary);
  font-family: var(--font-mono);
}

.stat-footer {
  margin-top: var(--space-2);
  padding-top: var(--space-2);
  border-top: 1px solid var(--border);
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.stat-total-num {
  font-family: var(--font-mono);
  font-weight: var(--weight-semibold);
  color: var(--text-primary);
}
</style>
