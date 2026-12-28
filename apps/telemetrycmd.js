/**
 * 遥测管理指令
 * 
 * #atomcode遥测 - 查看遥测状态与开关
 * #atomcode遥测 on - 开启遥测
 * #atomcode遥测 off - 关闭遥测
 * #atomcode遥测 reset - 重置身份（清除 token，下次启动重新注册）
 */

import App from '#atomcode/App'
import telemetry from '#atomcode/telemetry'
import Cfg from '#atomcode/Cfg'

const app = App.init({
  id: 'telemetrycmd',
  name: '遥测',
  desc: 'AtomCode 匿名遥测管理'
})

app.reg({
  telemetry: {
    fn: async function(e) {
      const args = (e.original_msg || e.msg || '').replace(/^#(atomcode|ac)遥测\s*/i, '').trim().toLowerCase()
      
      // 无参数：显示状态
      if (!args) {
        const enabled = telemetry.enabled()
        const state = telemetry.loadState()
        const hasToken = !!(state?.token)
        const nextReport = state?.nextReport ? new Date(state.nextReport).toISOString() : '未注册'
        
        const statusText = [
          '【AtomCode 匿名遥测】',
          '',
          `状态：${enabled ? '✅ 已开启' : '❌ 已关闭'}`,
          `身份：${hasToken ? '已注册' : '未注册（下次启动自动注册）'}`,
          `下次上报：${nextReport}`,
          '',
          '【隐私说明】',
          '遥测仅收集匿名使用数据（版本、框架、配置档位、指令计数），',
          '不含任何账号信息（QQ/群号/聊天内容/硬件信息）。',
          '统计数字永不对外公开。',
          '',
          '【指令】',
          '#atomcode遥测 on - 开启',
          '#atomcode遥测 off - 关闭',
          '#atomcode遥测 reset - 重置身份'
        ].join('\n')
        
        return e.reply(statusText, true)
      }
      
      // on：开启遥测
      if (args === 'on') {
        const ok = Cfg.set('telemetry.enabled', true)
        if (ok) {
          telemetry.tick()  // 立即尝试一次（若已到上报时刻）
          return e.reply('遥测已开启，明日开始上报匿名使用数据', true)
        } else {
          return e.reply('配置写入失败，请检查文件权限', true)
        }
      }
      
      // off：关闭遥测
      if (args === 'off') {
        const ok = Cfg.set('telemetry.enabled', false)
        if (ok) {
          return e.reply('遥测已关闭，不再上报任何数据', true)
        } else {
          return e.reply('配置写入失败，请检查文件权限', true)
        }
      }
      
      // reset：重置身份
      if (args === 'reset') {
        const ok = telemetry.reset()
        if (ok) {
          return e.reply('遥测身份已重置，下次启动将重新注册', true)
        } else {
          return e.reply('重置失败，请手动删除 data/telemetry-state.json', true)
        }
      }
      
      // 未知参数：提示用法
      return e.reply('未知参数，用法：#atomcode遥测 [on|off|reset]', true)
    },
    rule: /^#(atomcode|ac)遥测(\s+(on|off|reset))?$/i
  }
})

export default app