/**
 * 排序工具
 * 实现 PRD 6.9 志愿排序建议规则
 */

/**
 * 对专业列表排序
 * 规则：1.公办在前 2.投档线从高到低 3.投档线缺失排末尾 4.单代码优先
 * @param {Array} majors - 专业列表
 * @returns {Array} 排序后的新数组
 */
export function sortMajors(majors) {
  return [...majors].sort((a, b) => {
    // 1. 公办在前，民办在后
    const aPublic = a.schoolType === '公办' ? 0 : 1
    const bPublic = b.schoolType === '公办' ? 0 : 1
    if (aPublic !== bPublic) return aPublic - bPublic

    // 2. 投档线从高到低（缺失排末尾）
    const aScore = a.scoreLine2026 ?? -1
    const bScore = b.scoreLine2026 ?? -1
    if (aScore !== bScore) return bScore - aScore

    // 3. 单代码优先于交叉代码
    if (!a.isCrossCode && b.isCrossCode) return -1
    if (a.isCrossCode && !b.isCrossCode) return 1

    return 0
  })
}
