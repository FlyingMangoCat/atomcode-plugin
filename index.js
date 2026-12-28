/**
 * AtomCode 插件入口
 * 
 * 把 AtomCode（开源终端 AI coding agent）接进 QQ 群，
 * 相当于给云崽加一个 AtomCode 适配层。
 * 
 * 核心原则：
 * 1. atomcode 已有的能力全部直接调用，不重复造轮子
 * 2. 插件全托管：atomcode 的下载、安装、更新、启动、回收全归插件管
 * 3. 邀请码默认携带：登录 URL 默认带主人配置的邀请码
 * 4. 指令前缀只认 #atomcode（大小写不敏感）
 */

import Version from '#atomcode/Version'
import telemetry from '#atomcode/telemetry'

// segment 兼容（照 miao 的写法；oicq 在核心环境可用，独立环境容错跳过）
try {
  if (!global.segment)
    global.segment = (await import('oicq')).segment

  if (!segment.button)
    segment.button = () => ""
} catch {
  // oicq 不可用（独立测试环境或非 icqq 协议核心），跳过兼容
}

// 导出所有 apps 模块（照 miao 的写法：{ apps: { help: class, task: class, ... } }）
export * from './apps/index.js'

// 初始化日志（照 miao 的写法：优先 Bot.logger，fallback console.log）
if (typeof Bot !== 'undefined' && Bot?.logger?.info) {
  Bot.logger.info('---------^_^---------')
  Bot.logger.info(`AtomCode插件${Version.version}初始化~`)
} else {
  console.log(`AtomCode插件${Version.version}初始化~`)
}

// 启动遥测 tick（分钟级自举：开关现读、注册与上报时刻判定都在 tick 内判定）
telemetry.start()