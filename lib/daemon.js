/**
 * daemon HTTP/SSE 客户端
 * 
 * 管理 atomcode daemon 的生命周期与 HTTP 通信
 */

import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import Cfg from '#atomcode/Cfg'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

class DaemonClient {
  constructor() {
    this.port = Cfg.get('daemon_port', 13456)
    this.token = null
    this.process = null
  }

  /**
   * 读取 daemon token 文件
   */
  loadToken() {
    try {
      const tokenPath = path.join(process.env.HOME || process.env.USERPROFILE, '.atomcode', `daemon-${this.port}.json`)
      
      if (!fs.existsSync(tokenPath)) {
        return null
      }
      
      const tokenData = JSON.parse(fs.readFileSync(tokenPath, 'utf8'))
      this.token = tokenData.token
      return this.token
    } catch (err) {
      console.error('[AtomCode] token 读取失败:', err.message)
      return null
    }
  }

  /**
   * 启动 daemon 进程
   */
  async start() {
    if (this.process) {
      return this.process
    }

    const idleTimeout = Cfg.get('daemon_idle_timeout', 1800000)
    const args = ['daemon', '--port', String(this.port), '--idle-timeout', String(idleTimeout)]

    this.process = spawn('atomcode', args, {
      detached: true,
      stdio: 'ignore'
    })

    this.process.unref()

    // 等待 daemon 启动（最多 5 秒）
    await this.waitForReady(5000)

    return this.process
  }

  /**
   * 等待 daemon 就绪
   */
  async waitForReady(timeout = 5000) {
    const startTime = Date.now()
    
    while (Date.now() - startTime < timeout) {
      try {
        await this.healthCheck()
        this.loadToken()
        return true
      } catch {
        await new Promise(resolve => setTimeout(resolve, 200))
      }
    }
    
    throw new Error('daemon 启动超时')
  }

  /**
   * 健康检查
   */
  async healthCheck() {
    return new Promise((resolve, reject) => {
      const req = http.get(`http://127.0.0.1:${this.port}/health`, (res) => {
        let data = ''
        res.on('data', chunk => data += chunk)
        res.on('end', () => {
          if (res.statusCode === 200) {
            resolve(JSON.parse(data))
          } else {
            reject(new Error(`健康检查失败: ${res.statusCode}`))
          }
        })
      })

      req.on('error', reject)
      req.setTimeout(2000, () => {
        req.destroy()
        reject(new Error('健康检查超时'))
      })
    })
  }

  /**
   * 发送聊天请求（SSE 流式）
   * 
   * @param {Object} params 请求参数
   * @param {string} params.message 消息内容
   * @param {string} params.working_dir 工作目录（可选）
   * @param {string} params.session_id 会话 ID（可选）
   * @param {Function} onEvent SSE 事件回调
   */
  async chat(params, onEvent) {
    if (!this.token) {
      this.loadToken()
    }

    const postData = JSON.stringify({
      message: params.message,
      working_dir: params.working_dir,
      session_id: params.session_id,
      request_id: params.request_id || `req_${Date.now()}`
    })

    return new Promise((resolve, reject) => {
      const req = http.request({
        hostname: '127.0.0.1',
        port: this.port,
        path: '/chat',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.token}`,
          'Accept': 'text/event-stream'
        }
      }, (res) => {
        if (res.statusCode !== 200) {
          reject(new Error(`聊天请求失败: ${res.statusCode}`))
          return
        }

        let buffer = ''
        
        res.on('data', (chunk) => {
          buffer += chunk.toString()
          
          // 解析 SSE 事件（以 \n\n 分隔）
          const events = buffer.split('\n\n')
          buffer = events.pop() // 保留未完成的部分
          
          for (const eventStr of events) {
            const lines = eventStr.split('\n')
            let eventType = 'message'
            let eventData = ''
            
            for (const line of lines) {
              if (line.startsWith('event: ')) {
                eventType = line.slice(7)
              } else if (line.startsWith('data: ')) {
                eventData += line.slice(6)
              }
            }
            
            if (eventData) {
              try {
                const data = JSON.parse(eventData)
                onEvent({ type: eventType, data })
              } catch (err) {
                console.error('[AtomCode] SSE 事件解析失败:', err.message)
              }
            }
          }
        })

        res.on('end', () => {
          resolve()
        })

        res.on('error', reject)
      })

      req.on('error', reject)
      req.write(postData)
      req.end()
    })
  }

  /**
   * 停止 daemon
   */
  async stop() {
    if (!this.process) {
      return
    }

    try {
      this.process.kill('SIGTERM')
      this.process = null
      this.token = null
    } catch (err) {
      console.error('[AtomCode] daemon 停止失败:', err.message)
    }
  }

  /**
   * 检查 daemon 是否运行中
   */
  async isRunning() {
    try {
      await this.healthCheck()
      return true
    } catch {
      return false
    }
  }
}

// 单例导出
const daemon = new DaemonClient()
export default daemon