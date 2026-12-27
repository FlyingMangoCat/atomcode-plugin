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

// 导出所有 apps 模块
export * from './apps/index.js'

// 初始化日志
const version = Version.version
const coreType = Version.coreType()

console.log(`[AtomCode] 插件 v${version} 初始化`)
console.log(`[AtomCode] 核心类型: ${coreType}`)

// 核心联动检测（FMC 专属功能）
if (coreType === 'fmc') {
  console.log('[AtomCode] 检测到 FMC 核心，启用联动功能（门禁/面板/台账）')
} else {
  console.log('[AtomCode] 独立模式运行（无核心联动）')
}