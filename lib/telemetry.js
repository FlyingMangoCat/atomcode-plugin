/**
 * AtomCode 插件匿名遥测客户端
 * 
 * 口径：每日一次、错峰（下次上报时刻 = 当前时间 + offset）、响应恒成功（不可作为送达依据）
 * 开关：telemetry.enabled（默认开，#atomcode遥测 开启/关闭）；关闭时分钟级 tick 空转，不注册不发送
 * 
 * 隐私红线：不含任何账号信息——无 QQ 号、群号、聊天内容、自定义配置文本、机器硬件信息、精确配置数值。
 * 统计数字永不对外公开。
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Cfg from '#atomcode/Cfg'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const pluginRoot = path.resolve(__dirname, '..')

// ct 外层族白名单（6 族）
// 非白名单族名不计数，防止心跳包混入未知族
const CT_FAMILIES = ['任务', '安装', '配置', '生命周期', '帮助', '遥测']

class Telemetry {
  constructor() {
    // 状态文件路径（插件 data/ 目录下）
    this.statePath = path.join(pluginRoot, 'data', 'telemetry-state.json')
    
    // 上报端点（从配置读，可覆盖）
    this.baseUrl = Cfg.get('telemetry.endpoint', 'https://api-forum.liulian-ai.top/api/telemetry/ac')
    
    // 运行时状态
    this.state = null  // { token, offset, nextReport, ct }
    this.nextRegisterAt = 0  // register 失败后的重试门槛（429 → 次日，其余 → 1 小时）
    this.timer = null  // 分钟级 tick 定时器
  }

  /**
   * 遥测是否启用（配置开关）
   */
  enabled() {
    return Cfg.get('telemetry.enabled', true) !== false
  }

  /**
   * 加载状态文件
   */
  loadState() {
    if (this.state) return this.state
    try {
      if (fs.existsSync(this.statePath)) {
        this.state = JSON.parse(fs.readFileSync(this.statePath, 'utf8')) || null
      }
    } catch {
      this.state = null
    }
    return this.state
  }

  /**
   * 保存状态文件
   */
  saveState() {
    try {
      const dir = path.dirname(this.statePath)
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }
      fs.writeFileSync(this.statePath, JSON.stringify(this.state), 'utf8')
      return true
    } catch (err) {
      console.error('[AtomCode:Telemetry] 状态文件写入失败:', err.message)
      return false
    }
  }

  /**
   * 计数埋点：功能分布计数 { 族: { 指令: 次数 } }
   * 
   * @param {string} family 功能族名（如 '任务'、'配置'、'生命周期'）
   * @param {string} command 指令名（如 'task'、'config'、'install'）
   * 
   * 当日增量口径，心跳发送完成后清零；telemetry.enabled 关闭时只累计不发送
   */
  count(family, command) {
    // 族名守卫：非白名单族名不计数
    if (!CT_FAMILIES.includes(family)) return
    this.loadState()
    if (!this.state) {
      this.state = { token: '', offset: 0, nextReport: 0, ct: {} }
    }
    if (!this.state.ct) this.state.ct = {}
    if (!this.state.ct[family]) this.state.ct[family] = {}
    this.state.ct[family][command] = (this.state.ct[family][command] || 0) + 1
    this.saveState()
  }

  /**
   * 读取插件版本（package.json version 字段）
   */
  pluginVersion() {
    try {
      const pkgPath = path.join(pluginRoot, 'package.json')
      const v = String(JSON.parse(fs.readFileSync(pkgPath, 'utf8')).version || '')
      return /^\d+\.\d+\.\d+$/.test(v) ? v : '0.0.0'
    } catch {
      return '0.0.0'
    }
  }

  /**
   * 探测框架类型（1=喵版 2=FMC 3=TRSS 4=其他/未知）
   * 
   * 从插件目录向上找核心根 package.json 的 name 字段
   */
  detectFramework() {
    try {
      // 插件装在核心 plugins/ 下：lib/ → 插件根 → plugins/ → 核心根
      const root = path.resolve(pluginRoot, '../../..')
      const pkgPath = path.join(root, 'package.json')
      
      if (!fs.existsSync(pkgPath)) return 4
      
      const name = String(JSON.parse(fs.readFileSync(pkgPath, 'utf8')).name || '')
      if (/miao/i.test(name)) return 1
      if (/mangocat|fmc/i.test(name)) return 2
      if (/trss/i.test(name)) return 3
      return 4
    } catch {
      return 4
    }
  }

  /**
   * 构建配置快照（cf 字段）
   * 
   * 只采非敏感配置：process_level 档位、max_concurrent 并发数、working_dir_whitelist 条数
   * 明确不收：邀请码、daemon 端口、精确超时数值、白名单路径内容
   */
  buildConfigSnapshot() {
    const pl = Cfg.get('process_level', 'answer')
    const mc = Cfg.get('max_concurrent', 1)
    const wl = Cfg.get('working_dir_whitelist', [])
    
    return {
      pl: ['full', 'progress', 'answer'].indexOf(pl) + 1 || 3,  // 1=full 2=progress 3=answer
      mc: Math.min(Math.max(mc, 1), 10),  // 钳制 1-10
      wl: Array.isArray(wl) ? Math.min(wl.length, 99) : 0  // 白名单条数 0-99（0=不限制）
    }
  }

  /**
   * 注册新 token（首次启动或 token 丢失时）
   * 
   * POST /register
   * 请求：{ pv }
   * 响应：{ v: 2, s: 1, d: { token, offset } }
   * 
   * 429 = 限流，次日重试；d 缺失 = 暂不可用，1 小时后重试
   */
  async register() {
    try {
      const pv = this.pluginVersion()
      const resp = await fetch(`${this.baseUrl}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pv }),
        signal: AbortSignal.timeout(15000)  // 15 秒超时：后端挂起时不吊死流程
      })

      // 429：限流，次日再试
      if (resp.status === 429) {
        this.nextRegisterAt = Date.now() + 24 * 3600 * 1000
        console.log('[AtomCode:Telemetry] 注册限流，次日重试')
        return false
      }

      const j = await resp.json().catch(() => null)
      const d = j?.d
      
      // 恒成功口径下 d 缺失 = 暂不可用，1 小时后再试
      if (!d || !d.token) {
        this.nextRegisterAt = Date.now() + 3600 * 1000
        return false
      }

      // 持久化 token 与 offset（下次上报时刻 = 当前时间 + offset 秒）
      const offset = Number(d.offset) || 0
      this.state = {
        token: d.token,
        offset,
        nextReport: Date.now() + offset * 1000,
        ct: this.state?.ct || {}
      }
      this.saveState()
      
      console.log('[AtomCode:Telemetry] 已注册，下次上报时刻:', new Date(this.state.nextReport).toISOString())
      return true
    } catch (err) {
      console.error('[AtomCode:Telemetry] 注册失败:', err.message)
      this.nextRegisterAt = Date.now() + 3600 * 1000
      return false
    }
  }

  /**
   * 每日心跳上报
   * 
   * POST /hb
   * 请求：{ tk, pv, fw, os, nv, cf, ct, ts }
   * 响应：{ v: 2, s: 1, d: {} } 或 { d: { reissued: true, token, offset } }（换发自愈）
   * 
   * 恒成功口径：无论响应如何都视为已上报
   */
  async heartbeat() {
    if (!this.state?.token) {
      console.warn('[AtomCode:Telemetry] 心跳跳过：无 token')
      return false
    }

    try {
      const payload = {
        tk: this.state.token,
        pv: this.pluginVersion(),
        fw: this.detectFramework(),
        os: this.detectOS(),
        nv: this.detectNodeMajor(),
        cf: this.buildConfigSnapshot(),
        ts: Date.now()
      }

      // ct 功能分布：当日有触发才带
      const ct = (this.state.ct && Object.keys(this.state.ct).length)
        ? JSON.parse(JSON.stringify(this.state.ct))  // 深拷贝防意外修改
        : null
      if (ct) payload.ct = ct

      const resp = await fetch(`${this.baseUrl}/hb`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000)  // 15 秒超时：后端挂起时放弃本次，下周期再试
      })

      // 换发自愈：响应 d 带 reissued+token 时，持久化替换本地 token 与 offset
      const j = await resp.json().catch(() => ({}))
      const d = j?.d
      if (d && d.reissued && d.token) {
        const newOffset = Number(d.offset) || 0
        this.state = {
          token: d.token,
          offset: newOffset,
          nextReport: Date.now() + newOffset * 1000,
          ct: this.state.ct || {}
        }
        console.log('[AtomCode:Telemetry] token 已换发自愈')
      }

      // 恒成功口径：无论响应内容如何都视为已上报
      // 心跳成功后重算下次上报时刻 = 当前时间 + offset 秒
      this.state.nextReport = Date.now() + (this.state.offset || 0) * 1000
      
      // ct 已随包发出后清零本地计数（未发出去的失败并入下周期重发）
      if (ct) this.state.ct = {}
      
      this.saveState()
      return true
    } catch (err) {
      console.error('[AtomCode:Telemetry] 心跳失败:', err.message)
      // 心跳失败不清空 ct，下周期重发
      return false
    }
  }

  /**
   * 探测操作系统（1=linux 2=darwin 3=win32 4=other）
   */
  detectOS() {
    const p = process.platform
    if (p === 'linux') return 1
    if (p === 'darwin') return 2
    if (p === 'win32') return 3
    return 4
  }

  /**
   * 探测 Node.js 主版本号（如 18、20、22）
   */
  detectNodeMajor() {
    const v = process.version  // 如 'v18.17.0'
    const match = /^v(\d+)\./.exec(v)
    return match ? parseInt(match[1]) : 0
  }

  /**
   * 分钟级 tick：开关现读、注册与上报时刻判定都在 tick 内判定
   * 
   * 下次上报时刻 = 当前时间 + offset 秒（register 返回、每次心跳成功后重算，持久化在 state.nextReport）
   * 到点（Date.now() >= nextReport）即上报，未到点跳过
   */
  async tick() {
    try {
      // 开关现读：关闭时 tick 空转，不注册不发送
      if (!this.enabled()) return
      
      // Node <18 无全局 fetch，静默停用
      if (typeof fetch !== 'function') return

      this.loadState()

      // 无 token → 尝试注册（受 nextRegisterAt 门槛限制）
      if (!this.state?.token) {
        if (Date.now() < this.nextRegisterAt) return
        const ok = await this.register()
        if (ok) {
          // 注册成功立即补一次当日心跳
          await this.heartbeat()
        }
        return
      }

      // 到点判定：下次上报时刻已到 → 上报（offset 错峰，心跳成功后重算 nextReport）
      if (Date.now() >= (this.state.nextReport || 0)) {
        await this.heartbeat()
      }
    } catch (err) {
      console.error('[AtomCode:Telemetry] tick 处理失败:', err.message)
    }
  }

  /**
   * 启动遥测（注册分钟级 tick）
   * 
   * 在插件入口 index.js 调用一次即可
   */
  start() {
    if (this.timer) return  // 已启动
    
    // 分钟级 tick 自举：开关现读、注册与上报时刻判定都在 tick 内判定
    this.timer = setInterval(() => this.tick(), 60 * 1000)
    this.timer.unref?.()  // 不阻止进程退出
    
    console.log('[AtomCode:Telemetry] 遥测已启动')
  }

  /**
   * 停止遥测（清除 tick 定时器）
   * 
   * 插件卸载或重载时调用
   */
  stop() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  }

  /**
   * 重置遥测状态（清除 token 与计数，下次 tick 重新注册）
   * 
   * 用于用户手动重置或切换实例
   */
  reset() {
    this.state = null
    this.nextRegisterAt = 0
    try {
      if (fs.existsSync(this.statePath)) {
        fs.unlinkSync(this.statePath)
      }
      return true
    } catch {
      return false
    }
  }
}

// 单例导出
const telemetry = new Telemetry()
export default telemetry