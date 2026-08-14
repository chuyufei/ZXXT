/**
 * 风险标签判定工具
 * 实现 PRD 6.8 风险标签系统的全部逻辑
 */

/**
 * 单代码专业风险标签
 * @param {number|null} normalQuota - 普通名额
 * @param {Object} rankRange - { lower, upper } 名次范围
 * @returns {'safe'|'target'|'risk'|'unknown'}
 */
export function labelSingleCode(normalQuota, rankRange) {
  if (normalQuota === null || normalQuota === undefined || normalQuota <= 0) return 'unknown'
  if (!rankRange || !rankRange.found) return 'unknown'
  const { lower, upper } = rankRange
  if (upper <= normalQuota) return 'safe'       // 名次上界 ≤ 名额
  if (lower <= normalQuota) return 'target'      // 名次下界 ≤ 名额 < 上界
  return 'risk'                                   // 名次下界 > 名额
}

/**
 * 单代码兜底判定
 * @param {Array} singleCodeMajors - 单代码专业列表（已标注 riskLabel）
 * @param {Object} rankRange - 名次范围
 * @returns {Object} { sumSingle, rankUpper, canBottomLine, message }
 */
export function calculateBottomLine(singleCodeMajors, rankRange) {
  const sumSingle = singleCodeMajors.reduce(
    (sum, m) => sum + (m.normalQuota || 0), 0
  )
  const rankUpper = rankRange?.upper || 0
  const canBottomLine = sumSingle >= rankUpper
  return {
    sumSingle,
    rankUpper,
    canBottomLine,
    message: canBottomLine
      ? '单代码专业可兜底——仅靠只招本代码的专业，您的名次也在招生名额范围内，至少有一个学校可去'
      : '单代码专业无法兜底——建议关注交叉代码专业'
  }
}

/**
 * 交叉代码专业风险标签
 * @param {number|null} normalQuota - 普通名额
 * @param {Array} rankResults - 各代码的排名结果 [{ code, found, lower, upper, isOwn }]
 * @returns {'safe'|'target'|'risk'|'unknown'}
 */
export function labelCrossCode(normalQuota, rankResults) {
  if (normalQuota === null || normalQuota === undefined || normalQuota <= 0) return 'unknown'
  const validResults = rankResults.filter(r => r.found)
  if (validResults.length === 0) return 'unknown'

  const allSafe = validResults.every(r => r.upper <= normalQuota)
  const ownResult = validResults.find(r => r.isOwn)

  if (allSafe) return 'safe'
  if (ownResult && ownResult.upper <= normalQuota) return 'target'
  if (ownResult && ownResult.lower > normalQuota) return 'risk'
  return 'target'
}

/**
 * 整体风险标签
 * @param {Array} singleCodeMajors - 单代码专业列表
 * @param {Object} bottomLine - calculateBottomLine 的返回值
 * @param {Array} crossCodeMajors - 交叉代码专业列表
 * @returns {'safe'|'target'|'risk'}
 */
export function calculateOverallRisk(singleCodeMajors, bottomLine, crossCodeMajors) {
  const allMajors = [...singleCodeMajors, ...crossCodeMajors]
  const safeCount = allMajors.filter(m => m.riskLabel === 'safe').length
  const targetCount = allMajors.filter(m => m.riskLabel === 'target').length
  const riskCount = allMajors.filter(m => m.riskLabel === 'risk').length

  if (bottomLine?.canBottomLine && safeCount >= 3) return 'safe'
  if (riskCount === allMajors.length && allMajors.length > 0) return 'risk'
  if (safeCount >= 1 || targetCount >= 1) return 'target'
  return 'risk'
}

/**
 * 获取风险标签的中文显示文本
 * @param {string} label
 * @returns {string}
 */
export function getRiskLabel(label) {
  const map = {
    safe: '安全',
    target: '目标',
    risk: '风险',
    unknown: '数据不足'
  }
  return map[label] || '未知'
}

/**
 * 获取风险标签的 CSS 类名
 * @param {string} label
 * @returns {string}
 */
export function getRiskClass(label) {
  const map = {
    safe: 'tag-safe',
    target: 'tag-target',
    risk: 'tag-risk',
    unknown: 'tag-insufficient'
  }
  return map[label] || 'tag-risk'
}
