<template>
  <div v-if="store.rankResult" class="rank-panel">
    <!-- 查到分数 -->
    <template v-if="store.rankResult.found">
      <div class="rank-header">
        <div class="rank-header-left">
          <span class="section-eyebrow">02 查询位次</span>
          <h3 class="section-title">名次查询结果</h3>
        </div>
        <div class="rank-header-right">
          <span v-if="store.categoryName || store.normalizedCode" class="category-badge">
            <span class="badge-code">{{ store.normalizedCode }}</span>
            <span class="badge-sep">·</span>
            <span class="badge-name">{{ store.categoryName || `代码 ${store.normalizedCode}` }}</span>
          </span>
        </div>
      </div>

      <div class="rank-body">
        <!-- 左列 55%：名次范围 -->
        <div class="rank-main">
          <div class="rank-range">
            <span class="rank-number">{{ displayLower }}</span>
            <span class="rank-separator">~</span>
            <span class="rank-number">{{ displayUpper }}</span>
          </div>
          <div class="rank-label">名次范围</div>
          <div class="rank-sublabel">同分考生形成名次区间，不取单一名次</div>

          <!-- 位次标尺 -->
          <div class="rank-ruler" v-if="rulerPercent !== null">
            <div class="ruler-track">
              <div class="ruler-tick" style="left: 0%">
                <span class="tick-label">1</span>
              </div>
              <div class="ruler-tick" style="left: 25%">
                <span class="tick-label">{{ rulerQuarter }}</span>
              </div>
              <div class="ruler-tick" style="left: 50%">
                <span class="tick-label">{{ rulerHalf }}</span>
              </div>
              <div class="ruler-tick" style="left: 75%">
                <span class="tick-label">{{ rulerThreeQ }}</span>
              </div>
              <div class="ruler-tick" style="left: 100%">
                <span class="tick-label">{{ store.rankResult.totalCount }}</span>
              </div>
              <div class="ruler-marker" :style="{ left: rulerPercent + '%' }">
                <div class="marker-dot"></div>
                <div class="marker-line"></div>
              </div>
            </div>
            <div class="ruler-caption">位次标尺 · 当前位置</div>
          </div>
        </div>

        <!-- 右列 45%：详情 -->
        <div class="rank-details">
          <div class="detail-item">
            <span class="detail-label">您的成绩</span>
            <span class="detail-value">{{ store.rankResult.score }}<span class="detail-unit">分</span></span>
          </div>
          <div class="detail-item">
            <span class="detail-label">同分人数</span>
            <span class="detail-value">{{ store.rankResult.count }}<span class="detail-unit">人</span></span>
          </div>
          <div class="detail-item">
            <span class="detail-label">本代码考生总数</span>
            <span class="detail-value">{{ store.rankResult.totalCount }}<span class="detail-unit">人</span></span>
          </div>
        </div>
      </div>

      <p class="rank-description">{{ store.rankDescription }}</p>
    </template>

    <!-- 未查到分数 -->
    <template v-else>
      <div class="rank-header">
        <div class="rank-header-left">
          <span class="section-eyebrow">02 查询位次</span>
          <h3 class="section-title">名次查询结果</h3>
        </div>
      </div>
      <div class="not-found">
        <p class="not-found-main">{{ store.rankDescription }}</p>
        <div v-if="store.rankResult.nearbyScores?.length" class="nearby-scores">
          <p class="nearby-title">最接近的分数：</p>
          <div class="nearby-list">
            <span
              v-for="s in store.rankResult.nearbyScores"
              :key="s.score"
              class="nearby-item"
            >
              <span class="nearby-score">{{ s.score }}分</span>
              <span class="nearby-cum">累计 {{ s.cumulative }}人</span>
            </span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useQueryStore } from '../stores/queryStore'

const store = useQueryStore()

// 防反向排序：确保展示层 lower <= upper
const displayLower = computed(() => {
  if (!store.rankResult) return 0
  return Math.min(store.rankResult.lower, store.rankResult.upper)
})

const displayUpper = computed(() => {
  if (!store.rankResult) return 0
  return Math.max(store.rankResult.lower, store.rankResult.upper)
})

const rulerPercent = computed(() => {
  if (!store.rankResult?.found || !store.rankResult.totalCount) return null
  const mid = (displayLower.value + displayUpper.value) / 2
  const pct = (mid / store.rankResult.totalCount) * 100
  return Math.max(0.5, Math.min(99.5, pct))
})

const rulerQuarter = computed(() =>
  store.rankResult ? Math.round(store.rankResult.totalCount * 0.25) : 0
)
const rulerHalf = computed(() =>
  store.rankResult ? Math.round(store.rankResult.totalCount * 0.5) : 0
)
const rulerThreeQ = computed(() =>
  store.rankResult ? Math.round(store.rankResult.totalCount * 0.75) : 0
)
</script>

<style scoped>
.rank-panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  padding: var(--space-5);
  margin-top: var(--space-5);
}

@media (min-width: 768px) {
  .rank-panel {
    padding: var(--space-6);
  }
}

/* === Header === */
.rank-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--space-4);
  flex-wrap: wrap;
  gap: var(--space-2);
}

.rank-header-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.rank-header-right {
  display: flex;
  align-items: center;
}

.category-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-sm);
  color: var(--primary);
  background: var(--primary-soft);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  font-weight: var(--weight-medium);
  white-space: nowrap;
  border: 1px solid rgba(23, 111, 124, 0.15);
}

.badge-code {
  font-family: var(--font-mono);
  font-weight: var(--weight-semibold);
}

.badge-sep {
  color: var(--border-strong);
}

.badge-name {
  color: var(--text-secondary);
}

/* === Body: 55/45 两列 === */
.rank-body {
  display: flex;
  gap: var(--space-5);
  align-items: stretch;
  flex-direction: column;
}

@media (min-width: 768px) {
  .rank-body {
    flex-direction: row;
  }

  .rank-main {
    flex: 0 0 55%;
  }

  .rank-details {
    flex: 0 0 calc(45% - var(--space-5));
    border-left: 1px solid var(--border);
    padding-left: var(--space-5);
  }
}

/* === 名次范围 === */
.rank-main {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding-bottom: var(--space-4);
}

@media (min-width: 768px) {
  .rank-main {
    padding-bottom: 0;
  }
}

.rank-range {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
  justify-content: center;
}

.rank-number {
  font-size: var(--text-4xl);
  font-weight: var(--weight-bold);
  color: var(--primary);
  font-family: var(--font-mono);
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.rank-separator {
  font-size: var(--text-2xl);
  color: var(--text-muted);
  font-family: var(--font-mono);
}

.rank-label {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-top: var(--space-2);
  letter-spacing: 0.03em;
  font-weight: var(--weight-medium);
}

.rank-sublabel {
  font-size: var(--text-xs);
  color: var(--text-muted);
  margin-top: 2px;
}

/* === 位次标尺 === */
.rank-ruler {
  margin-top: var(--space-5);
  width: 100%;
  max-width: 360px;
}

.ruler-track {
  position: relative;
  height: 28px;
  border-bottom: 1px solid var(--border-strong);
}

.ruler-tick {
  position: absolute;
  bottom: 0;
  width: 1px;
  height: 6px;
  background: var(--border-strong);
  transform: translateX(-50%);
}

.tick-label {
  position: absolute;
  bottom: 8px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 10px;
  color: var(--text-muted);
  font-family: var(--font-mono);
  white-space: nowrap;
}

.ruler-marker {
  position: absolute;
  bottom: 0;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.marker-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--primary);
  border: 2px solid var(--surface);
  box-shadow: 0 0 0 1px var(--primary);
  position: absolute;
  bottom: -5px;
}

.marker-line {
  width: 2px;
  height: 16px;
  background: var(--primary);
  opacity: 0.4;
  position: absolute;
  bottom: 0;
}

.ruler-caption {
  text-align: center;
  font-size: var(--text-xs);
  color: var(--text-muted);
  margin-top: var(--space-2);
}

/* === 详情列 === */
.rank-details {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  justify-content: center;
  padding-top: var(--space-4);
  border-top: 1px solid var(--border);
}

@media (min-width: 768px) {
  .rank-details {
    padding-top: 0;
    border-top: none;
  }
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--space-3);
}

.detail-label {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.detail-value {
  font-size: var(--text-lg);
  font-weight: var(--weight-semibold);
  color: var(--text-primary);
  font-family: var(--font-mono);
}

.detail-unit {
  font-size: var(--text-sm);
  font-weight: var(--weight-normal);
  color: var(--text-muted);
  margin-left: var(--space-1);
  font-family: var(--font-sans);
}

/* === 描述 === */
.rank-description {
  margin-top: var(--space-3);
  font-size: var(--text-sm);
  color: var(--text-secondary);
  padding: var(--space-2) var(--space-3);
  background: var(--surface-muted);
  border-radius: var(--radius-md);
  line-height: var(--leading-normal);
  border-left: 3px solid var(--border-strong);
}

/* === 未找到 === */
.not-found-main {
  font-size: var(--text-base);
  color: var(--risk);
  margin-bottom: var(--space-3);
}

.nearby-title {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-bottom: var(--space-2);
}

.nearby-list {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
}

.nearby-item {
  display: inline-flex;
  align-items: baseline;
  gap: var(--space-1);
  font-size: var(--text-sm);
  color: var(--text-secondary);
  background: var(--surface-muted);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-md);
}

.nearby-score {
  font-family: var(--font-mono);
  font-weight: var(--weight-medium);
  color: var(--text-primary);
}

.nearby-cum {
  color: var(--text-muted);
  font-size: var(--text-xs);
}
</style>
