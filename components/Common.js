/**
 * 通用工具组件
 * 
 * 提供消息分片、格式化、路径处理等通用工具
 */

import lodash from 'lodash'

class Common {
  /**
   * 消息分片（QQ 单条消息长度限制）
   * 
   * @param {string} msg 消息内容
   * @param {number} maxLength 最大长度（默认 4500，QQ 限制约 4500 字符）
   * @returns {string[]} 分片后的消息数组
   */
  static splitMessage(msg, maxLength = 4500) {
    if (!msg || msg.length <= maxLength) {
      return [msg]
    }

    const chunks = []
    let remaining = msg

    while (remaining.length > 0) {
      if (remaining.length <= maxLength) {
        chunks.push(remaining)
        break
      }

      // 尝试在换行符处分割
      let splitIndex = remaining.lastIndexOf('\n', maxLength)
      if (splitIndex === -1 || splitIndex < maxLength * 0.5) {
        // 找不到合适的换行符，强制分割
        splitIndex = maxLength
      }

      chunks.push(remaining.slice(0, splitIndex))
      remaining = remaining.slice(splitIndex)
    }

    return chunks
  }

  /**
   * 格式化错误消息（友好提示）
   * 
   * @param {Error|string} err 错误对象或消息
   * @returns {string} 格式化后的消息
   */
  static formatError(err) {
    const msg = typeof err === 'string' ? err : err.message || String(err)
    
    // 常见错误映射
    const errorMap = {
      'ETIMEDOUT': '连接超时，请检查网络',
      'ECONNREFUSED': '连接被拒绝，daemon 可能未启动',
      'ENOENT': '文件不存在',
      'EACCES': '权限不足'
    }

    for (const [key, value] of Object.entries(errorMap)) {
      if (msg.includes(key)) {
        return value
      }
    }

    return `错误: ${msg}`
  }

  /**
   * 路径规范化（跨平台）
   * 
   * @param {string} p 路径
   * @returns {string} 规范化后的路径
   */
  static normalizePath(p) {
    return p.replace(/\\/g, '/').replace(/\/+/g, '/')
  }

  /**
   * 安全解析 JSON（失败返回默认值）
   * 
   * @param {string} str JSON 字符串
   * @param {*} defaultValue 默认值
   * @returns {*} 解析结果或默认值
   */
  static safeJsonParse(str, defaultValue = null) {
    try {
      return JSON.parse(str)
    } catch {
      return defaultValue
    }
  }

  /**
   * 延迟执行
   * 
   * @param {number} ms 毫秒数
   * @returns {Promise} Promise
   */
  static sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  /**
   * 生成唯一 ID
   * 
   * @param {string} prefix 前缀
   * @returns {string} 唯一 ID
   */
  static generateId(prefix = 'atomcode') {
    const timestamp = Date.now().toString(36)
    const random = Math.random().toString(36).slice(2, 8)
    return `${prefix}_${timestamp}_${random}`
  }
}

export default Common