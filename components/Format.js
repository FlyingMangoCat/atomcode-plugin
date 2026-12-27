/**
 * 格式化工具组件
 * 
 * 提供文本格式化、代码块渲染、时间格式化等
 */

import moment from 'moment'

class Format {
  /**
   * 代码块格式化（QQ 代码段）
   * 
   * @param {string} code 代码内容
   * @param {string} lang 语言标识（可选）
   * @returns {string} 格式化后的代码块
   */
  static codeBlock(code, lang = '') {
    return `\`\`\`${lang}\n${code}\n\`\`\``
  }

  /**
   * 时间格式化
   * 
   * @param {Date|number|string} time 时间
   * @param {string} fmt 格式（默认 'YYYY-MM-DD HH:mm:ss'）
   * @returns {string} 格式化后的时间
   */
  static time(time = Date.now(), fmt = 'YYYY-MM-DD HH:mm:ss') {
    return moment(time).format(fmt)
  }

  /**
   * 相对时间（"3分钟前"）
   * 
   * @param {Date|number|string} time 时间
   * @returns {string} 相对时间描述
   */
  static relativeTime(time) {
    return moment(time).fromNow()
  }

  /**
   * 持续时长格式化（"2小时30分钟"）
   * 
   * @param {number} ms 毫秒数
   * @returns {string} 格式化后的时长
   */
  static duration(ms) {
    const duration = moment.duration(ms)
    const hours = Math.floor(duration.asHours())
    const minutes = duration.minutes()
    
    if (hours > 0) {
      return `${hours}小时${minutes}分钟`
    } else if (minutes > 0) {
      return `${minutes}分钟`
    } else {
      return `${duration.seconds()}秒`
    }
  }

  /**
   * 文件大小格式化（"1.5 MB"）
   * 
   * @param {number} bytes 字节数
   * @returns {string} 格式化后的大小
   */
  static fileSize(bytes) {
    if (bytes === 0) return '0 B'
    
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`
  }

  /**
   * 进度条渲染
   * 
   * @param {number} current 当前值
   * @param {number} total 总值
   * @param {number} width 进度条宽度（字符数，默认 20）
   * @returns {string} 进度条字符串
   */
  static progressBar(current, total, width = 20) {
    const percent = Math.min(current / total, 1)
    const filled = Math.round(width * percent)
    const empty = width - filled
    
    return '█'.repeat(filled) + '░'.repeat(empty) + ` ${Math.round(percent * 100)}%`
  }

  /**
   * 表格格式化（简单对齐）
   * 
   * @param {Array<Array<string>>} rows 表格行
   * @returns {string} 格式化后的表格
   */
  static table(rows) {
    if (!rows || rows.length === 0) return ''
    
    // 计算每列最大宽度
    const colWidths = []
    for (const row of rows) {
      row.forEach((cell, i) => {
        const len = String(cell).length
        colWidths[i] = Math.max(colWidths[i] || 0, len)
      })
    }
    
    // 生成表格
    const lines = rows.map(row => {
      return row.map((cell, i) => {
        const str = String(cell)
        return str.padEnd(colWidths[i])
      }).join(' | ')
    })
    
    return lines.join('\n')
  }

  /**
   * 截断长文本（添加省略号）
   * 
   * @param {string} text 文本
   * @param {number} maxLength 最大长度
   * @param {string} suffix 省略号（默认 '...'）
   * @returns {string} 截断后的文本
   */
  static truncate(text, maxLength, suffix = '...') {
    if (!text || text.length <= maxLength) {
      return text
    }
    return text.slice(0, maxLength - suffix.length) + suffix
  }
}

export default Format