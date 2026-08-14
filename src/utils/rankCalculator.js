/**
 * 名次范围计算工具
 * 在一分一段表中查询指定分数的名次范围
 */

/**
 * 二分查找（分数降序排列）
 * @param {Array} entries - 一分一段表 entries，按 score 降序
 * @param {number} score - 目标分数
 * @returns {number} 找到的索引，未找到返回 -1
 */
function binarySearch(entries, score) {
  let left = 0
  let right = entries.length - 1
  while (left <= right) {
    const mid = Math.floor((left + right) / 2)
    if (entries[mid].score === score) return mid
    if (entries[mid].score > score) {
      left = mid + 1  // 降序，更小的分数在右边
    } else {
      right = mid - 1 // 降序，更大的分数在左边
    }
  }
  return -1
}

/**
 * 在一分一段表中查询指定分数的名次范围
 * @param {Object} scoreTable - 一分一段表 JSON
 * @param {number} score - 考生成绩
 * @returns {Object} 查询结果
 *   - found: boolean 是否找到精确分数
 *   - lower: number 名次下界
 *   - upper: number 名次上界
 *   - count: number 同分人数
 *   - cumulative: number 累计人数
 *   - totalCount: number 该代码考生总数
 *   - nearbyScores: Array 附近分数（未找到时）
 */
export function getRankRange(scoreTable, score) {
  if (!scoreTable || !scoreTable.entries || scoreTable.entries.length === 0) {
    return { found: false, error: '一分一段表数据为空' }
  }

  const entries = scoreTable.entries
  const index = binarySearch(entries, score)

  if (index === -1) {
    // 精确分数不存在，找最接近的两个分数
    let lower = null  // 比目标分数低的最近分数
    let higher = null // 比目标分数高的最近分数
    for (const entry of entries) {
      if (entry.score < score && (!lower || entry.score > lower.score)) {
        lower = entry
      }
      if (entry.score > score && (!higher || entry.score < higher.score)) {
        higher = entry
      }
    }
    return {
      found: false,
      score,
      nearbyScores: [higher, lower].filter(s => s !== null),
      totalCount: scoreTable.totalCount
    }
  }

  const entry = entries[index]
  // 名次上界 = 该分数的累计人数
  const upper = entry.cumulative
  // 名次下界 = 比该分数低一档的累计人数 + 1
  // entries 降序排列，index+1 是下一个更低的分数
  const lower = index < entries.length - 1
    ? entries[index + 1].cumulative + 1
    : 1  // 如果是最低分，下界为 1

  return {
    found: true,
    score: entry.score,
    count: entry.count,
    cumulative: entry.cumulative,
    lower,
    upper,
    totalCount: scoreTable.totalCount
  }
}

/**
 * 获取名次范围的通俗描述
 * @param {Object} result - getRankRange 的返回值
 * @returns {string}
 */
export function formatRankDescription(result) {
  if (!result.found) {
    const nearby = result.nearbyScores || []
    if (nearby.length > 0) {
      const scores = nearby.map(s => `${s.score}分`).join('、')
      return `该分数在一分一段表中无记录，请核实成绩。最接近的分数：${scores}`
    }
    return '该分数在一分一段表中无记录，请核实成绩'
  }
  if (result.lower === result.upper) {
    return `您的分数在同代码考生中排第 ${result.lower} 名`
  }
  return `您的分数在同代码考生中排第 ${result.lower} 到 ${result.upper} 名之间，同分共有 ${result.count} 人`
}
