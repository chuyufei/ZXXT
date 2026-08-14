<template>
  <div class="cross-detail">
    <div v-if="loading" class="detail-loading">加载交叉代码排名数据...</div>

    <template v-else-if="detail">
      <div class="detail-header">
        <span class="detail-title">各代码排名对照</span>
        <div class="detail-risk">
          <span class="detail-risk-label">综合风险</span>
          <RiskTag :label="detail.riskLabel || 'unknown'" />
        </div>
      </div>

      <div class="detail-table-wrapper">
        <table class="detail-table">
          <thead>
            <tr>
              <th>代码</th>
              <th>类别名称</th>
              <th class="num-col">名次范围</th>
              <th class="num-col">同分人数</th>
              <th class="num-col">考生总数</th>
              <th>备注</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="r in detail.rankResults"
              :key="r.code"
              :class="{ 'own-code': r.isOwn, 'not-found': !r.found }"
            >
              <td class="code-cell">
                <span class="code-num">{{ r.code }}</span>
                <span v-if="r.isOwn" class="own-badge">本代码</span>
              </td>
              <td>{{ r.categoryName || '-' }}</td>
              <td class="num-col">
                <template v-if="r.found">
                  {{ r.lower }} ~ {{ r.upper }}
                </template>
                <template v-else>
                  <span class="text-muted">无记录</span>
                </template>
              </td>
              <td class="num-col">{{ r.found ? r.count : '-' }}</td>
              <td class="num-col">{{ r.totalCount || '-' }}</td>
              <td>
                <span v-if="r.isOwn" class="remark-own">您的代码</span>
                <span v-else-if="r.found && r.upper <= major.normalQuota" class="remark-safe">
                  名次在名额内
                </span>
                <span v-else-if="r.found && r.lower > major.normalQuota" class="remark-risk">
                  名次超出名额
                </span>
                <span v-else-if="!r.found" class="text-muted">无一分一段表数据</span>
                <span v-else class="remark-target">名次处于临界</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="detail-summary">
        <p>
          <strong>普通名额</strong> <span class="mono-num">{{ major.normalQuota }}</span> 人
          <span class="separator">|</span>
          <strong>含特殊计划</strong> <span class="mono-num">{{ major.plan2026 }}</span> 人
          <span v-if="major.specialPlan2026 > 0" class="separator">|</span>
          <span v-if="major.specialPlan2026 > 0">
            <strong>特殊计划</strong> <span class="mono-num">{{ major.specialPlan2026 }}</span> 人
          </span>
        </p>
        <p v-if="major.examSubject" class="exam-subject">
          <strong>考试科目</strong> {{ major.examSubject }}
        </p>
        <p class="cross-note">
          交叉代码专业的名额由多个类别代码考生共同竞争，本代码排名仅供参考
        </p>
      </div>
    </template>

    <div v-else class="detail-loading">暂无详情数据</div>
  </div>
</template>

<script setup>
import RiskTag from './RiskTag.vue'

const props = defineProps({
  major: {
    type: Object,
    required: true
  },
  detail: {
    type: Object,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  }
})
</script>

<style scoped>
.cross-detail {
  padding: var(--space-4);
  background: var(--surface-muted);
  min-width: 0;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-3);
  flex-wrap: wrap;
  gap: var(--space-2);
}

.detail-title {
  font-size: var(--text-sm);
  font-weight: var(--weight-semibold);
  color: var(--text-secondary);
}

.detail-risk {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.detail-risk-label {
  font-size: var(--text-xs);
  color: var(--text-muted);
}

.detail-table-wrapper {
  overflow-x: auto;
  max-width: 100%;
  overscroll-behavior-inline: contain;
  -webkit-overflow-scrolling: touch;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.detail-table {
  font-size: var(--text-xs);
}

.detail-table th {
  background: var(--surface-header);
  font-size: 12px;
}

.detail-table td {
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-xs);
}

.code-cell {
  white-space: nowrap;
}

.code-num {
  font-weight: var(--weight-semibold);
  font-family: var(--font-mono);
  color: var(--text-primary);
}

.own-code {
  background: var(--primary-soft);
}

.own-badge {
  font-size: 10px;
  color: #ffffff;
  background: var(--primary);
  padding: 1px var(--space-1);
  border-radius: var(--radius-pill);
  margin-left: var(--space-1);
  font-weight: var(--weight-medium);
}

.not-found td {
  color: var(--text-muted);
}

.text-muted {
  color: var(--text-muted);
  font-size: var(--text-xs);
}

.remark-own {
  color: var(--primary);
  font-weight: var(--weight-medium);
  font-size: var(--text-xs);
}

.remark-safe {
  color: var(--safe);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
}

.remark-risk {
  color: var(--risk);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
}

.remark-target {
  color: var(--target);
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
}

.detail-summary {
  margin-top: var(--space-3);
  padding-top: var(--space-3);
  border-top: 1px solid var(--border);
  font-size: var(--text-xs);
  color: var(--text-secondary);
}

.detail-summary p {
  margin-bottom: var(--space-1);
  line-height: var(--leading-normal);
}

.detail-summary strong {
  color: var(--text-primary);
  font-weight: var(--weight-semibold);
}

.mono-num {
  font-family: var(--font-mono);
  font-weight: var(--weight-semibold);
}

.separator {
  margin: 0 var(--space-2);
  color: var(--border-strong);
}

.exam-subject {
  color: var(--text-muted);
}

.cross-note {
  color: var(--text-muted);
  margin-top: var(--space-2) !important;
}

.detail-loading {
  text-align: center;
  padding: var(--space-5);
  color: var(--text-muted);
  font-size: var(--text-sm);
}
</style>
