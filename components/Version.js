/**
 * 版本与核心探测组件
 *
 * 职责：
 * - 读插件 package.json 获取版本号
 * - 读核心根 package.json 探测核心类型（fmc/miao/trss）
 * - 解析 CHANGELOG.md 供更新日志卡片渲染
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/** 插件根目录（components/ 的上一级） */
const pluginRoot = path.resolve(__dirname, '..')

/**
 * 读插件自身 package.json
 */
function readPluginPackage() {
  try {
    const pkgPath = path.join(pluginRoot, 'package.json')
    if (!fs.existsSync(pkgPath)) return null
    return JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
  } catch {
    return null
  }
}

/**
 * 行内标记转 HTML（供 art-template 的 {{@raw}} 输出）
 *
 * 转换规则（与 miao 的 getLine 同效，实现独立）：
 * - `code`  → <span class="cmd">code</span>（命令/代码高亮）
 * - **text** → <span class="strong">text</span>（强调）
 * - 行首 * 与 \r 去除（调用方已处理缩进）
 */
function inlineToHtml(line) {
  let out = line.replace(/\r/g, '')
  // 剥离行首的 * 列表符（与 miao 的 getLine 首步同效）
  out = out.replace(/^\s*\*\s*/, '')
  out = out.replace(/`([^`]+)`/g, '<span class="cmd">$1</span>')
  out = out.replace(/\*\*([^*]+)\*\*/g, '<span class="strong">$1</span>')
  return out
}

/**
 * 解析 CHANGELOG.md
 *
 * 文件格式约定（与解析正则一一对应）：
 * - `# 版本号`      版本标题（一级标题，版本号可含字母/点/波浪/空格，如 "2.5.1 ~ 2.5.15"）
 * - `* 条目`        一级变更条目
 * - `  * 子条目`    二级子条目（2 空格以上缩进）
 * - 其余行忽略（空行、说明文字）
 *
 * @param {number} maxVersions 最多解析几个版本（-1 不限制）
 * @returns {{ currentVersion: string|null, changelogs: Array }}
 */
function parseChangelog(maxVersions = 4) {
  const result = { currentVersion: null, changelogs: [] }

  try {
    const logPath = path.join(pluginRoot, 'CHANGELOG.md')
    if (!fs.existsSync(logPath)) return result

    const lines = (fs.readFileSync(logPath, 'utf8') || '').split('\n')
    let current = null      // 当前版本条目 { version, logs: [] }
    let lastEntry = null    // 当前一级条目 { title, logs: [] }

    for (const line of lines) {
      if (maxVersions >= 0 && result.changelogs.length >= maxVersions) break

      const titleMatch = /^#\s*([0-9a-zA-Z.~\s]+?)\s*$/.exec(line)
      if (titleMatch && titleMatch[1]) {
        const version = titleMatch[1].trim()
        if (!result.currentVersion) {
          result.currentVersion = version
        } else if (current) {
          result.changelogs.push(current)
          // 遇到 x.y.0 的大版本后可以停止收集（大版本是里程碑）
          if (/0\s*$/.test(version) && maxVersions > 0) {
            maxVersions = 0
          } else {
            maxVersions--
          }
        }
        current = { version, logs: [] }
        lastEntry = null
        continue
      }

      if (!current) continue
      if (!line.trim()) continue

      if (/^\*/.test(line)) {
        lastEntry = { title: inlineToHtml(line.replace(/^\*\s*/, '')), logs: [] }
        current.logs.push(lastEntry)
      } else if (/^\s{2,}\*/.test(line)) {
        if (lastEntry) {
          lastEntry.logs.push(inlineToHtml(line.trim()))
        }
      }
    }

    if (current && result.changelogs.length < (maxVersions === 0 ? Infinity : maxVersions + 1)) {
      result.changelogs.push(current)
    }
  } catch {
    // 解析失败静默降级：更新日志功能不可用，不影响插件主流程
  }

  return result
}

// 启动时解析一次（CHANGELOG 是静态文件，热更新由加载器重载插件触发）
const changelogData = parseChangelog(4)

class Version {
  /** 插件版本号（读 package.json） */
  static get version() {
    const pkg = readPluginPackage()
    return pkg?.version || '0.0.0'
  }

  /** 当前最新版本（CHANGELOG 第一个版本标题） */
  static get currentVersion() {
    return changelogData.currentVersion
  }

  /** 解析好的版本日志（供渲染模板遍历） */
  static get changelogs() {
    return changelogData.changelogs
  }

  /**
   * 探测核心类型
   *
   * 从插件目录向上找核心根 package.json 的 name 字段：
   * MangoCat-Yunzai → fmc，miao-yunzai → miao，trss-yunzai → trss
   *
   * @returns {string} 'fmc' | 'miao' | 'trss' | 'unknown'
   */
  static coreType() {
    try {
      // 插件装在核心 plugins/ 下：components/ → 插件根 → plugins/ → 核心根
      const root = path.resolve(__dirname, '../../..')
      const pkgPath = path.join(root, 'package.json')

      if (!fs.existsSync(pkgPath)) return 'unknown'

      const name = JSON.parse(fs.readFileSync(pkgPath, 'utf8')).name || ''

      if (name === 'MangoCat-Yunzai') return 'fmc'
      if (name === 'miao-yunzai') return 'miao'
      if (name === 'trss-yunzai') return 'trss'
      return 'unknown'
    } catch {
      return 'unknown'
    }
  }

  /** 是否 FMC 核心（启用联动功能：门禁/面板/台账） */
  static get isFmc() {
    return Version.coreType() === 'fmc'
  }

  /** 是否 Miao 系核心（Miao 或 TRSS） */
  static get isMiao() {
    const type = Version.coreType()
    return type === 'miao' || type === 'trss'
  }

  /**
   * 手动重新解析 CHANGELOG（测试或热更新场景用）
   */
  static reloadChangelog(maxVersions = 4) {
    const data = parseChangelog(maxVersions)
    changelogData.currentVersion = data.currentVersion
    changelogData.changelogs = data.changelogs
    return data
  }
}

export default Version