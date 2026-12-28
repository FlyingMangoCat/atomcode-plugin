/**
 * apps 统一导出入口
 * 
 * 照 miao 的写法：收集所有 app，统一调用 v3App() 生成类，
 * 导出为 { apps: { help: class, task: class, ... } } 结构
 */

import help from './help.js'
import task from './task.js'
import lifecycle from './lifecycle.js'
import configcmd from './configcmd.js'
import telemetrycmd from './telemetrycmd.js'

let apps = { help, task, lifecycle, configcmd, telemetrycmd }
let rules = {}

for (let key in apps) {
  rules[`${key}`] = apps[key].v3App()
}

export { rules as apps }