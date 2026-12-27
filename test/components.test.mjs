/**
 * 组件单元测试
 * 
 * 测试 Cfg/Common/Version/Data/Format 组件的核心功能
 */

import assert from 'node:assert/strict'
import test from 'node:test'

test('Cfg 配置读写', async () => {
  const { default: Cfg } = await import('#atomcode/Cfg')
  
  // 测试读取
  const enable = Cfg.get('enable')
  assert.equal(typeof enable, 'boolean')
  
  // 测试嵌套键路径
  const port = Cfg.get('daemon_port')
  assert.equal(typeof port, 'number')
  
  // 测试默认值
  const fallback = Cfg.get('nonexistent', 'fallback')
  assert.equal(fallback, 'fallback')
  
  // 测试重新加载
  Cfg.reload()
  const enableAfterReload = Cfg.get('enable')
  assert.equal(typeof enableAfterReload, 'boolean')
})

test('Common 工具函数', async () => {
  const { default: Common } = await import('#atomcode/Common')
  
  // 测试消息分片
  const shortMsg = 'hello'
  const chunks = Common.splitMessage(shortMsg, 10)
  assert.equal(chunks.length, 1)
  assert.equal(chunks[0], 'hello')
  
  const longMsg = 'a'.repeat(5000)
  const longChunks = Common.splitMessage(longMsg, 1000)
  assert.ok(longChunks.length > 1, '长消息应被分片')
  
  // 测试错误格式化
  const timeoutErr = new Error('ETIMEDOUT: connection timeout')
  const formatted = Common.formatError(timeoutErr)
  assert.ok(formatted.includes('连接超时'), '应映射常见错误')
  
  // 测试路径规范化
  const windowsPath = 'C:\\Users\\test\\path'
  const normalized = Common.normalizePath(windowsPath)
  assert.ok(!normalized.includes('\\'), '应转换反斜杠为正斜杠')
  
  // 测试安全 JSON 解析
  const validJson = '{"key":"value"}'
  const parsed = Common.safeJsonParse(validJson, {})
  assert.equal(parsed.key, 'value')
  
  const invalidJson = '{invalid}'
  const fallback = Common.safeJsonParse(invalidJson, { default: true })
  assert.equal(fallback.default, true)
  
  // 测试唯一 ID 生成
  const id1 = Common.generateId('test')
  const id2 = Common.generateId('test')
  assert.notEqual(id1, id2, '两次生成的 ID 应不同')
  assert.ok(id1.startsWith('test_'), 'ID 应以指定前缀开头')
})

test('Version 核心探测', async () => {
  const { default: Version } = await import('#atomcode/Version')
  
  // 测试版本字符串
  assert.equal(typeof Version.version, 'string')
  assert.ok(Version.version.match(/^\d+\.\d+\.\d+/), '版本号应遵循 semver')
  
  // 测试核心类型
  const coreType = Version.coreType()
  assert.ok(['fmc', 'miao', 'trss', 'unknown'].includes(coreType))
  
  // 测试布尔属性
  assert.equal(typeof Version.isFmc, 'boolean')
  assert.equal(typeof Version.isMiao, 'boolean')
  
  // isFmc 和 isMiao 互斥
  if (Version.isFmc) {
    assert.equal(Version.isMiao, false)
  }
})

test('Version CHANGELOG 解析', async () => {
  const { default: Version } = await import('#atomcode/Version')
  
  // 当前版本号与 package.json 一致
  assert.equal(Version.version, Version.currentVersion, 'currentVersion 应与 package.json 版本一致')
  
  // changelogs 非空且结构正确
  const changelogs = Version.changelogs
  assert.ok(Array.isArray(changelogs), 'changelogs 应为数组')
  assert.ok(changelogs.length > 0, 'changelogs 不应为空')
  
  const first = changelogs[0]
  assert.ok(first.version, '版本条目应有 version')
  assert.ok(Array.isArray(first.logs), '版本条目应有 logs 数组')
  
  // 一级条目结构：title 为 HTML 字符串，logs 为子条目数组
  const entry = first.logs[0]
  assert.equal(typeof entry.title, 'string', '一级条目 title 应为字符串')
  assert.ok(Array.isArray(entry.logs), '一级条目应有 logs 子数组')
  
  // 行内标记转换：反引号转 cmd span，星号前缀已剥离
  for (const log of first.logs) {
    assert.ok(!log.title.startsWith('*'), 'title 不应残留 * 前缀')
    for (const sub of log.logs) {
      assert.ok(!sub.startsWith('*'), '子条目不应残留 * 前缀')
    }
  }
  
  // 手动重载不报错
  const reloaded = Version.reloadChangelog(4)
  assert.ok(reloaded.changelogs.length > 0, 'reloadChangelog 应返回解析结果')
})

test('Format 格式化工具', async () => {
  const { default: Format } = await import('#atomcode/Format')
  
  // 测试代码块
  const code = 'console.log("hello")'
  const block = Format.codeBlock(code, 'javascript')
  assert.ok(block.startsWith('```javascript'), '应以语言标识开头')
  assert.ok(block.endsWith('```'), '应以结束标记结尾')
  assert.ok(block.includes(code), '应包含代码内容')
  
  // 测试时间格式化
  const now = Date.now()
  const formatted = Format.time(now, 'YYYY-MM-DD')
  assert.ok(formatted.match(/^\d{4}-\d{2}-\d{2}$/), '应格式化为 YYYY-MM-DD')
  
  // 测试持续时长
  const duration = Format.duration(3661000) // 1小时1分1秒
  assert.ok(duration.includes('小时') || duration.includes('分钟'), '应包含时间单位')
  
  // 测试文件大小
  const size = Format.fileSize(1048576) // 1 MB
  assert.ok(size.includes('MB'), '应正确显示 MB')
  
  // 测试进度条
  const bar = Format.progressBar(50, 100, 10)
  assert.ok(bar.includes('50%'), '应显示百分比')
  
  // 测试截断
  const longText = 'a'.repeat(100)
  const truncated = Format.truncate(longText, 10)
  assert.ok(truncated.length <= 10, '截断后长度不应超过限制')
  assert.ok(truncated.endsWith('...'), '应以省略号结尾')
})

test('Data 数据管理', async () => {
  const { default: Data } = await import('#atomcode/Data')
  
  // 测试缓存读写（Data.cache 是 Map 实例，用 get/set 方法）
  const key = 'test_key'
  const value = { test: 'data' }
  
  Data.cache.set(key, value)
  const cached = Data.cache.get(key)
  assert.deepEqual(cached, value, '缓存应返回写入的值')
  
  // 测试清除缓存
  Data.cache.delete(key)
  const cleared = Data.cache.get(key)
  assert.equal(cleared, undefined, '清除后应返回 undefined')
  
  // 测试 JSON 读写（使用临时文件）
  const testFile = 'test-data.json'
  const testData = { hello: 'world' }
  
  Data.writeJson(testFile, testData)
  const readData = Data.readJson(testFile, {})
  assert.deepEqual(readData, testData, 'JSON 读写应一致')
  
  // 清理测试文件
  Data.writeJson(testFile, null)
})