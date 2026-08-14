<template>
  <div class="sort-strip">
    <div class="strip-header">
      <span class="strip-title">志愿排序说明</span>
      <span class="strip-subtitle">下方清单已按以下规则排序</span>
    </div>
    <div class="rules-grid">
      <div class="rule-item">
        <span class="rule-num">1</span>
        <span class="rule-text"><strong>公办优先</strong>，公办排在民办之前</span>
      </div>
      <div class="rule-item">
        <span class="rule-num">2</span>
        <span class="rule-text"><strong>投档线降序</strong>，同性质按 2026 投档线从高到低</span>
      </div>
      <div class="rule-item">
        <span class="rule-num">3</span>
        <span class="rule-text"><strong>缺线排末尾</strong>，无投档线数据的专业最后</span>
      </div>
      <div class="rule-item">
        <span class="rule-num">4</span>
        <span class="rule-text"><strong>单代码优先</strong>，同分同性质时单代码先于交叉代码</span>
      </div>
    </div>
    <div class="legend-row">
      <span class="legend-item"><span class="dot dot-safe"></span>安全 · 名次在名额内</span>
      <span class="legend-item"><span class="dot dot-target"></span>目标 · 名次接近名额</span>
      <span class="legend-item"><span class="dot dot-risk"></span>风险 · 名次超出名额</span>
    </div>
  </div>
</template>

<script setup>
</script>

<style scoped>
.sort-strip {
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: var(--space-2) var(--space-3);
  margin-top: var(--space-3);
}

.strip-header {
  display: flex;
  align-items: baseline;
  gap: var(--space-2);
  margin-bottom: var(--space-2);
}

.strip-title {
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
  color: var(--text-primary);
}

.strip-subtitle {
  font-size: var(--text-xs);
  color: var(--text-muted);
}

.rules-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-1);
}

@media (min-width: 768px) {
  .rules-grid {
    grid-template-columns: 1fr 1fr;
    gap: var(--space-1) var(--space-4);
  }
}

.rule-item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  font-size: var(--text-xs);
  color: var(--text-secondary);
  line-height: var(--leading-normal);
}

.rule-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--surface);
  border: 1px solid var(--border-strong);
  font-size: 10px;
  font-weight: var(--weight-semibold);
  color: var(--text-muted);
  font-family: var(--font-mono);
  flex-shrink: 0;
  margin-top: 2px;
}

.rule-text strong {
  color: var(--text-primary);
  font-weight: var(--weight-semibold);
}

.legend-row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
  margin-top: var(--space-2);
  padding-top: var(--space-2);
  border-top: 1px solid var(--border);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

.dot-safe { background: var(--safe); }
.dot-target { background: var(--target); }
.dot-risk { background: var(--risk); }
</style>
