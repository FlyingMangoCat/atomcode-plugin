/**
 * 数据管理组件
 * 
 * 提供数据持久化、缓存管理等
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import lodash from 'lodash'

const require = createRequire(import.meta.url)

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

class Data {
  constructor() {
    this.dataDir = path.resolve(__dirname, '../data')
    this.cache = new Map()
  }

  /**
   * 确保数据目录存在
   */
  ensureDataDir() {
    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true })
    }
  }

  /**
   * 读取 JSON 数据文件
   * 
   * @param {string} filename 文件名
   * @param {*} defaultValue 默认值
   * @returns {*} 数据或默认值
   */
  readJson(filename, defaultValue = null) {
    const filePath = path.join(this.dataDir, filename)
    
    if (!fs.existsSync(filePath)) {
      return defaultValue
    }

    try {
      const content = fs.readFileSync(filePath, 'utf8')
      return JSON.parse(content)
    } catch (err) {
      console.error(`[AtomCode] 数据文件读取失败 ${filename}:`, err.message)
      return defaultValue
    }
  }

  /**
   * 写入 JSON 数据文件
   * 
   * @param {string} filename 文件名
   * @param {*} data 数据
   * @returns {boolean} 是否成功
   */
  writeJson(filename, data) {
    this.ensureDataDir()
    const filePath = path.join(this.dataDir, filename)

    try {
      const content = JSON.stringify(data, null, 2)
      fs.writeFileSync(filePath, content, 'utf8')
      return true
    } catch (err) {
      console.error(`[AtomCode] 数据文件写入失败 ${filename}:`, err.message)
      return false
    }
  }

  /**
   * 读取 YAML 数据文件
   * 
   * @param {string} filename 文件名
   * @param {*} defaultValue 默认值
   * @returns {*} 数据或默认值
   */
  readYaml(filename, defaultValue = null) {
    const filePath = path.join(this.dataDir, filename)
    
    if (!fs.existsSync(filePath)) {
      return defaultValue
    }

    try {
      const content = fs.readFileSync(filePath, 'utf8')
      // 同步导入 yaml（yaml 已在 package.json 依赖中）
      const YAML = require('yaml')
      return YAML.parse(content) || defaultValue
    } catch (err) {
      console.error(`[AtomCode] YAML 文件读取失败 ${filename}:`, err.message)
      return defaultValue
    }
  }

  /**
   * 缓存管理
   * 
   * @param {string} key 缓存键
   * @param {*} value 缓存值（可选，不提供则读取）
   * @param {number} ttl 存活时间（毫秒，可选）
   */
  cache(key, value, ttl = null) {
    if (value === undefined) {
      // 读取缓存
      const cached = this.cache.get(key)
      if (!cached) return null
      
      if (ttl && Date.now() - cached.timestamp > cached.ttl) {
        this.cache.delete(key)
        return null
      }
      
      return cached.value
    } else {
      // 写入缓存
      this.cache.set(key, {
        value,
        timestamp: Date.now(),
        ttl
      })
      return value
    }
  }

  /**
   * 清除缓存
   * 
   * @param {string} key 缓存键（可选，不提供则清除全部）
   */
  clearCache(key) {
    if (key) {
      this.cache.delete(key)
    } else {
      this.cache.clear()
    }
  }
}

// 单例导出
const data = new Data()
export default data