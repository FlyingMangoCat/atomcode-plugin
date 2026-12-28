/**
 * 业务基类（App 模式）
 * 
 * 学 miao 的 App.js：声明式注册 apps，自动生成 rule
 * 完全自包含，不依赖 #miao
 */

import lodash from 'lodash'
import Plugin from './common/Plugin.js'
import Version from './Version.js'
import telemetry from '../lib/telemetry.js'

class App {
  constructor(cfg) {
    this.id = cfg.id
    this.cfg = cfg
    this.apps = {}
  }

  reg(key, fn, cfg = {}) {
    if (lodash.isPlainObject(key)) {
      lodash.forEach(key, (cfg, k) => {
        this.reg(k, cfg.fn, cfg)
      })
    } else {
      this.apps[key] = {
        fn,
        ...cfg
      }
    }
  }

  // 获取v3执行方法
  v3App() {
    let cfg = this.cfg || {}
    let rules = []
    let check = []
    let event = cfg.event
    let cls = class extends Plugin {
      constructor() {
        super({
          name: `AtomCode:${cfg.name || cfg.id}`,
          dsc: cfg.desc || cfg.name || 'AtomCode 插件',
          event: event === 'poke' ? 'notice.*.poke' : 'message',
          priority: cfg.priority || 50,
          rule: rules
        })
      }

      accept(e) {
        e.original_msg = e.original_msg || e.msg
        for (let idx = 0; idx < check.length; idx++) {
          if (check[idx](e, e.original_msg) === true) {
            return true
          }
        }
      }
    }

    for (let key in this.apps) {
      let app = this.apps[key]
      key = lodash.camelCase(key)
      let rule = app.rule || app.reg || 'noCheck'
      
      if (event !== 'poke') {
        if (typeof rule === 'string') {
          if (rule === 'noCheck') {
            rule = '.*'
          }
        } else {
          rule = lodash.trim(rule.toString(), '/')
        }
      } else {
        rule = '.*'
      }

      rules.push({
        reg: rule,
        fnc: key
      })

      if (app.check) {
        check.push(app.check)
      }

      cls.prototype[key] = async function(e) {
        e = this.e || e
        const self_id = e.self_id || e.bot?.uin || Bot.uin
        
        if (event === 'poke') {
          if (e.notice_type === 'group') {
            if (e.target_id !== self_id && !e.isPoke) {
              return false
            }
            if (e.user_id === self_id) {
              e.user_id = e.operator_id
            }
          }
          e.isPoke = true
          e.msg = '#poke#'
        }
        
        e.original_msg = e.original_msg || e.msg
        
        // 遥测埋点：指令调用计数（族=插件名 cfg.name，即遥测 6 族白名单族名；指令=key）
        telemetry.count(cfg.name, key)
        
        try {
          return await app.fn.call(this, e)
        } catch (err) {
          // 错误处理：直接回复错误信息
          console.error(`[AtomCode:${key}] 执行失败:`, err)
          e.reply(`执行失败: ${err.message}`)
        }
      }

      if (app.yzRule && app.yzCheck) {
        let yzKey = `Yz${key}`
        let yzRule = lodash.trim(app.yzRule.toString(), '/')
        rules.push({
          reg: yzRule,
          fnc: yzKey
        })
        
        cls.prototype[yzKey] = async function(e) {
          if (!Version.isMiao && !app.yzCheck()) {
            return false
          }
          e = this.e || e
          e.original_msg = e.original_msg || e.msg
          return await app.fn.call(this, e)
        }
      }
    }
    
    return cls
  }
}

App.init = function(cfg) {
  return new App(cfg)
}

export default App