/**
 * 数据加载层
 * 负责从服务器加载 JSON 数据文件，带内存缓存
 */

const cache = new Map()

/**
 * fetch JSON 封装，带内存缓存
 * @param {string} url
 * @returns {Promise<Object>}
 */
async function fetchJSON(url) {
  if (cache.has(url)) return cache.get(url)
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`数据加载失败: ${url} (${response.status})`)
  }
  const data = await response.json()
  cache.set(url, data)
  return data
}

export const dataLoader = {
  /**
   * 加载代码元数据索引
   * @returns {Promise<Object>}
   */
  async loadManifest() {
    return fetchJSON('./data/manifest.json')
  },

  /**
   * 加载指定类型和代码的一分一段表
   * @param {string} type - 'normal' | 'special'
   * @param {string} code - 两位代码，如 '18'
   * @returns {Promise<Object>}
   */
  async loadScoreTable(type, code) {
    return fetchJSON(`./data/scoreTables/${type}/${code}.json`)
  },

  /**
   * 批量加载多个一分一段表（用于交叉代码分析）
   * @param {string} type - 'normal' | 'special'
   * @param {string[]} codes - 代码数组
   * @returns {Promise<Object[]>} 按传入顺序返回的一分一段表数组
   */
  async loadScoreTables(type, codes) {
    const promises = codes.map(code => this.loadScoreTable(type, code))
    return Promise.all(promises)
  },

  /**
   * 加载招生计划表
   * @returns {Promise<Object>}
   */
  async loadEnrollmentPlan() {
    return fetchJSON('./data/enrollmentPlan.json')
  },

  /**
   * 加载专业对照表
   * @returns {Promise<Object>}
   */
  async loadMajorMapping() {
    return fetchJSON('./data/majorMapping.json')
  },

  /**
   * 清除缓存
   */
  clearCache() {
    cache.clear()
  }
}
