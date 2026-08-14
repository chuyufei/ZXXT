/**
 * 代码标准化工具
 * 将各种格式的代码输入统一为两位数字字符串
 */

/**
 * 将用户输入标准化为两位代码
 * 支持 "1" "01" "1." " 18 " 等格式
 * @param {string|number} raw - 用户输入
 * @returns {string} 两位代码，如 "01"，无效时返回空字符串
 */
export function normalizeCode(raw) {
  if (raw === null || raw === undefined) return ''
  const num = parseInt(String(raw).replace(/\D/g, ''))
  if (isNaN(num) || num < 1 || num > 54) return ''
  return String(num).padStart(2, '0')
}

/**
 * 验证代码在指定类型的一分一段表中是否可用
 * @param {string} code - 两位代码
 * @param {Object} manifest - manifest.json 数据
 * @param {string} type - 'normal' | 'special'
 * @returns {{ valid: boolean, reason: string }}
 */
export function validateCode(code, manifest, type) {
  if (!code) {
    return { valid: false, reason: '请输入专业类别代码' }
  }
  const codeInfo = manifest?.codes?.[code]
  if (!codeInfo) {
    return { valid: false, reason: `代码 ${code} 不存在（有效范围 01-54）` }
  }
  if (type === 'normal' && !codeInfo.hasNormalTable) {
    return { valid: false, reason: `代码 ${code}（${codeInfo.name || '未命名'}）在普通类型一分一段表中无数据，请核实代码或切换为特殊考生` }
  }
  if (type === 'special' && !codeInfo.hasSpecialTable) {
    return { valid: false, reason: `代码 ${code}（${codeInfo.name || '未命名'}）在特殊类型一分一段表中无数据，请核实代码或切换为普通考生` }
  }
  return { valid: true, reason: '' }
}

/**
 * 验证成绩输入
 * @param {number} score
 * @returns {{ valid: boolean, reason: string }}
 */
export function validateScore(score) {
  if (score === null || score === undefined || score === '') {
    return { valid: false, reason: '请输入总成绩' }
  }
  const num = Number(score)
  if (isNaN(num)) {
    return { valid: false, reason: '成绩必须为数字' }
  }
  if (num < 0 || num > 300) {
    return { valid: false, reason: '成绩应在 0-300 之间' }
  }
  return { valid: true, reason: '' }
}
