/**
 * 招生计划筛选与分组工具
 */

/**
 * 筛选包含指定代码的所有活跃专业
 * @param {Object} enrollmentPlan - enrollmentPlan.json 数据
 * @param {string} code - 用户代码（两位）
 * @returns {Array} 筛选后的专业列表
 */
export function filterByCode(enrollmentPlan, code) {
  if (!enrollmentPlan?.records) return []
  return enrollmentPlan.records.filter(r =>
    r.isActive && r.codes && r.codes.includes(code)
  )
}

/**
 * 将筛选结果分为单代码和交叉代码两组
 * @param {Array} majors - filterByCode 的返回值
 * @param {string} userCode - 用户代码
 * @returns {{ single: Array, cross: Array }}
 */
export function splitSingleCross(majors, userCode) {
  const single = []
  const cross = []
  for (const m of majors) {
    if (m.codes.length === 1) {
      single.push({ ...m, otherCodes: [] })
    } else {
      cross.push({
        ...m,
        otherCodes: m.codes.filter(c => c !== userCode)
      })
    }
  }
  return { single, cross }
}
