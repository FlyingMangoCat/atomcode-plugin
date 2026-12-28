/**
 * 遥测模块行为测试
 * 
 * 测试核心功能：状态管理、配置开关、计数埋点、注册/心跳流程、到点判定、换发自愈
 */

import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const root = path.resolve(__dirname, '..')
const statePath = path.join(root, 'data', 'telemetry-state.json')

test('Telemetry 状态管理', async () => {
  const { default: telemetry } = await import('#atomcode/telemetry')
  
  // 初始状态：无 token
  telemetry.reset()
  assert.equal(telemetry.state, null, '重置后状态应为 null')
  
  // count 埋点：累积计数
  telemetry.count('任务', '成功')
  telemetry.count('任务', '成功')
  telemetry.count('任务', '失败')
  telemetry.count('配置', 'config')
  
  const state = telemetry.loadState()
  assert.ok(state, '状态应已加载')
  assert.equal(state.ct['任务']['成功'], 2, '成功计数应为 2')
  assert.equal(state.ct['任务']['失败'], 1, '失败计数应为 1')
  assert.equal(state.ct['配置']['config'], 1, 'config 计数应为 1')
  
  // 状态持久化：重启后计数保留
  telemetry.reset()
  const stateAfterReset = telemetry.loadState()
  assert.equal(stateAfterReset, null, '重置后状态文件应删除')
})

test('Telemetry 配置开关', async () => {
  const { default: telemetry } = await import('#atomcode/telemetry')
  const Cfg = (await import('#atomcode/Cfg')).default
  
  // 默认开启
  assert.equal(telemetry.enabled(), true, '默认应开启')
  
  // 关闭开关
  Cfg.set('telemetry.enabled', false)
  assert.equal(telemetry.enabled(), false, '关闭后应返回 false')
  
  // 恢复开启
  Cfg.set('telemetry.enabled', true)
  assert.equal(telemetry.enabled(), true, '恢复后应返回 true')
})

test('Telemetry 配置快照构建', async () => {
  const { default: telemetry } = await import('#atomcode/telemetry')
  const Cfg = (await import('#atomcode/Cfg')).default
  
  // 默认配置
  const cf = telemetry.buildConfigSnapshot()
  assert.ok(cf.pl >= 1 && cf.pl <= 3, 'pl 应在 1-3 范围')
  assert.ok(cf.mc >= 1 && cf.mc <= 10, 'mc 应在 1-10 范围')
  assert.ok(cf.wl >= 0 && cf.wl <= 99, 'wl 应在 0-99 范围')
  
  // 修改配置后快照更新
  Cfg.set('process_level', 'full')
  Cfg.set('max_concurrent', 5)
  Cfg.set('working_dir_whitelist', ['/path1', '/path2'])
  
  const cfUpdated = telemetry.buildConfigSnapshot()
  assert.equal(cfUpdated.pl, 1, 'full 应映射为 1')
  assert.equal(cfUpdated.mc, 5, 'mc 应为 5')
  assert.equal(cfUpdated.wl, 2, 'wl 应为 2（两个白名单目录）')
  
  // 恢复默认
  Cfg.set('process_level', 'answer')
  Cfg.set('max_concurrent', 1)
  Cfg.set('working_dir_whitelist', [])
})

test('Telemetry 框架探测', async () => {
  const { default: telemetry } = await import('#atomcode/telemetry')
  
  const fw = telemetry.detectFramework()
  assert.ok(fw >= 1 && fw <= 4, 'fw 应在 1-4 范围')
})

test('Telemetry OS 探测', async () => {
  const { default: telemetry } = await import('#atomcode/telemetry')
  
  const os = telemetry.detectOS()
  assert.ok(os >= 1 && os <= 4, 'os 应在 1-4 范围')
  
  // 当前平台应为已知值
  const platform = process.platform
  if (platform === 'linux') assert.equal(os, 1)
  else if (platform === 'darwin') assert.equal(os, 2)
  else if (platform === 'win32') assert.equal(os, 3)
})

test('Telemetry Node 版本探测', async () => {
  const { default: telemetry } = await import('#atomcode/telemetry')
  
  const nv = telemetry.detectNodeMajor()
  assert.ok(nv >= 16 && nv <= 99, 'nv 应在 16-99 范围')
  
  // 与 process.version 一致
  const expected = parseInt(process.version.slice(1).split('.')[0])
  assert.equal(nv, expected, 'nv 应与 process.version 主版本一致')
})

test('Telemetry 插件版本读取', async () => {
  const { default: telemetry } = await import('#atomcode/telemetry')
  
  const pv = telemetry.pluginVersion()
  assert.match(pv, /^\d+\.\d+\.\d+$/, 'pv 应符合 semver 格式')
  
  // 与 package.json 一致
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
  assert.equal(pv, pkg.version, 'pv 应与 package.json version 一致')
})

test('Telemetry 注册流程（mock fetch）', async () => {
  const { default: telemetry } = await import('#atomcode/telemetry')
  
  // 清理状态
  telemetry.reset()
  
  // mock fetch 返回 token
  const mockToken = '12345678-1234-1234-1234-123456789abc'
  const mockOffset = 3600
  global.fetch = async (url, opts) => {
    assert.match(url, /\/register$/, '应调用 /register 端点')
    assert.equal(opts.method, 'POST')
    const body = JSON.parse(opts.body)
    assert.ok(body.pv, '应带 pv 参数')
    
    return {
      status: 200,
      json: async () => ({ v: 2, s: 1, d: { token: mockToken, offset: mockOffset } })
    }
  }
  
  // 执行注册
  const ok = await telemetry.register()
  assert.equal(ok, true, '注册应成功')
  
  const state = telemetry.loadState()
  assert.equal(state.token, mockToken, 'token 应已持久化')
  assert.equal(state.offset, mockOffset, 'offset 应已持久化')
  assert.ok(state.nextReport - Date.now() > (mockOffset - 60) * 1000, 'nextReport 应为当前时间 + offset 秒')
  
  // 清理
  telemetry.reset()
  delete global.fetch
})

test('Telemetry 心跳流程（mock fetch）', async () => {
  const { default: telemetry } = await import('#atomcode/telemetry')
  
  // 准备状态
  telemetry.reset()
  telemetry.count('任务', '成功')
  telemetry.state = {
    token: '12345678-1234-1234-1234-123456789abc',
    offset: 3600,
    nextReport: 0,
    ct: { '任务': { '成功': 1 } }
  }
  telemetry.saveState()
  
  // mock fetch 返回成功
  global.fetch = async (url, opts) => {
    assert.match(url, /\/hb$/, '应调用 /hb 端点')
    assert.equal(opts.method, 'POST')
    const body = JSON.parse(opts.body)
    assert.ok(body.tk, '应带 tk 参数')
    assert.ok(body.pv, '应带 pv 参数')
    assert.ok(body.fw, '应带 fw 参数')
    assert.ok(body.os, '应带 os 参数')
    assert.ok(body.nv, '应带 nv 参数')
    assert.ok(body.cf, '应带 cf 参数')
    assert.ok(body.ts, '应带 ts 参数')
    assert.ok(body.ct, '应带 ct 参数（当日有触发）')
    
    return {
      status: 200,
      json: async () => ({ v: 2, s: 1, d: {} })
    }
  }
  
  // 执行心跳
  const ok = await telemetry.heartbeat()
  assert.equal(ok, true, '心跳应成功')
  
  const state = telemetry.loadState()
  assert.ok(state.nextReport - Date.now() > 1800 * 1000, 'nextReport 应重算为当前时间 + offset 秒（3600）')
  assert.deepEqual(state.ct, {}, 'ct 应已清零')
  
  // 清理
  telemetry.reset()
  delete global.fetch
})

test('Telemetry 换发自愈（mock fetch 返回 reissued）', async () => {
  const { default: telemetry } = await import('#atomcode/telemetry')
  
  // 准备旧 token 状态
  telemetry.reset()
  telemetry.state = {
    token: 'old-token-1234-1234-1234-123456789abc',
    offset: 3600,
    nextReport: 0,
    ct: {}
  }
  telemetry.saveState()
  
  // mock fetch 返回换发信号
  const newToken = 'new-token-5678-5678-5678-56789abcdef'
  const newOffset = 7200
  global.fetch = async (url, opts) => {
    return {
      status: 200,
      json: async () => ({
        v: 2,
        s: 1,
        d: { reissued: true, token: newToken, offset: newOffset }
      })
    }
  }
  
  // 执行心跳（应触发自愈）
  await telemetry.heartbeat()
  
  const state = telemetry.loadState()
  assert.equal(state.token, newToken, 'token 应已换发为新值')
  assert.equal(state.offset, newOffset, 'offset 应已更新')
  
  // 清理
  telemetry.reset()
  delete global.fetch
})

test('Telemetry 注册限流（429）', async () => {
  const { default: telemetry } = await import('#atomcode/telemetry')
  
  telemetry.reset()
  
  // mock fetch 返回 429
  global.fetch = async () => ({
    status: 429,
    json: async () => ({ v: 2, s: 0, msg: 'RATE_LIMITED' })
  })
  
  // 执行注册（应失败并设置重试门槛）
  const ok = await telemetry.register()
  assert.equal(ok, false, '429 时注册应失败')
  assert.ok(telemetry.nextRegisterAt > Date.now(), '应设置重试门槛（次日）')
  
  // 清理
  telemetry.reset()
  delete global.fetch
})

test('Telemetry 心跳恒成功口径（网络失败不清空 ct）', async () => {
  const { default: telemetry } = await import('#atomcode/telemetry')
  
  // 准备状态
  telemetry.reset()
  telemetry.count('任务', '成功')
  telemetry.state = {
    token: '12345678-1234-1234-1234-123456789abc',
    offset: 3600,
    nextReport: 0,
    ct: { '任务': { '成功': 1 } }
  }
  telemetry.saveState()
  
  // mock fetch 抛异常（网络失败）
  global.fetch = async () => {
    throw new Error('Network error')
  }
  
  // 执行心跳（应失败但 ct 不清空）
  const ok = await telemetry.heartbeat()
  assert.equal(ok, false, '网络失败时心跳应返回 false')
  
  const state = telemetry.loadState()
  assert.equal(state.ct['任务']['成功'], 1, '网络失败时 ct 应保留（下次重发）')
  
  // 清理
  telemetry.reset()
  delete global.fetch
})

test('Telemetry 族名白名单守卫（非白名单族不计数）', async () => {
  const { default: telemetry } = await import('#atomcode/telemetry')
  
  telemetry.reset()
  
  // 非白名单族名（如动态类名 'cls'、英文 id 'task'）不应计数
  // 防止心跳 ct 混入未知族
  telemetry.count('cls', 'someCmd')
  telemetry.count('task', 'task')
  telemetry.count('unknown', 'cmd')
  
  const state = telemetry.loadState()
  assert.equal(state, null, '全部为非白名单族时不应产生状态')
  
  // 白名单族名正常计数
  telemetry.count('帮助', 'show')
  telemetry.count('遥测', 'report')
  
  const state2 = telemetry.loadState()
  assert.equal(state2.ct['帮助']['show'], 1, '帮助族计数应为 1')
  assert.equal(state2.ct['遥测']['report'], 1, '遥测族计数应为 1')
  assert.equal(state2.ct['cls'], undefined, '非白名单族 cls 不应入库')
  assert.equal(state2.ct['task'], undefined, '非白名单族 task 不应入库')
  
  // 清理
  telemetry.reset()
})