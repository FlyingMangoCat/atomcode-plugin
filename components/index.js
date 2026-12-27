/**
 * AtomCode 插件组件统一导出
 * 
 * 完全 miao 风格：所有组件挂 #atomcode 下
 */

import Cfg from './Cfg.js'
import Common from './Common.js'
import Data from './Data.js'
import Format from './Format.js'
import Version from './Version.js'
import App from './App.js'

export { Cfg, Common, Data, Format, Version, App }

// 默认导出，兼容 import Cfg from '#atomcode' 的用法
export default {
  Cfg,
  Common,
  Data,
  Format,
  Version,
  App
}