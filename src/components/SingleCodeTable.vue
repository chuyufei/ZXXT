<template>
  <div class="table-section">
    <div class="table-header">
      <div class="header-left">
        <span class="section-eyebrow">03 对照专业</span>
        <h3 class="section-title">单代码专业清单</h3>
      </div>
      <span class="count-badge">{{ filteredMajors.length }} 个专业</span>
    </div>

    <div v-if="filteredMajors.length === 0" class="empty-state">
      暂无可显示的单代码专业
    </div>

    <div v-else class="table-scroll">
      <table class="single-code-table">
        <colgroup>
          <col style="width: 180px" />
          <col style="width: 72px" />
          <col style="width: 120px" />
          <col style="width: auto" />
          <col style="width: 72px" />
          <col style="width: 88px" />
          <col style="width: 108px" />
          <col style="width: 96px" />
        </colgroup>
        <thead>
          <tr>
            <th>院校名称</th>
            <th>性质</th>
            <th>所在地</th>
            <th>招生专业</th>
            <th class="num-col">学制</th>
            <th class="num-col">普通名额</th>
            <th class="num-col">2026投档线</th>
            <th>风险标签</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="m in filteredMajors" :key="m.id">
            <td class="school-name" :title="m.schoolName">{{ m.schoolName }}</td>
            <td>
              <span class="school-type" :class="m.schoolType === '公办' ? 'public' : 'private'">
                {{ m.schoolType }}
              </span>
            </td>
            <td class="loc-cell">{{ m.location || '-' }}</td>
            <td class="major-name" :title="m.majorName">{{ m.majorName }}</td>
            <td class="num-col">{{ m.duration || '-' }}年</td>
            <td class="num-col">{{ m.normalQuota ?? '-' }}</td>
            <td class="num-col">{{ m.scoreLine2026 != null ? m.scoreLine2026.toFixed(2) : '-' }}</td>
            <td><RiskTag :label="m.riskLabel || 'unknown'" /></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useQueryStore } from '../stores/queryStore'
import RiskTag from './RiskTag.vue'

const store = useQueryStore()

const filteredMajors = computed(() => {
  let list = store.singleCodeMajors
  if (store.schoolName) {
    list = list.filter(m => m.schoolName?.includes(store.schoolName))
  }
  if (store.majorName) {
    list = list.filter(m => m.majorName?.includes(store.majorName))
  }
  return list
})
</script>

<style scoped>
.table-section {
  margin-top: var(--space-5);
  min-width: 0;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: var(--space-3);
  flex-wrap: wrap;
  gap: var(--space-2);
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.count-badge {
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  color: var(--text-muted);
  background: var(--surface-muted);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  border: 1px solid var(--border);
}

/* 表格滚动容器：只允许自身横向滚动 */
.table-scroll {
  width: 100%;
  max-width: 100%;
  overflow-x: auto;
  overscroll-behavior-inline: contain;
  -webkit-overflow-scrolling: touch;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

.single-code-table {
  table-layout: fixed;
  width: 100%;
  min-width: 880px;
}

/* 院校名称：单行省略 */
.school-name {
  font-weight: var(--weight-semibold);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--text-primary);
}

.loc-cell {
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 招生专业：最多两行 */
.major-name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}

.empty-state {
  text-align: center;
  padding: var(--space-7);
  color: var(--text-muted);
  font-size: var(--text-sm);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
}
</style>
