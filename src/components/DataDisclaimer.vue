<template>
  <div class="disclaimer-section">
    <!-- 合并数据提醒区域 -->
    <div v-if="store.warnings.length > 0" class="notice-box">
      <div class="notice-header">
        <AlertCircle :size="14" class="notice-icon" />
        <span class="notice-title">数据提醒</span>
      </div>
      <p class="notice-main">{{ store.warnings[0].message }}</p>
      <ul v-if="store.warnings.length > 1" class="notice-list">
        <li v-for="(warn, idx) in store.warnings.slice(1)" :key="idx">
          {{ warn.message }}
        </li>
      </ul>
    </div>

    <!-- 数据来源声明 -->
    <div class="disclaimer-panel">
      <h3 class="section-title">数据来源与免责声明</h3>
      <ul class="source-list">
        <li>一分一段表、招生计划及投档线数据来源于黑龙江省招生考试院官方发布</li>
        <li>专业对照表为 2025 年数据，招生计划与一分一段表为 2026 年数据</li>
        <li>投档线采用 2026 年口径，历年数据仅供参考</li>
        <li>停招专业已自动过滤，不显示在结果中</li>
      </ul>
      <p class="disclaimer-text">
        本工具仅提供数据查询与参考分析，不构成志愿填报建议。最终录取结果以官方发布为准，
        请考生结合自身情况审慎决策。
      </p>
      <p v-if="store.manifest" class="version-info">
        数据版本：{{ store.manifest.version }} | 生成日期：{{ store.manifest.generatedAt }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { AlertCircle } from 'lucide-vue-next'
import { useQueryStore } from '../stores/queryStore'

const store = useQueryStore()
</script>

<style scoped>
.disclaimer-section {
  margin-top: var(--space-5);
}

/* === 合并提醒区域 === */
.notice-box {
  background: var(--target-soft);
  border: 1px solid rgba(211, 154, 50, 0.2);
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-4);
  margin-bottom: var(--space-4);
}

.notice-header {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  margin-bottom: var(--space-1);
}

.notice-icon {
  color: var(--target);
  flex-shrink: 0;
}

.notice-title {
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
  color: var(--target);
}

.notice-main {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  line-height: var(--leading-normal);
}

.notice-list {
  padding-left: var(--space-5);
  font-size: var(--text-xs);
  color: var(--text-secondary);
  line-height: var(--leading-normal);
  margin-top: var(--space-1);
  list-style-type: '· ';
}

.notice-list li {
  padding-left: var(--space-1);
  margin-bottom: 2px;
}

/* === 免责声明面板 === */
.disclaimer-panel {
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-top: 2px solid var(--border-strong);
  border-radius: var(--radius-md);
  padding: var(--space-4) var(--space-5);
}

.section-title {
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
  color: var(--text-secondary);
  margin-bottom: var(--space-3);
}

.source-list {
  padding-left: var(--space-5);
  font-size: var(--text-xs);
  color: var(--text-secondary);
  line-height: var(--leading-relaxed);
  margin-bottom: var(--space-3);
  list-style-type: '· ';
}

.source-list li {
  padding-left: var(--space-1);
  margin-bottom: 2px;
}

.disclaimer-text {
  font-size: var(--text-xs);
  color: var(--text-secondary);
  line-height: var(--leading-normal);
  padding: var(--space-2) var(--space-3);
  background: var(--surface);
  border-radius: var(--radius-sm);
  border-left: 2px solid var(--border-strong);
}

.version-info {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: var(--space-3);
  text-align: right;
  font-family: var(--font-mono);
}
</style>
