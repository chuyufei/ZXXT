<template>
  <div id="app">
    <!-- 顶部工具栏 -->
    <header class="top-toolbar">
      <div class="toolbar-left">
        <div class="eyebrow">2026 / 黑龙江专升本数据工作台</div>
        <h1 class="main-title">黑龙江专升本志愿填报择校系统</h1>
      </div>
      <div class="toolbar-right">
        <span class="mode-badge">
          {{ store.candidateType === 'normal' ? '普通考生模式' : '特殊考生模式' }}
        </span>
      </div>
    </header>

    <!-- 流程导航 -->
    <nav class="flow-nav">
      <div class="flow-step" :class="{ active: currentStep >= 1 }">
        <span class="step-num">01</span>
        <span class="step-label">输入信息</span>
      </div>
      <span class="flow-arrow">→</span>
      <div class="flow-step" :class="{ active: currentStep >= 2 }">
        <span class="step-num">02</span>
        <span class="step-label">查询位次</span>
      </div>
      <span class="flow-arrow">→</span>
      <div class="flow-step" :class="{ active: currentStep >= 3 }">
        <span class="step-num">03</span>
        <span class="step-label">对照专业</span>
      </div>
    </nav>

    <!-- 查询工作区：考生类型 + 输入表单 -->
    <section class="query-workspace">
      <CandidateTypeSelector />
      <InputForm />
    </section>

    <!-- 加载中 -->
    <div v-if="store.loading" class="loading">
      <div class="spinner"></div>
      <p>正在查询数据...</p>
    </div>

    <!-- 查询结果 -->
    <template v-if="!store.loading && store.hasResult">
      <!-- 名次查询结果 -->
      <RankCard />

      <!-- 分数找到时显示完整结果 -->
      <template v-if="store.rankResult?.found">
        <!-- 综合判定 -->
        <SummaryCard />

        <!-- 志愿排序说明 -->
        <SortHint />

        <!-- 单代码专业清单 -->
        <SingleCodeTable />

        <!-- 交叉代码专业清单 -->
        <CrossCodeTable v-if="store.crossCodeMajors.length > 0" />
      </template>
    </template>

    <!-- 数据来源与免责声明 -->
    <DataDisclaimer />

    <!-- 页脚 -->
    <footer class="app-footer">
      <p>黑龙江专升本择校系统 | 数据仅供参考，最终录取以官方发布为准</p>
    </footer>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useQueryStore } from './stores/queryStore'
import CandidateTypeSelector from './components/CandidateTypeSelector.vue'
import InputForm from './components/InputForm.vue'
import RankCard from './components/RankCard.vue'
import SummaryCard from './components/SummaryCard.vue'
import SortHint from './components/SortHint.vue'
import SingleCodeTable from './components/SingleCodeTable.vue'
import CrossCodeTable from './components/CrossCodeTable.vue'
import DataDisclaimer from './components/DataDisclaimer.vue'

const store = useQueryStore()

const currentStep = computed(() => {
  if (store.rankResult?.found && store.singleCodeMajors.length > 0) return 3
  if (store.hasResult) return 2
  return 1
})

onMounted(() => {
  store.loadManifest()
})
</script>

<style scoped>
/* === 顶部工具栏 === */
.top-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  min-height: var(--toolbar-height);
  padding: var(--space-5) 0 var(--space-4);
  border-bottom: 1px solid var(--border);
  flex-wrap: wrap;
  gap: var(--space-3);
}

.toolbar-left {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.eyebrow {
  font-size: var(--text-xs);
  color: var(--text-muted);
  font-weight: var(--weight-medium);
  letter-spacing: 0.03em;
}

.main-title {
  font-size: var(--text-xl);
  font-weight: var(--weight-bold);
  color: var(--text-primary);
  line-height: var(--leading-tight);
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.mode-badge {
  display: inline-flex;
  align-items: center;
  font-size: var(--text-sm);
  color: var(--primary);
  background: var(--primary-soft);
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  font-weight: var(--weight-medium);
  white-space: nowrap;
  border: 1px solid rgba(23, 111, 124, 0.15);
}

/* === 流程导航 === */
.flow-nav {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) 0;
  border-bottom: 1px solid var(--border);
}

.flow-step {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--text-muted);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  transition: color var(--transition-fast);
}

.flow-step.active {
  color: var(--primary);
}

.step-num {
  font-family: var(--font-mono);
  font-size: var(--text-xs);
  font-weight: var(--weight-semibold);
  opacity: 0.8;
}

.step-label {
  letter-spacing: 0.02em;
}

.flow-arrow {
  color: var(--border-strong);
  font-size: var(--text-sm);
}

/* === 查询工作区 === */
.query-workspace {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  margin-top: var(--space-5);
  overflow: hidden;
}

/* === 加载 === */
.loading {
  text-align: center;
  padding: var(--space-7);
  color: var(--text-muted);
}

/* === 页脚 === */
.app-footer {
  text-align: center;
  padding: var(--space-5) 0;
  margin-top: var(--space-5);
  border-top: 1px solid var(--border);
  font-size: var(--text-xs);
  color: var(--text-muted);
}

/* === 移动端 === */
@media (max-width: 767px) {
  .top-toolbar {
    flex-direction: column;
    align-items: flex-start;
    min-height: auto;
  }

  .toolbar-right {
    align-self: flex-start;
  }

  .main-title {
    font-size: var(--text-lg);
  }

  .flow-nav {
    gap: var(--space-2);
    overflow-x: auto;
    white-space: nowrap;
    -webkit-overflow-scrolling: touch;
  }

  .step-label {
    font-size: var(--text-xs);
  }
}
</style>
