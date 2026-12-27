/**
 * 插件加载测试
 * 
 * 验证插件入口、组件导出、别名解析
 */

import assert from 'node:assert/strict'
import test from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const indexPath = pathToFileURL(`${root}index.js`).href

test('插件入口可导入且导出 apps', async () => {
  const plugin = await import(indexPath)
  
  // 照 miao 的导出结构：{ apps: { help: class, task: class, ... } }
  assert.ok(plugin.apps, '应导出 apps 对象')
  assert.equal(typeof plugin.apps, 'object', 'apps 应为对象')
  
  // 检查已知 app 存在（apps 对象的键）
  const appKeys = Object.keys(plugin.apps)
  assert.ok(appKeys.length > 0, 'apps 应包含至少一个 app')
  
  assert.ok('help' in plugin.apps, '应导出 help app')
  assert.ok('task' in plugin.apps, '应导出 task app')
  assert.ok('lifecycle' in plugin.apps, '应导出 lifecycle app')
  assert.ok('configcmd' in plugin.apps, '应导出 configcmd app')
  
  // 每个 app 应为类（有 prototype）
  for (const key of appKeys) {
    assert.equal(typeof plugin.apps[key], 'function', `apps.${key} 应为类`)
    assert.ok(plugin.apps[key].prototype, `apps.${key} 应有 prototype`)
  }
})

test('组件别名可解析', async () => {
  // 测试 #atomcode 主入口
  const components = await import('#atomcode')
  assert.ok(components.Cfg, 'Cfg 组件应存在')
  assert.ok(components.Common, 'Common 组件应存在')
  assert.ok(components.Version, 'Version 组件应存在')
  assert.ok(components.App, 'App 组件应存在')
  
  // 测试 #atomcode/App
  const App = await import('#atomcode/App')
  assert.ok(App.default, 'App 默认导出应存在')
  
  // 测试 #atomcode/Version
  const Version = await import('#atomcode/Version')
  assert.ok(Version.default, 'Version 默认导出应存在')
  assert.equal(typeof Version.default.version, 'string', 'Version.version 应为字符串')
})

test('Version 核心探测正常工作', async () => {
  const { default: Version } = await import('#atomcode/Version')
  
  const coreType = Version.coreType()
  assert.ok(['fmc', 'miao', 'trss', 'unknown'].includes(coreType), '核心类型应为已知值')
  
  assert.equal(typeof Version.isFmc, 'boolean', 'isFmc 应为布尔值')
  assert.equal(typeof Version.isMiao, 'boolean', 'isMiao 应为布尔值')
})

test('Cfg 配置读取正常工作', async () => {
  const { default: Cfg } = await import('#atomcode/Cfg')
  
  // 读取默认配置项
  const enable = Cfg.get('enable')
  assert.equal(typeof enable, 'boolean', 'enable 应为布尔值')
  
  const port = Cfg.get('daemon_port')
  assert.equal(typeof port, 'number', 'daemon_port 应为数字')
  assert.ok(port > 0 && port < 65536, 'daemon_port 应在有效范围内')
  
  // 读取不存在的配置项应返回默认值
  const nonexistent = Cfg.get('nonexistent_key', 'default')
  assert.equal(nonexistent, 'default', '不存在的键应返回默认值')
})