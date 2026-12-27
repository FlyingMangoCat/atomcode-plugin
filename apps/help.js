/**
 * 帮助指令
 * 
 * #atomcode帮助 - 显示插件使用说明
 * #atomcode更新日志 - 渲染版本更新日志卡片
 */

import App from '#atomcode/App'
import Version from '#atomcode/Version'

const app = App.init({
  id: 'help',
  name: '帮助',
  desc: 'AtomCode 插件帮助'
})

app.reg({
  help: {
    fn: async function(e) {
      const helpText = [
        '【AtomCode 插件】',
        '',
        '指令列表：',
        '#atomcode <任务> - 派发 AI 编码任务',
        '#atomcode新会话 - 开始新会话',
        '#atomcode目录 [路径] - 查看/切换工作目录',
        '#atomcode停止 - 停止当前任务',
        '#atomcode过程 [完整|进度|答案] - 过程显示档位',
        '#atomcode登录 - 扫码登录（免费额度）',
        '#atomcode额度 - 查询 CodingPlan 用量',
        '#atomcode安装 - 安装/更新 atomcode',
        '#atomcode更新 - 检查上游新版',
        '#atomcode配置 - 查看配置摘要',
        '#atomcode更新日志 - 查看版本更新日志',
        '#atomcode帮助 - 显示本帮助',
        '',
        '【权限下放风险提示】',
        'AI Agent 拥有执行命令、读写文件的能力。',
        '把使用权下放给管理员/其他级别前请想清楚：',
        '- 被授权者能用 Agent 在你机器上干活，干坏了后果自负',
        '- 建议只下放给信得过的核心成员',
        '- 写入类能力比只读查询风险高一个量级',
        '',
        '【更多信息】',
        '仓库：https://gitee.com/huifeidemangguomao/atomcode-plugin'
      ].join('\n')
      
      return e.reply(helpText, true)
    },
    rule: /^#atomcode帮助$/i
  },

  changelog: {
    fn: async function(e) {
      // 渲染版本更新日志卡片
      const changelogs = Version.changelogs
      const currentVersion = Version.currentVersion

      if (!changelogs || changelogs.length === 0) {
        return e.reply('暂无更新日志', true)
      }

      // 使用 FMC 的 e.runtime.render 渲染卡片
      // 模板路径：resources/atomcode/version-info.html
      // 数据：{ currentVersion, changelogs }
      try {
        await e.runtime.render(
          'atomcode-plugin',  // 插件名（用于 pluResPath 计算）
          'atomcode/version-info',  // 模板路径（相对 resources/）
          {
            currentVersion,
            changelogs,
            sys: {
              scale: 1.2,  // 放大 1.2 倍（照 miao 的 scale）
              copyright: `Created By AtomCode Plugin v${Version.version}`
            }
          },
          {
            retType: 'default'  // 直接回复图片
          }
        )
      } catch (err) {
        // 渲染失败降级为文字
        console.error('[AtomCode] 更新日志渲染失败:', err.message)
        let text = `【AtomCode 更新日志】当前版本 ${currentVersion}\n\n`
        for (const cl of changelogs) {
          text += `版本 ${cl.version}：\n`
          for (const log of cl.logs) {
            text += `* ${log.title}\n`
            for (const sub of log.logs) {
              text += `  - ${sub}\n`
            }
          }
          text += '\n'
        }
        return e.reply(text, true)
      }
    },
    rule: /^#atomcode更新日志$/i
  }
})

export const help = app.v3App()