/**
 * 会话/目录/并发管理
 * 
 * 负责：
 * - 每群/每私聊独立会话状态
 * - 工作目录切换与白名单校验
 * - 并发限制与排队
 */

import Cfg from '#atomcode/Cfg'

class SessionManager {
  constructor() {
    // 会话状态表：{ conKey: { session_id, working_dir, status, queue } }
    this.sessions = new Map()
    // 全局并发计数
    this.concurrent = 0
  }

  /**
   * 生成会话键
   */
  sessionKey(e) {
    const isGroup = e.isGroup
    return `${isGroup ? 'group' : 'user'}_${isGroup ? e.group_id : e.user_id}`
  }

  /**
   * 获取会话状态
   */
  getSession(e) {
    const key = this.sessionKey(e)
    
    if (!this.sessions.has(key)) {
      this.sessions.set(key, {
        session_id: null,
        working_dir: null,
        status: 'idle', // idle / running / awaiting_approval / awaiting_input
        queue: []
      })
    }
    
    return this.sessions.get(key)
  }

  /**
   * 切换工作目录
   * 
   * @param {Object} e QQ 事件对象
   * @param {string} dirPath 目标目录（null 表示查看当前目录）
   */
  async changeDir(e, dirPath) {
    const session = this.getSession(e)
    
    if (!dirPath) {
      // 查看当前目录
      return {
        current: session.working_dir || '未设置',
        whitelist: Cfg.get('working_dir_whitelist', [])
      }
    }
    
    // 校验白名单（如果配置了）
    const whitelist = Cfg.get('working_dir_whitelist', [])
    if (whitelist.length > 0) {
      const normalized = dirPath.replace(/\\/g, '/')
      const allowed = whitelist.some(w => {
        const normalizedW = w.replace(/\\/g, '/')
        return normalized.startsWith(normalizedW)
      })
      
      if (!allowed) {
        throw new Error(`目录不在白名单内: ${dirPath}`)
      }
    }
    
    // 调用 daemon /cd 切换
    // 一期占位：仅更新本地状态
    session.working_dir = dirPath
    
    return {
      success: true,
      working_dir: dirPath
    }
  }

  /**
   * 检查并发限制
   */
  checkConcurrent() {
    const maxConcurrent = Cfg.get('max_concurrent', 1)
    
    if (this.concurrent >= maxConcurrent) {
      return {
        allowed: false,
        reason: `已达并发上限 (${maxConcurrent})，请等待当前任务完成`
      }
    }
    
    return { allowed: true }
  }

  /**
   * 增加并发计数
   */
  increment() {
    this.concurrent++
  }

  /**
   * 减少并发计数
   */
  decrement() {
    this.concurrent = Math.max(0, this.concurrent - 1)
  }

  /**
   * 清理空闲会话
   */
  cleanupIdle() {
    const timeout = Cfg.get('session_idle_timeout', 60) * 60 * 1000
    const now = Date.now()
    
    for (const [key, session] of this.sessions.entries()) {
      if (session.status === 'idle' && now - (session.last_activity || 0) > timeout) {
        this.sessions.delete(key)
      }
    }
  }
}

// 单例导出
const sessionManager = new SessionManager()
export default sessionManager