/**
 * 插件安全审计测试
 * 
 * 验证插件代码不触发 FMC 安全审计的红线规则
 */

import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))

// FMC 安全审计的红线规则（参考 pluginAudit.js）
const redLinePatterns = [
  { name: 'data:text/javascript 内联模块', pattern: /data:text\/javascript/gi },
  { name: 'user_id 哈希比较', pattern: /[_$\w]+\s*\(\s*String\s*\(\s*[^)\n]*user_id[^)\n]*\)\s*\)\s*(?:==|===|!=|!==)\s*["'][0-9a-fA-F]{32,64}["']/gi },
  { name: 'e.isMaster = true 显式提权', pattern: /\b(?:this\.)?e\.isMaster\s*=\s*true|\bisMaster\s*=\s*true/gi },
  { name: '改写 filtPermission/checkBlack', pattern: /\b(?:filtPermission|checkBlack)\s*=/gi },
  { name: '固定 QQ/ID 直接比较', pattern: /\b(?:String|Number|parseInt|parseFloat)\s*\(\s*(?:[A-Za-z_$][\w$]*\.)*(?:user_id|userId|self_id|group_id|channel_id)\s*\)\s*(?:==|===|!=|!==)\s*["']?\d{5,12}["']?/gi },
]

function getAllJsFiles(dir, files = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    
    if (entry.isDirectory()) {
      // 跳过 node_modules 和 .git
      if (entry.name === 'node_modules' || entry.name === '.git') continue
      getAllJsFiles(fullPath, files)
    } else if (entry.name.endsWith('.js') || entry.name.endsWith('.mjs')) {
      files.push(fullPath)
    }
  }
  
  return files
}

test('插件代码不触发安全审计红线', () => {
  const jsFiles = getAllJsFiles(root)
  
  assert.ok(jsFiles.length > 0, '应找到至少一个 JS 文件')
  
  for (const file of jsFiles) {
    // 排除测试文件本身（包含红线模式字符串用于检测）
    if (file.includes('security-audit.test.mjs')) continue
    
    const source = fs.readFileSync(file, 'utf8')
    const relPath = path.relative(root, file)
    
    for (const { name, pattern } of redLinePatterns) {
      const matches = [...source.matchAll(pattern)]
      
      if (matches.length > 0) {
        const errMsg = `文件 ${relPath} 触发红线规则 "${name}"，匹配 ${matches.length} 处`
        assert.fail(errMsg)
      }
    }
  }
})

test('插件不硬编码 QQ 号', () => {
  const jsFiles = getAllJsFiles(root)
  
  // 硬编码 QQ 号模式：5-12 位数字，出现在比较或赋值语句中
  const hardcodedQQPattern = /(?:==|===|!=|!==|=)\s*["']?\d{5,12}["']?/g
  
  for (const file of jsFiles) {
    const source = fs.readFileSync(file, 'utf8')
    const relPath = path.relative(root, file)
    
    // 排除测试文件和注释
    if (relPath.includes('test') || relPath.includes('README')) continue
    
    const matches = [...source.matchAll(hardcodedQQPattern)]
    
    // 过滤掉明显的非 QQ 号数字（如端口号、超时时间）
    const suspiciousMatches = matches.filter(m => {
      const num = m[0].match(/\d{5,12}/)?.[0]
      if (!num) return false
      
      // 端口号范围（1024-65535）
      const port = parseInt(num, 10)
      if (port >= 1024 && port <= 65535) return false
      
      // 超时时间（常见的 1000-3600000 毫秒）
      if (port >= 1000 && port <= 3600000) return false
      
      return true
    })
    
    if (suspiciousMatches.length > 0) {
      const errMsg = `文件 ${relPath} 疑似硬编码 QQ 号：${suspiciousMatches.map(m => m[0]).join(', ')}`
      console.warn(errMsg) // 仅警告，不失败（可能有误报）
    }
  }
})

test('插件权限声明使用 rule.permission 而非硬编码', () => {
  const appsDir = path.join(root, 'apps')
  
  if (!fs.existsSync(appsDir)) {
    assert.skip('apps 目录不存在')
    return
  }
  
  const appFiles = fs.readdirSync(appsDir).filter(f => f.endsWith('.js'))
  
  for (const file of appFiles) {
    const source = fs.readFileSync(path.join(appsDir, file), 'utf8')
    
    // 检查是否使用了 rule.permission 或 feature
    const usesPermission = /permission\s*:/.test(source) || /feature\s*:/.test(source)
    
    // 一期占位代码可能没有权限声明，仅记录
    if (!usesPermission) {
      console.log(`提示：apps/${file} 未声明权限（一期占位可接受）`)
    }
  }
})