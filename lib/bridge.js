/**
 * QQ 消息与 daemon 桥接层
 * 
 * 负责：
 * - 会话映射管理（QQ 会话 ↔ atomcode session_id）
 * - SSE 事件过滤与分片（按过程档位）
 * - 心跳与超时处理
 */

import Cfg from '#atomcode/Cfg'
import Common from '#atomcode/Common'
import daemon from '#atomcode/daemon'
import telemetry from './telemetry.js'

class Bridge {
  constructor() {
    // 会话映射表：{ conKey: { session_id, working_dir, last_activity } }
    this.sessions = new Map()
    // 运行状态表：{ conKey: { status, timer } }
    this.running = new Map()
  }

  /**
   * 生成会话键
   */
  sessionKey(e) {
    const isGroup = e.isGroup
    return `${isGroup ? 'group' : 'user'}_${isGroup ? e.group_id : e.user_id}`
  }

  /**
   * 获取或创建会话
   */
  getSession(e) {
    const key = this.sessionKey(e)
    
    if (!this.sessions.has(key)) {
      this.sessions.set(key, {
        session_id: null,
        working_dir: null,
        last_activity: Date.now()
      })
    }
    
    const session = this.sessions.get(key)
    session.last_activity = Date.now()
    
    return session
  }

  /**
   * 派发任务到 daemon
   * 
   * @param {Object} e QQ 事件对象
   * @param {string} message 任务内容
   * @param {Function} onChunk 分片回调（每积累一定字数调用一次）
   * @param {Function} onDone 完成回调
   */
  async dispatch(e, message, onChunk, onDone) {
    const session = this.getSession(e)
    const key = this.sessionKey(e)
    
    // 检查是否已有任务在运行
    if (this.running.has(key)) {
      e.reply('当前有任务在运行，发送 #atomcode停止 可中断', true)
      return
    }
    
    // 标记运行状态
    this.running.set(key, {
      status: 'running',
      started_at: Date.now()
    })
    
    // 文本累积缓冲
    let textBuffer = ''
    const chunkSize = 500 // 每 500 字发一条
    
    try {
      await daemon.chat({
        message,
        working_dir: session.working_dir,
        session_id: session.session_id
      }, (event) => {
        // SSE 事件处理
        switch (event.type) {
          case 'session_assigned':
            // 保存 session_id
            session.session_id = event.data.session_id
            break
          
          case 'text':
            // 累积文本增量
            textBuffer += event.data.text
            
            // 达到分片阈值，发送一条
            if (textBuffer.length >= chunkSize) {
              onChunk(textBuffer)
              textBuffer = ''
            }
            break
          
          case 'tool_start':
          case 'tool_batch':
            // 过程档位：进度/完整 档显示工具行动
            const level = Cfg.get('process_level', 'answer')
            if (level !== 'answer') {
              onChunk(`\n⚙ 正在执行: ${event.data.tool_name}\n`)
            }
            break
          
          case 'done':
            // 轮末回执：发送剩余缓冲
            if (textBuffer) {
              onChunk(textBuffer)
              textBuffer = ''
            }
            
            const duration = Date.now() - this.running.get(key).started_at
            const tokens = event.data.tokens || {}
            
            // 遥测埋点：任务成功完成（族='任务'，指令='成功'）
            telemetry.count('任务', '成功')
            
            onDone(`\n\n【任务完成】耗时 ${Common.format.duration(duration)}，tokens: ${tokens.total || 'N/A'}`)
            break
          
          case 'error':
            // 遥测埋点：任务失败（族='任务'，指令='失败'）
            telemetry.count('任务', '失败')
            onDone(`\n\n【错误】${Common.formatError(event.data)}`)
            break
          
          case 'stopped':
            // 遥测埋点：任务被停止（族='任务'，指令='停止'）
            telemetry.count('任务', '停止')
            onDone('\n\n【已停止】')
            break
          
          default:
            // 其他事件（reasoning/artifact/permission_request 等）一期不处理
            break
        }
      })
    } catch (err) {
      onDone(`\n\n【连接失败】${Common.formatError(err)}`)
    } finally {
      // 清除运行状态
      this.running.delete(key)
    }
  }

  /**
   * 停止当前任务
   */
  async stop(e) {
    const key = this.sessionKey(e)
    const session = this.sessions.get(key)
    
    if (!session?.session_id) {
      return '当前无任务'
    }
    
    try {
      await daemon.chat({
        message: '', // 空消息触发停止
        session_id: session.session_id
      }, () => {})
      
      return '已停止当前任务'
    } catch (err) {
      return `停止失败: ${Common.formatError(err)}`
    }
  }

  /**
   * 清理空闲会话
   */
  cleanupIdleSessions() {
    const timeout = Cfg.get('session_idle_timeout', 60) * 60 * 1000 // 转换为毫秒
    const now = Date.now()
    
    for (const [key, session] of this.sessions.entries()) {
      if (now - session.last_activity > timeout) {
        this.sessions.delete(key)
      }
    }
  }

  /**
   * 重置会话（新会话）
   */
  resetSession(e) {
    const key = this.sessionKey(e)
    this.sessions.delete(key)
    return '已开新会话'
  }
}

// 单例导出
const bridge = new Bridge()
export default bridge