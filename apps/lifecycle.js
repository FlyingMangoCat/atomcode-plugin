/**
 * 生命周期指令
 * 
 * #atomcode登录 - 扫码登录
 * #atomcode额度 - 查询用量
 * #atomcode安装 - 安装/更新 atomcode
 * #atomcode更新 - 检查新版
 */

import App from '#atomcode/App'

const app = App.init({
  id: 'lifecycle',
  name: '生命周期',
  desc: 'AtomCode 安装/登录/额度管理'
})

app.reg({
  login: {
    fn: async function(e) {
      return e.reply('登录功能开发中（二期实现扫码通道）', true)
    },
    rule: /^#(atomcode|ac)登录$/i
  },
  
  usage: {
    fn: async function(e) {
      return e.reply('额度查询功能开发中', true)
    },
    rule: /^#(atomcode|ac)额度$/i
  },
  
  install: {
    fn: async function(e) {
      return e.reply('安装功能开发中（阶段一实现安装托管）', true)
    },
    rule: /^#(atomcode|ac)安装$/i
  },
  
  update: {
    fn: async function(e) {
      return e.reply('更新检查功能开发中', true)
    },
    rule: /^#(atomcode|ac)更新$/i
  }
})

export default app