/**
 * 任务派发指令
 * 
 * #atomcode <任务> - 派发 AI 编码任务
 * #atomcode新会话 - 开始新会话
 * #atomcode停止 - 停止当前任务
 */

import App from '#atomcode/App'

const app = App.init({
  id: 'task',
  name: '任务',
  desc: 'AtomCode 任务派发'
})

app.reg({
  task: {
    fn: async function(e) {
      // 一期占位：返回提示
      return e.reply('任务派发功能开发中，请先使用 #atomcode帮助 查看指令列表', true)
    },
    rule: /^#(atomcode|ac)(\s+|(?!新会话|停止|目录|过程|登录|额度|安装|更新|配置|帮助|版本)).*$/i
  },
  
  newSession: {
    fn: async function(e) {
      return e.reply('新会话功能开发中', true)
    },
    rule: /^#(atomcode|ac)新会话$/i
  },
  
  stop: {
    fn: async function(e) {
      return e.reply('停止功能开发中', true)
    },
    rule: /^#(atomcode|ac)停止$/i
  }
})

export default app