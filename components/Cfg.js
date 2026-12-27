/**
 * 配置管理组件
 * 
 * 学 miao 的 Cfg.js：读写插件配置，支持默认值与用户配置合并
 */

import fs from 'node:fs'
import path from 'node:path'
import YAML from 'yaml'
import { fileURLToPath } from 'node:url'
import lodash from 'lodash'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

class Cfg {
  constructor() {
    this.configDir = path.resolve(__dirname, '../config')
    this.defaultConfigPath = path.join(this.configDir, 'default_config', 'atomcode.yaml')
    this.userConfigPath = path.join(this.configDir, 'config', 'atomcode.yaml')
    this.cache = null
  }

  /**
   * 加载配置（默认值 + 用户配置合并）
   */
  load() {
    if (this.cache) {
      return this.cache
    }

    let config = {}

    // 读取默认配置
    if (fs.existsSync(this.defaultConfigPath)) {
      try {
        const defaultYaml = fs.readFileSync(this.defaultConfigPath, 'utf8')
        config = YAML.parse(defaultYaml) || {}
      } catch (err) {
        console.error('[AtomCode] 默认配置读取失败:', err.message)
      }
    }

    // 读取用户配置（覆盖默认值）
    if (fs.existsSync(this.userConfigPath)) {
      try {
        const userYaml = fs.readFileSync(this.userConfigPath, 'utf8')
        const userConfig = YAML.parse(userYaml) || {}
        config = lodash.merge(config, userConfig)
      } catch (err) {
        console.error('[AtomCode] 用户配置读取失败:', err.message)
      }
    }

    this.cache = config
    return config
  }

  /**
   * 获取配置值
   * 
   * @param {string} key 配置键（支持点号路径，如 'daemon.port'）
   * @param {*} defaultValue 默认值
   */
  get(key, defaultValue = null) {
    const config = this.load()
    const keys = key.split('.')
    let value = config

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k]
      } else {
        return defaultValue
      }
    }

    return value
  }

  /**
   * 设置配置值（写入用户配置文件）
   * 
   * @param {string} key 配置键
   * @param {*} value 配置值
   */
  set(key, value) {
    const keys = key.split('.')
    let userConfig = {}

    // 读取现有用户配置
    if (fs.existsSync(this.userConfigPath)) {
      try {
        const userYaml = fs.readFileSync(this.userConfigPath, 'utf8')
        userConfig = YAML.parse(userYaml) || {}
      } catch (err) {
        console.error('[AtomCode] 用户配置读取失败:', err.message)
      }
    }

    // 设置值（支持嵌套）
    let obj = userConfig
    for (let i = 0; i < keys.length - 1; i++) {
      const k = keys[i]
      if (!(k in obj) || typeof obj[k] !== 'object') {
        obj[k] = {}
      }
      obj = obj[k]
    }
    obj[keys[keys.length - 1]] = value

    // 写入用户配置文件
    try {
      // 确保目录存在
      const dir = path.dirname(this.userConfigPath)
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }

      const yamlStr = YAML.stringify(userConfig, {
        indent: 2,
        lineWidth: -1  // 不换行
      })
      fs.writeFileSync(this.userConfigPath, yamlStr, 'utf8')

      // 清除缓存
      this.cache = null
      return true
    } catch (err) {
      console.error('[AtomCode] 配置写入失败:', err.message)
      return false
    }
  }

  /**
   * 重新加载配置（清除缓存）
   */
  reload() {
    this.cache = null
    return this.load()
  }
}

// 单例导出
const cfg = new Cfg()
export default cfg