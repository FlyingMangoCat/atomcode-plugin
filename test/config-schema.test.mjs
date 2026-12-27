/**
 * 配置 schema 测试
 * 
 * 验证 schema.yaml 语法、键路径存在性、枚举选项一致性
 */

import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import YAML from 'yaml'

const root = fileURLToPath(new URL('../', import.meta.url))
const schemaPath = path.join(root, 'config', 'schema.yaml')
const defaultConfigPath = path.join(root, 'config', 'default_config', 'atomcode.yaml')

const parse = (text) => YAML.parse(text)

test('schema.yaml 语法合法且为对象结构', () => {
  const text = fs.readFileSync(schemaPath, 'utf8')
  const doc = parse(text)
  
  assert.ok(doc && typeof doc === 'object' && !Array.isArray(doc), 'schema.yaml 顶层必须是映射')
  
  for (const [file, entries] of Object.entries(doc)) {
    assert.ok(file.endsWith('.yaml') || file.endsWith('.yml'), `文件名必须以 .yaml 结尾：${file}`)
    assert.ok(entries && typeof entries === 'object', `${file} 下必须是键路径映射`)
  }
})

test('登记的配置文件在 default_config 中真实存在', () => {
  const doc = parse(fs.readFileSync(schemaPath, 'utf8'))
  
  for (const file of Object.keys(doc)) {
    const target = path.join(root, 'config', 'default_config', file)
    assert.ok(fs.existsSync(target), `schema.yaml 登记的配置文件不存在：${file}`)
  }
})

test('登记的键路径在默认配置中真实存在', () => {
  const doc = parse(fs.readFileSync(schemaPath, 'utf8'))
  const cfg = parse(fs.readFileSync(defaultConfigPath, 'utf8')) || {}
  
  for (const [file, entries] of Object.entries(doc)) {
    for (const keyPath of Object.keys(entries)) {
      // 分组标题条目（只有 title 无 type/options）允许指向嵌套父节点
      const value = keyPath.split('.').reduce((node, key) => (node == null ? undefined : node[key]), cfg)
      assert.ok(value !== undefined, `${file} 登记的键路径在默认配置中不存在：${keyPath}`)
    }
  }
})

test('枚举选项值与默认值类型一致，且选项非空不重复', () => {
  const doc = parse(fs.readFileSync(schemaPath, 'utf8'))
  const cfg = parse(fs.readFileSync(defaultConfigPath, 'utf8')) || {}
  
  for (const [file, entries] of Object.entries(doc)) {
    for (const [keyPath, desc] of Object.entries(entries)) {
      if (!desc || typeof desc !== 'object') continue
      
      assert.ok(desc.title, `${file}:${keyPath} 缺少 title`)
      
      if (!Array.isArray(desc.options)) continue
      
      assert.ok(desc.options.length > 0, `${file}:${keyPath} options 为空`)
      
      const seen = new Set()
      for (const opt of desc.options) {
        assert.ok('value' in opt, `${file}:${keyPath} 选项缺少 value`)
        const value = String(opt.value)
        assert.ok(!seen.has(value), `${file}:${keyPath} 选项值重复：${value}`)
        seen.add(value)
      }
      
      // 检查默认值是否在选项列表中
      const current = keyPath.split('.').reduce((node, key) => (node == null ? undefined : node[key]), cfg)
      if (current !== undefined && current !== null && !Array.isArray(current)) {
        assert.ok(seen.has(String(current)), `${file}:${keyPath} 默认值 ${current} 不在选项列表中`)
      }
    }
  }
})

test('默认配置语法合法', () => {
  const text = fs.readFileSync(defaultConfigPath, 'utf8')
  const cfg = parse(text)
  
  assert.ok(cfg && typeof cfg === 'object', '默认配置必须是对象')
  assert.ok('enable' in cfg, '默认配置应包含 enable 键')
  assert.ok('daemon_port' in cfg, '默认配置应包含 daemon_port 键')
})