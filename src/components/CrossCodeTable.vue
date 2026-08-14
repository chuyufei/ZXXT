<template>
  <div class="table-section">
    <div class="table-header">
      <div class="header-left">
        <span class="section-eyebrow">03 对照专业</span>
        <h3 class="section-title">交叉代码专业清单</h3>
      </div>
      <span class="count-badge">{{ filteredMajors.length }} 个专业</span>
    </div>

    <div v-if="filteredMajors.length === 0" class="empty-state">
      暂无可显示的交叉代码专业
    </div>

    <div v-else class="table-scroll">
      <table class="cross-code-table">
        <colgroup>
          <col style="width: 44px" />
          <col style="width: 170px" />
          <col style="width: 72px" />
          <col style="width: 180px" />
          <col style="width: auto" />
          <col style="width: 88px" />
          <col style="width: 108px" />
          <col style="width: 96px" />
        </colgroup>
        <thead>
          <tr>
            <th class="expand-col"></th>
            <th>院校名称</th>
            <th>性质</th>
            <th>招生专业</th>
            <th>代码列表</th>
            <th class="num-col">普通名额</th>
            <th class="num-col">2026投档线</th>
            <th>风险标签</th>
          </tr>
        </thead>
        <tbody>
          <template v-for="m in filteredMajors" :key="m.id">
            <tr
              class="expand-row"
              :class="{ expanded: expandedIds.has(m.id) }"
              @click="toggleExpand(m.id)"
            >
              <td class="expand-col">
                <ChevronRight
                  class="chevron-icon"
                  :class="{ open: expandedIds.has(m.id) }"
                  :size="16"
                />
              </td>
              <td class="school-name" :title="m.schoolName">{{ m.schoolName }}</td>
              <td>
                <span class="school-type" :class="m.schoolType === '公办' ? 'public' : 'private'">
                  {{ m.schoolType }}
                </span>
              </td>
              <td class="major-name" :title="m.majorName">{{ m.majorName }}</td>
              <td class="codes-cell">
                <div class="code-chip-list">
                  <span
                    v-for="code in m.codes"
                    :key="code"
                    class="code-chip"
                    :class="{ 'own-code-chip': code === store.normalizedCode }"
                  >
                    {{ code }}
                  </span>
                </div>
              </td>
              <td class="num-col">{{ m.normalQuota ?? '-' }}</td>
              <td class="num-col">{{ m.scoreLine2026 != null ? m.scoreLine2026.toFixed(2) : '-' }}</td>
              <td><RiskTag :label="m.riskLabel || 'unknown'" /></td>
            </tr>
            <tr v-if="expandedIds.has(m.id)" class="detail-row">
              <td colspan="8">
                <CrossCodeDetail
                  :major="m"
                  :detail="store.crossCodeDetails[m.id]"
                  :loading="store.loadingDetail"
                />
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>

    <p v-if="filteredMajors.length > 0" class="table-hint">
      点击行展开查看各代码排名对照 · 交叉代码专业由多个类别代码共同竞争名额
    </p>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { ChevronRight } from 'lucide-vue-next'
import { useQueryStore } from '../stores/queryStore'
import RiskTag from './RiskTag.vue'
import CrossCodeDetail from './CrossCodeDetail.vue'

const store = useQueryStore()
const expandedIds = reactive(new Set())

const filteredMajors = computed(() => {
  let list = store.crossCodeMajors
  if (store.schoolName) {
    list = list.filter(m => m.schoolName?.includes(store.schoolName))
  }
  if (store.majorName) {
    list = list.filter(m => m.majorName?.includes(store.majorName))
  }
  return list
})

async function toggleExpand(majorId) {
  if (expandedIds.has(majorId)) {
    expandedIds.delete(majorId)
  } else {
    expandedIds.add(majorId)
    if (!store.crossCodeDetails[majorId]) {
      await store.loadCrossCodeDetail(majorId)
    }
  }
}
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

.cross-code-table {
  table-layout: fixed;
  width: 100%;
  min-width: 980px;
}

.expand-col {
  width: 44px;
  text-align: center;
}

.expand-row {
  cursor: pointer;
}

.expand-row.expanded {
  background: var(--surface-muted);
}

.chevron-icon {
  color: var(--text-muted);
  transition: transform var(--transition-fast);
  vertical-align: middle;
}

.chevron-icon.open {
  transform: rotate(90deg);
}

.detail-row > td {
  padding: 0;
  border-bottom: 1px solid var(--border);
  background: var(--surface-muted);
}

/* 院校名称：单行省略 */
.school-name {
  font-weight: var(--weight-semibold);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: var(--text-primary);
}

/* 招生专业：最多两行 */
.major-name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}

/* 代码列表：允许换行 */
.codes-cell {
  white-space: normal;
  min-width: 0;
}

.code-chip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  max-width: 100%;
}

.code-chip {
  flex: 0 0 auto;
  margin: 0;
  font-size: var(--text-xs);
  padding: 1px var(--space-2);
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-weight: var(--weight-medium);
}

.own-code-chip {
  background: var(--primary);
  border-color: var(--primary);
  color: #ffffff;
  font-weight: var(--weight-semibold);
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

.table-hint {
  margin-top: var(--space-3);
  font-size: var(--text-xs);
  color: var(--text-muted);
  text-align: center;
}

/* 移动端：展开行点击目标至少 44px */
@media (max-width: 767px) {
  .expand-row > td {
    padding-top: 13px;
    padding-bottom: 13px;
  }
}
</style>
