/**
 * 配置指令
 * 
 * #atomcode配置 - 查看配置摘要
 * #atomcode目录 [路径] - 查看/切换工作目录
 * #atomcode过程 [完整|进度|答案] - 过程显示档位
 */

import App from '#atomcode/App'

const app = App.init({
  id: 'configcmd',
  name: '配置',
  desc: 'AtomCode 配置与目录管理'
})

app.reg({
  config: {
    fn: async function(e) {
      return e.reply('配置摘要功能开发中（FMC 本体可用面板图形化配置）', true)
    },
    rule: /^#atomcode配置$/i
  },
  
  directory: {
    fn: async function(e) {
      return e.reply('目录管理功能开发中', true)
    },
    rule: /^#atomcode目录/i
  },
  
  process: {
    fn: async function(e) {
      return e.reply('过程档位切换功能开发中（二期实现）', true)
    },
    rule: /^#atomcode过程/i
  }
})

export const configcmd = app.v3App()