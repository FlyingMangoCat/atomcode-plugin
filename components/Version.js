/**
 * 版本与核心探测组件
 * 
 * 学 miao 的 Version.js：读根目录 package.json 探测核心类型
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

class Version {
  static get version() {
    return '0.1.0'
  }

  /**
   * 探测核心类型
   * 
   * @returns {string} 'fmc' | 'miao' | 'trss' | 'unknown'
   */
  static coreType() {
    try {
      // 从插件目录向上找到核心根目录的 package.json
      let root = path.resolve(__dirname, '../../../..')
      const pkgPath = path.join(root, 'package.json')
      
      if (!fs.existsSync(pkgPath)) {
        return 'unknown'
      }
      
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
      const name = pkg.name || ''
      
      // 根据核心 package.json 的 name 字段判断
      if (name === 'MangoCat-Yunzai') {
        return 'fmc'
      } else if (name === 'miao-yunzai') {
        return 'miao'
      } else if (name === 'trss-yunzai') {
        return 'trss'
      } else {
        return 'unknown'
      }
    } catch (err) {
      console.error('[AtomCode] 核心探测失败:', err.message)
      return 'unknown'
    }
  }

  /**
   * 是否 FMC 核心（启用联动功能）
   */
  static get isFmc() {
    return Version.coreType() === 'fmc'
  }

  /**
   * 是否 Miao 系核心（Miao 或 TRSS）
   */
  static get isMiao() {
    const type = Version.coreType()
    return type === 'miao' || type === 'trss'
  }
}

export default Version