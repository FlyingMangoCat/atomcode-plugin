# 0.1.0

* 插件骨架搭建
  * 完全 miao 风格目录结构（apps/ + components/ + lib/ + config/ + test/）
  * package.json 自挂 14 个别名（`#atomcode` + 子模块）
  * plugin.yaml L2 权限声明（fs/exec/net/master）
* 自包含组件层（6 个组件）
  * `App.js`：业务基类（声明式注册 apps，学 miao 的 `App.init()`）
  * `Cfg.js`：配置管理（默认配置 + 用户配置合并，支持点号键路径）
  * `Common.js`：通用工具（消息分片、错误格式化、路径规范化、JSON 解析）
  * `Version.js`：版本与核心探测（读根 package.json 判断 fmc/miao/trss）+ CHANGELOG.md 解析（照 miao 的 readLogFile 格式）
  * `Data.js`：数据管理（JSON/YAML 读写、缓存管理）
  * `Format.js`：格式化工具（代码块、时间、进度条、文件大小）
  * `common/Plugin.js`：V3 基类（自包含，不依赖核心，含 awaitContext）
* 指令层（4 个 app，12 条指令，支持 #ac 缩写）
  * `help.js`：`#atomcode帮助` / `#ac帮助` - 显示指令列表 + 风险声明；`#atomcode版本` / `#ac版本` - 渲染版本更新日志卡片（e.runtime.render + 文字降级）
  * `task.js`：`#atomcode <任务>` / `#ac <任务>` / `#atomcode新会话` / `#ac新会话` / `#atomcode停止` / `#ac停止`
  * `lifecycle.js`：`#atomcode登录` / `#ac登录` / `#atomcode额度` / `#ac额度` / `#atomcode安装` / `#ac安装` / `#atomcode更新` / `#ac更新`
  * `configcmd.js`：`#atomcode配置` / `#ac配置` / `#atomcode目录` / `#ac目录` / `#atomcode过程` / `#ac过程`
* 更新日志卡片渲染（照 miao/liulian 的 version-info 模式）
  * `resources/atomcode/version-info.html`：art-template 模板（extend elemLayout，遍历 changelogs 渲染版本卡片）
  * `resources/atomcode/version-info.css`：样式（600px 宽，cmd/strong 高亮，照 miao 配色）
  * FMC 用 e.runtime.render 渲染图片卡片，其他核心降级为文字输出
* 桥接层（6 个模块）
  * `daemon.js`：daemon HTTP/SSE 客户端（启动/健康检查/聊天流/停止）
  * `bridge.js`：QQ 与 daemon 桥接（会话映射、SSE 事件过滤、分片、心跳）
  * `installer.js`：安装托管（检测/安装官方构建/检查更新）
  * `auth.js`：登录双通道（扫码登录占位 + providers 配置占位）
  * `session.js`：会话管理（每群独立、目录切换、并发限制）
  * `gate.js`：FMC 联动门禁（探测本体 sensitiveOps/cmdGuard，降级独立模式）
* 配置系统
  * `config/default_config/atomcode.yaml`：默认配置（enable/invite/daemon_port 等 9 项）
  * `config/schema.yaml`：FMC 面板图形化语义描述（中文标题 + 控件类型 + 选项含义）
  * 邀请码默认 `2HDR8HFQ`（主人的 AtomCode 邀请码）
* 测试套件（17 个用例全部通过）
  * `plugin-load.test.mjs`：插件入口、组件导出、别名解析、核心探测（4 个用例）
  * `config-schema.test.mjs`：schema.yaml 语法、键路径存在性、枚举一致性（5 个用例）
  * `components.test.mjs`：Cfg/Common/Version/Data/Format 组件单元测试（5 个用例）
  * `security-audit.test.mjs`：安全审计红线检查、硬编码检测、权限声明（3 个用例）
* 文档
  * `README.md`：安装说明（三源：Gitee/GitCode/GitHub）、配置说明、目录结构、开发规范、致谢
  * `test/README.md`：测试运行说明、覆盖范围、测试规范
* 三源推送配置
  * Gitee: https://gitee.com/huifeidemangguomao/atomcode-plugin
  * GitCode: https://gitcode.com/huifeidemangguomao/atomcode-plugin
  * GitHub: https://github.com/FlyingMangoCat/atomcode-plugin