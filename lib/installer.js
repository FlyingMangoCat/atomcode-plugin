/**
 * atomcode 安装托管
 * 
 * 负责：
 * - 检测 atomcode 是否已安装
 * - 下载并安装官方构建
 * - 检查上游新版本
 */

import fs from 'node:fs'
import path from 'node:path'
import { exec } from 'node:child_process'
import { promisify } from 'node:util'
import Cfg from '#atomcode/Cfg'
import telemetry from './telemetry.js'

const execAsync = promisify(exec)

class Installer {
  constructor() {
    this.installed = false
    this.version = null
  }

  /**
   * 检测 atomcode 是否已安装
   */
  async detect() {
    try {
      const { stdout } = await execAsync('atomcode --version', { timeout: 5000 })
      this.installed = true
      this.version = stdout.trim()
      return { installed: true, version: this.version }
    } catch {
      this.installed = false
      this.version = null
      return { installed: false, version: null }
    }
  }

  /**
   * 安装官方构建
   * 
   * @param {Function} onProgress 进度回调
   */
  async installOfficial(onProgress) {
    onProgress?.('正在下载安装脚本...')
    
    try {
      // 检测平台
      const platform = process.platform
      let installCmd = ''
      
      if (platform === 'win32') {
        // Windows: 下载 install.ps1
        installCmd = `powershell -Command "irm https://atomcode.atomgit.com/install.ps1 | iex"`
      } else {
        // Linux/Termux: 下载 install.sh
        installCmd = `curl -fsSL https://atomcode.atomgit.com/install.sh | sh`
      }
      
      onProgress?.('正在执行安装脚本...')
      
      const { stdout, stderr } = await execAsync(installCmd, {
        timeout: 300000, // 5 分钟超时
        shell: true
      })
      
      onProgress?.('安装完成，正在验证...')
      
      // 验证安装
      const detection = await this.detect()
      
      if (!detection.installed) {
        throw new Error('安装后验证失败')
      }
      
      // 遥测埋点：安装成功（族='安装'，指令='成功'）
      telemetry.count('安装', '成功')
      
      onProgress?.(`AtomCode v${detection.version} 安装成功`)
      
      return detection
    } catch (err) {
      // 遥测埋点：安装失败（族='安装'，指令='失败'）
      telemetry.count('安装', '失败')
      onProgress?.(`安装失败: ${err.message}`)
      throw err
    }
  }

  /**
   * 检查上游新版本
   */
  async checkUpdate() {
    if (!this.installed) {
      await this.detect()
    }
    
    if (!this.installed) {
      return { hasUpdate: false, reason: 'atomcode 未安装' }
    }
    
    try {
      // 查询上游最新版本（假设官方提供版本查询 API）
      // 一期占位：返回无更新
      return {
        hasUpdate: false,
        currentVersion: this.version,
        latestVersion: this.version
      }
    } catch (err) {
      return { hasUpdate: false, error: err.message }
    }
  }

  /**
   * 获取安装状态摘要
   */
  getStatus() {
    return {
      installed: this.installed,
      version: this.version,
      platform: process.platform
    }
  }
}

// 单例导出
const installer = new Installer()
export default installer