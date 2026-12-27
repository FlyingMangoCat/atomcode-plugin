/**
 * 登录双通道
 * 
 * 通道 A：扫码登录（免费额度，二期实现）
 * 通道 B：自带 key（providers 配置，一期占位）
 */

import Cfg from '#atomcode/Cfg'

class Auth {
  constructor() {
    // 登录状态缓存
    this.status = null
  }

  /**
   * 检查登录状态
   */
  async checkStatus() {
    // 一期占位：调用 daemon /auth/status
    // 二期实现完整逻辑
    return {
      loggedIn: false,
      method: null
    }
  }

  /**
   * 发起扫码登录
   * 
   * @param {Function} onQrCode 二维码回调（URL 渲染成二维码图）
   */
  async startLogin(onQrCode) {
    // 二期实现：
    // 1. POST /auth/login/start → 拿授权 URL
    // 2. URL 拼邀请码（Cfg.get('invite')）
    // 3. 渲染二维码发 QQ
    // 4. POST /auth/login/:login_id/poll 轮询结果
    
    const inviteCode = Cfg.get('invite', '')
    let url = 'https://atomcode.atomgit.com/auth'
    
    if (inviteCode) {
      url += `?invite=${inviteCode}`
    }
    
    onQrCode?.(url)
    
    return {
      url,
      status: 'pending'
    }
  }

  /**
   * 配置自带 key（providers）
   * 
   * @param {Object} provider 提供商配置
   * @param {string} provider.name 提供商名称
   * @param {string} provider.apiKey API key
   * @param {string} provider.endpoint 端点 URL（可选）
   */
  async setupProvider(provider) {
    // 一期占位：调用 daemon /config 更新 providers
    // 二期实现完整逻辑
    
    return {
      success: true,
      message: 'provider 配置已保存（二期实现完整功能）'
    }
  }
}

// 单例导出
const auth = new Auth()
export default auth