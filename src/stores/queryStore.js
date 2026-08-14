/**
 * 全局查询状态管理
 * 编排完整的查询流程：输入 → 排名查询 → 计划筛选 → 分组 → 风险标签 → 排序
 */

import { defineStore, acceptHMRUpdate } from 'pinia'
import { ref, computed, watch } from 'vue'
import { dataLoader } from '../api/dataLoader'
import { normalizeCode, validateCode, validateScore } from '../utils/codeNormalizer'
import { getRankRange, formatRankDescription } from '../utils/rankCalculator'
import { filterByCode, splitSingleCross } from '../utils/planFilter'
import {
  labelSingleCode,
  calculateBottomLine,
  labelCrossCode,
  calculateOverallRisk
} from '../utils/riskLabeler'
import { sortMajors } from '../utils/sorter'

export const useQueryStore = defineStore('query', () => {
  // === 输入状态 ===
  const candidateType = ref('normal')  // 'normal' | 'special'
  const inputCode = ref('')
  const normalizedCode = ref('')
  const score = ref(null)
  const schoolName = ref('')
  const majorName = ref('')

  // === 查询结果 ===
  const rankResult = ref(null)
  const singleCodeMajors = ref([])
  const crossCodeMajors = ref([])
  const summary = ref(null)
  const overallRisk = ref('')
  const warnings = ref([])

  // === 交叉代码详情缓存 ===
  // key: major id, value: { rankResults, riskLabel }
  const crossCodeDetails = ref({})

  // === 加载状态 ===
  const loading = ref(false)
  const loadingDetail = ref(false)
  const error = ref(null)

  // === 元数据 ===
  const manifest = ref(null)
  const categoryName = ref('')

  // === 计算属性 ===
  const hasResult = computed(() => rankResult.value !== null)
  const rankDescription = computed(() => {
    if (!rankResult.value) return ''
    return formatRankDescription(rankResult.value)
  })

  // === Actions ===

  /**
   * 加载 manifest（应用启动时调用）
   */
  async function loadManifest() {
    try {
      manifest.value = await dataLoader.loadManifest()
    } catch (e) {
      console.error('加载 manifest 失败:', e)
    }
  }

  /**
   * 切换考生类型
   */
  function setCandidateType(type) {
    candidateType.value = type
    resetResults()
  }

  /**
   * 标准化代码输入
   */
  function updateCode(raw) {
    const oldCode = normalizedCode.value
    inputCode.value = raw
    normalizedCode.value = normalizeCode(raw)
    if (manifest.value && normalizedCode.value) {
      const info = manifest.value.codes[normalizedCode.value]
      categoryName.value = info?.name || ''
    } else {
      categoryName.value = ''
    }
    // BUG-005 fix: 输入变化时自动清除之前的错误提示
    error.value = null
    // BUG-004 fix: 代码变化时清除旧的查询结果，避免显示与新代码不匹配的数据
    if (oldCode !== normalizedCode.value && rankResult.value) {
      resetResults()
    }
  }

  /**
   * 重置查询结果
   */
  function resetResults() {
    rankResult.value = null
    singleCodeMajors.value = []
    crossCodeMajors.value = []
    summary.value = null
    overallRisk.value = ''
    warnings.value = []
    crossCodeDetails.value = {}
    error.value = null
  }

  /**
   * 执行完整查询
   */
  async function executeQuery() {
    // BUG-002 fix: 区分"未输入"和"输入了无效代码"
    if (!inputCode.value || !String(inputCode.value).trim()) {
      resetResults()
      error.value = '请输入专业类别代码'
      return
    }
    if (!normalizedCode.value) {
      resetResults()
      error.value = `代码"${inputCode.value}"无效，请输入 01-54 之间的有效代码`
      return
    }

    // 验证代码在对应类型的一分一段表中是否可用
    const codeValidation = validateCode(normalizedCode.value, manifest.value, candidateType.value)
    if (!codeValidation.valid) {
      resetResults()  // BUG-003 fix: 验证失败时清空旧结果
      error.value = codeValidation.reason
      return
    }
    const scoreValidation = validateScore(score.value)
    if (!scoreValidation.valid) {
      resetResults()  // BUG-003 fix: 验证失败时清空旧结果
      error.value = scoreValidation.reason
      return
    }

    loading.value = true
    error.value = null
    resetResults()

    try {
      // 1. 加载一分一段表
      const scoreTable = await dataLoader.loadScoreTable(
        candidateType.value,
        normalizedCode.value
      )

      // 2. 计算名次范围
      rankResult.value = getRankRange(scoreTable, Number(score.value))

      if (!rankResult.value.found) {
        loading.value = false
        return
      }

      // 3. 加载招生计划
      const plan = await dataLoader.loadEnrollmentPlan()

      // 4. 筛选可报专业
      const filtered = filterByCode(plan, normalizedCode.value)

      // 5. 分组
      const { single, cross } = splitSingleCross(filtered, normalizedCode.value)

      // 6. 单代码专业：标注风险标签
      for (const m of single) {
        m.riskLabel = labelSingleCode(m.normalQuota, rankResult.value)
      }

      // 7. 兜底判定
      summary.value = calculateBottomLine(single, rankResult.value)

      // 8. 交叉代码专业：先标注基础风险（仅本代码维度）
      for (const m of cross) {
        m.riskLabel = labelSingleCode(m.normalQuota, rankResult.value)
      }

      // 9. 整体风险
      overallRisk.value = calculateOverallRisk(single, summary.value, cross)

      // 10. 排序
      singleCodeMajors.value = sortMajors(single)
      crossCodeMajors.value = sortMajors(cross)

      // 11. 收集警告
      collectWarnings(scoreTable, plan)

    } catch (e) {
      error.value = `查询出错: ${e.message}`
      console.error(e)
    } finally {
      loading.value = false
    }
  }

  /**
   * 加载交叉代码专业详情（展开时调用）
   * @param {number} majorId - 专业 ID
   */
  async function loadCrossCodeDetail(majorId) {
    const major = crossCodeMajors.value.find(m => m.id === majorId)
    if (!major) return

    // 如果已缓存，直接返回
    if (crossCodeDetails.value[majorId]) return

    loadingDetail.value = true
    try {
      // 加载所有交叉代码的一分一段表
      const allCodes = major.codes
      const tables = await dataLoader.loadScoreTables(candidateType.value, allCodes)

      // 查询各代码的排名
      const rankResults = []
      for (let i = 0; i < allCodes.length; i++) {
        const code = allCodes[i]
        const table = tables[i]
        const result = getRankRange(table, Number(score.value))
        rankResults.push({
          code,
          categoryName: table.categoryName,
          ...result,
          isOwn: code === normalizedCode.value
        })
      }

      // 计算交叉代码风险标签
      const riskLabel = labelCrossCode(major.normalQuota, rankResults)

      crossCodeDetails.value = {
        ...crossCodeDetails.value,
        [majorId]: { rankResults, riskLabel }
      }

      // 更新该专业的风险标签
      const idx = crossCodeMajors.value.findIndex(m => m.id === majorId)
      if (idx !== -1) {
        crossCodeMajors.value[idx].riskLabel = riskLabel
      }
    } catch (e) {
      console.error('加载交叉代码详情失败:', e)
    } finally {
      loadingDetail.value = false
    }
  }

  /**
   * 辅助核对：根据专科专业反查推荐代码
   * @param {string} majorKeyword - 专科专业关键词
   * @returns {Promise<Array>} 推荐代码列表
   */
  async function lookupCodeByMajor(majorKeyword) {
    if (!majorKeyword || majorKeyword.trim().length < 2) return []
    try {
      const mapping = await dataLoader.loadMajorMapping()
      const matches = mapping.records.filter(r =>
        r.majorName && r.majorName.includes(majorKeyword.trim())
      )
      // 去重，按代码分组
      const codeMap = {}
      for (const m of matches) {
        if (m.targetCode && !codeMap[m.targetCode]) {
          codeMap[m.targetCode] = {
            code: m.targetCode,
            categoryName: m.targetCategoryName
          }
        }
      }
      return Object.values(codeMap)
    } catch (e) {
      console.error('专业对照查询失败:', e)
      return []
    }
  }

  /**
   * 收集警告信息
   */
  function collectWarnings(scoreTable, plan) {
    const warns = []

    // 代码缺失警告
    if (scoreTable.totalCount === 0) {
      warns.push({
        type: 'error',
        message: `代码 ${normalizedCode.value} 的一分一段表数据为空`
      })
    }

    // 专业对照表年份不匹配
    warns.push({
      type: 'warning',
      message: '专业对照表为 2025 年数据，招生计划与一分一段为 2026 年数据。若 2026 年专业对照有调整，请以官方最新发布为准。'
    })

    // 投档线缺失
    const missingScoreLine = [...singleCodeMajors.value, ...crossCodeMajors.value]
      .filter(m => m.scoreLine2026 === null).length
    if (missingScoreLine > 0) {
      warns.push({
        type: 'warning',
        message: `${missingScoreLine} 个专业的 2026 年投档线数据缺失，已排在末尾显示`
      })
    }

    // 停招专业（被过滤的）
    const inactiveCount = plan.records.filter(r =>
      !r.isActive && r.codes && r.codes.includes(normalizedCode.value)
    ).length
    if (inactiveCount > 0) {
      warns.push({
        type: 'info',
        message: `${inactiveCount} 个专业 2026 年已停招，已从结果中过滤`
      })
    }

    warnings.value = warns
  }

  // BUG-004 fix: 使用 watch 监听代码变化，可靠地清除旧查询结果
  watch(normalizedCode, (newCode, oldCode) => {
    if (oldCode !== newCode && rankResult.value) {
      resetResults()
    }
  })

  return {
    // 状态
    candidateType,
    inputCode,
    normalizedCode,
    score,
    schoolName,
    majorName,
    rankResult,
    singleCodeMajors,
    crossCodeMajors,
    summary,
    overallRisk,
    warnings,
    crossCodeDetails,
    loading,
    loadingDetail,
    error,
    manifest,
    categoryName,
    // 计算属性
    hasResult,
    rankDescription,
    // Actions
    loadManifest,
    setCandidateType,
    updateCode,
    resetResults,
    executeQuery,
    loadCrossCodeDetail,
    lookupCodeByMajor
  }
})

// HMR support for development
if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useQueryStore, import.meta.hot))
}
