/**
 * V3 插件基类（完全自包含）
 * 
 * 不依赖任何核心的 plugin.js，三核心通吃
 * 参考 miao-plugin 的基类写法，但完全独立实现
 */

let stateArr = {}
const SymbolTimeout = Symbol("Timeout")
const SymbolResolve = Symbol("Resolve")

export default class plugin {
  /**
   * @param name 插件名称
   * @param dsc 插件描述
   * @param event 执行事件，默认message
   * @param priority 优先级，数字越小优先级越高
   * @param rule.reg 命令正则
   * @param rule.fnc 命令执行方法
   * @param rule.event 执行事件，默认message
   * @param rule.log false时不显示执行日志
   * @param rule.permission 权限 master,owner,admin,all
   * @param task.name 定时任务名称
   * @param task.cron 定时任务cron表达式
   * @param task.fnc 定时任务方法名
   * @param task.log false时不显示执行日志
   */
  constructor(data) {
    /** 插件名称 */
    this.name = data.name
    /** 插件描述 */
    this.dsc = data.dsc
    /** 监听事件，默认message */
    this.event = data.event || 'message'
    /** 优先级 */
    this.priority = data.priority || 5000
    /** 定时任务 */
    this.task = {
      name: '',
      fnc: data.task?.fnc || '',
      cron: data.task?.cron || ''
    }

    /** 命令规则 */
    this.rule = data.rule || []

    /** handler 配置 */
    if (data.handler) {
      this.handler = data.handler
      this.namespace = data.namespace || ""
    }
  }

  /**
   * @param msg 发送的消息
   * @param quote 是否引用回复
   * @param data.recallMsg 群聊是否撤回消息，0-120秒，0不撤回
   * @param data.at 是否at用户
   */
  reply(msg = '', quote = false, data = {}) {
    if (!this.e?.reply || !msg) return false
    return this.e.reply(msg, quote, data)
  }

  /**
   * 渲染图片
   * @param plugin 插件名（资源目录名）
   * @param tpl 模板路径（相对 resources，不含 .html）
   * @param data 渲染数据
   * @param cfg 渲染配置（retType: base64/msgId/default）
   */
  async renderImg(plugin, tpl, data = {}, cfg = {}) {
    // 优先使用 e.runtime.render（FMC/TRSS 都有）
    if (this.e?.runtime?.render) {
      return this.e.runtime.render(plugin, tpl, data, cfg)
    }
    
    // 降级：使用 puppeteer（需要核心提供）
    if (global.puppeteer) {
      const path = await import('node:path')
      const { fileURLToPath } = await import('node:url')
      const __dirname = path.dirname(fileURLToPath(import.meta.url))
      const tplPath = path.resolve(__dirname, `../resources/${plugin}/${tpl}.html`)
      
      return global.puppeteer.screenshot(tplPath, {
        ...cfg,
        type: cfg.retType || 'base64'
      })
    }
    
    throw new Error('渲染不可用：e.runtime.render 和 puppeteer 都未提供')
  }

  /**
   * 生成上下文键
   */
  conKey(isGroup = false) {
    return JSON.stringify([
      this.name,
      String(this.e?.adapter_id ?? this.e?.bot?.adapter?.id ?? ""),
      String(this.e?.self_id ?? this.e?.bot?.uin ?? ""),
      isGroup ? "group" : "user",
      String(isGroup ? this.e?.group_id : this.e?.user_id)
    ])
  }

  /**
   * @param type 执行方法
   * @param isGroup 是否群聊
   * @param time 操作时间，默认120秒
   * @param timeout 操作超时回复
   */
  setContext(type, isGroup = false, time = 120, timeout = "操作超时已取消") {
    let key = this.conKey(isGroup)
    if (!stateArr[key]) stateArr[key] = {}
    stateArr[key][type] = this.e
    
    if (time) {
      stateArr[key][type][SymbolTimeout] = setTimeout(() => {
        if (stateArr[key][type]) {
          const resolve = stateArr[key][type][SymbolResolve]
          delete stateArr[key][type]
          resolve ? resolve(false) : this.reply(timeout, true)
        }
      }, time * 1000)
    }
    
    return stateArr[key][type]
  }

  getContext(type, isGroup) {
    let key = this.conKey(isGroup)
    if (type) return stateArr[key]?.[type]
    return stateArr[key]
  }

  getContextGroup() {
    let key = this.conKey(true)
    return stateArr[key]
  }

  /**
   * @param type 执行方法
   * @param isGroup 是否群聊
   */
  finish(type, isGroup = false) {
    if (stateArr[this.conKey(isGroup)] && stateArr[this.conKey(isGroup)][type]) {
      clearTimeout(stateArr[this.conKey(isGroup)][type][SymbolTimeout])
      delete stateArr[this.conKey(isGroup)][type]
    }
  }

  /**
   * 异步等待上下文（等待下一次 setContext 触发）
   */
  awaitContext(...args) {
    return new Promise(
      (resolve) => (this.setContext("resolveContext", ...args)[SymbolResolve] = resolve)
    )
  }

  /**
   * 完成异步等待
   */
  resolveContext(context) {
    this.finish("resolveContext")
    context[SymbolResolve](this.e)
  }
}