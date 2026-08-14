<template>
  <div class="input-form">
    <!-- 主输入行：只包含 label + input + button -->
    <div class="form-row main-row">
      <div class="form-group">
        <label>专业类别代码</label>
        <input
          v-model="codeInput"
          type="text"
          class="code-input"
          placeholder="如 18 或 01"
          maxlength="3"
          @input="onCodeInput"
          @keyup.enter="onQuery"
        />
      </div>

      <div class="form-group">
        <label>总成绩</label>
        <input
          v-model.number="scoreInput"
          type="number"
          placeholder="0-300"
          min="0"
          max="300"
          @keyup.enter="onQuery"
        />
      </div>

      <button
        class="btn btn-primary query-btn"
        :disabled="store.loading"
        @click="onQuery"
      >
        {{ store.loading ? '查询中...' : '查询' }}
      </button>
    </div>

    <!-- 代码识别提示：独立行，不参与主行高度计算 -->
    <div v-if="store.categoryName" class="code-hint-row valid">
      {{ store.normalizedCode }} · {{ store.categoryName }}
    </div>
    <div v-else-if="codeInput && !store.categoryName && !store.error" class="code-hint-row invalid">
      代码无效或不存在
    </div>

    <!-- 可选筛选 -->
    <div class="form-row optional-row">
      <div class="form-group">
        <label>院校名称（可选筛选）</label>
        <input
          v-model="schoolInput"
          type="text"
          placeholder="如 哈尔滨师范大学"
        />
      </div>
      <div class="form-group">
        <label>专业名称（可选筛选）</label>
        <input
          v-model="majorInput"
          type="text"
          placeholder="如 计算机科学与技术"
        />
      </div>
    </div>

    <!-- 辅助核对 -->
    <details class="lookup-section">
      <summary>辅助核对：不知道代码？输入专科专业名称查找</summary>
      <div class="lookup-row">
        <input
          v-model="lookupKeyword"
          type="text"
          placeholder="输入专科专业关键词，如 护理、机电"
          @keyup.enter="onLookup"
        />
        <button class="btn btn-secondary" @click="onLookup">查找代码</button>
      </div>
      <div v-if="lookupResults.length > 0" class="lookup-results">
        <div
          v-for="item in lookupResults"
          :key="item.code"
          class="lookup-item"
          @click="selectCode(item.code)"
        >
          <span class="lookup-code">{{ item.code }}</span>
          <span class="lookup-name">{{ item.categoryName }}</span>
        </div>
      </div>
      <div v-else-if="lookupSearched" class="lookup-empty">
        未找到匹配的专业，请尝试其他关键词
      </div>
    </details>

    <!-- 错误提示 -->
    <div v-if="store.error" class="alert alert-error form-error">
      {{ store.error }}
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useQueryStore } from '../stores/queryStore'

const store = useQueryStore()

const codeInput = ref(store.inputCode)
const scoreInput = ref(store.score)
const schoolInput = ref(store.schoolName)
const majorInput = ref(store.majorName)
const lookupKeyword = ref('')
const lookupResults = ref([])
const lookupSearched = ref(false)

function onCodeInput() {
  store.updateCode(codeInput.value)
}

function onQuery() {
  store.score = scoreInput.value
  store.schoolName = schoolInput.value
  store.majorName = majorInput.value
  store.executeQuery()
}

async function onLookup() {
  lookupSearched.value = true
  lookupResults.value = await store.lookupCodeByMajor(lookupKeyword.value)
}

function selectCode(code) {
  codeInput.value = code
  store.updateCode(code)
  lookupKeyword.value = ''
  lookupResults.value = []
  lookupSearched.value = false
}

watch(() => store.inputCode, (val) => {
  if (val !== codeInput.value) codeInput.value = val
})
</script>

<style scoped>
.input-form {
  padding: var(--space-4) var(--space-5) var(--space-5);
}

@media (min-width: 768px) {
  .input-form {
    padding: var(--space-5) var(--space-6) var(--space-6);
  }
}

/* 主表单行 */
.form-row {
  display: grid;
  gap: var(--space-4);
  align-items: end;
}

.form-row > * {
  min-width: 0;
}

@media (min-width: 768px) {
  .main-row {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 96px;
    align-items: end;
  }

  .optional-row {
    grid-template-columns: 1fr 1fr;
  }
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.form-group label {
  font-size: var(--text-xs);
  color: var(--text-secondary);
  font-weight: var(--weight-medium);
  letter-spacing: 0.02em;
}

.code-input {
  font-family: var(--font-mono);
}

/* 代码识别提示：独立行，不影响主行对齐 */
.code-hint-row {
  font-size: var(--text-xs);
  margin-top: var(--space-2);
  font-family: var(--font-mono);
  padding-left: 2px;
}

.code-hint-row.valid {
  color: var(--primary);
}

.code-hint-row.invalid {
  color: var(--risk);
}

.query-btn {
  white-space: nowrap;
  height: 42px;
}

/* 可选筛选行 */
.optional-row {
  margin-top: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px dashed var(--border);
}

/* 辅助核对区域 */
.lookup-section {
  margin-top: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px dashed var(--border);
}

.lookup-section summary {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  cursor: pointer;
  user-select: none;
  font-weight: var(--weight-medium);
}

.lookup-section summary:hover {
  color: var(--primary);
}

.lookup-row {
  display: flex;
  gap: var(--space-2);
  margin-top: var(--space-3);
}

.lookup-row input {
  flex: 1;
  min-width: 0;
}

.lookup-results {
  margin-top: var(--space-3);
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.lookup-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  background: var(--primary-soft);
  border: 1px solid rgba(23, 111, 124, 0.15);
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: var(--text-sm);
  transition: background var(--transition-fast);
}

.lookup-item:hover {
  background: rgba(23, 111, 124, 0.12);
}

.lookup-code {
  font-weight: var(--weight-semibold);
  color: var(--primary);
  font-family: var(--font-mono);
}

.lookup-name {
  color: var(--text-secondary);
}

.lookup-empty {
  margin-top: var(--space-2);
  font-size: var(--text-sm);
  color: var(--text-muted);
}

.form-error {
  margin-top: var(--space-3);
}

/* 移动端 */
@media (max-width: 767px) {
  .query-btn {
    width: 100%;
  }

  .lookup-item {
    min-height: 44px;
    display: inline-flex;
    align-items: center;
  }
}
</style>
