/**
 * FMC 本体联动门禁
 * 
 * 仅在 FMC 核心下启用：
 * - 接本体 sensitiveOps 安全门禁
 * - 接本体 cmdGuard 命令审计
 * - 其他核心降级为独立模式（无门禁）
 */

import Version from '#atomcode/Version'

class Gate {
  constructor() {
    this.enabled = false
    this.sensitiveOps = null
    this.cmdGuard = null
  }

  /**
   * 初始化门禁（探测 FMC 本体模块）
   */
  async init() {
    if (!Version.isFmc) {
      this.enabled = false
      return
    }
    
    try {
      // 动态 import FMC 本体的安全模块
      const sensitiveOpsPath = '../../lib/security/sensitiveOps.js'
      const cmdGuardPath = '../../lib/security/cmdGuard.js'
      
      this.sensitiveOps = await import(sensitiveOpsPath)
      this.cmdGuard = await import(cmdGuardPath)
      
      this.enabled = true
      console.log('[AtomCode] FMC 门禁已启用')
    } catch (err) {
      this.enabled = false
      console.log('[AtomCode] FMC 门禁不可用，降级为独立模式:', err.message)
    }
  }

  /**
   * 检查命令是否安全（FMC 专属）
   * 
   * @param {string} cmd 命令内容
   * @returns {Object} { allowed, reason }
   */
  async checkCommand(cmd) {
    if (!this.enabled || !this.cmdGuard) {
      // 非 FMC 或门禁未启用：放行
      return { allowed: true, reason: '独立模式，无门禁' }
    }
    
    try {
      // 调用 FMC 的 cmdGuard 检查
      const result = await this.cmdGuard.check(cmd)
      return result
    } catch (err) {
      // 检查失败：保守放行（一期策略）
      console.error('[AtomCode] cmdGuard 检查失败:', err.message)
      return { allowed: true, reason: '门禁检查失败，保守放行' }
    }
  }

  /**
   * 请求敏感操作确认（FMC 专属）
   * 
   * @param {Object} params 敏感操作参数
   * @param {Function} onConfirm 确认回调
   */
  async requestConfirm(params, onConfirm) {
    if (!this.enabled || !this.sensitiveOps) {
      // 非 FMC：直接确认
      onConfirm?.(true)
      return
    }
    
    // 调用 FMC 的 sensitiveOps.requestConfirm
    // 一期占位：直接确认
    onConfirm?.(true)
  }

  /**
   * 获取门禁状态
   */
  getStatus() {
    return {
      enabled: this.enabled,
      coreType: Version.coreType(),
      sensitiveOps: !!this.sensitiveOps,
      cmdGuard: !!this.cmdGuard
    }
  }
}

// 单例导出
const gate = new Gate()
export default gate