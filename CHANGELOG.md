# AtomCode 插件变更日志

本文件记录 AtomCode 插件的所有版本变更。

格式参考 [miao-plugin CHANGELOG](https://github.com/yoimiya-kokomi/miao-plugin/blob/master/CHANGELOG.md)。

---

## [0.1.0] - 2026-12-27

### 新增

* 插件骨架搭建
  * 完全 miao 风格目录结构（apps/ + components/ + lib/ + config/ + test/）
  * package.json 自挂 14 个别名（`#atomcode` + 子模块）
  * plugin.yaml L2 权限声明（fs/exec/net/master）

* 自包含组件层（6 个组件）
  * `App.js`：业务基类（声明式注册 apps，学 miao 的 `App.init()`）
  * `Cfg.js`：配置管理（默认配置 + 用户配置合并，支持点号键路径）
  * `Common.js`：通用工具（消息分片、错误格式化、路径规范化、JSON 解析）
  * `Version.js`：版本与核心探测（读根 package.json 判断 fmc/miao/trss）
  * `Data.js`：数据管理（JSON/YAML 读写、缓存管理）
  * `Format.js`：格式化工具（代码块、时间、进度条、文件大小）
  * `common/Plugin.js`：V3 基类（自包含，不依赖核心，含 awaitContext）

* 指令层（4 个 app，11 条指令占位）
  * `help.js`：`#atomcode帮助` - 显示指令列表 + 风险声明
  * `task.js`：`#atomcode <任务>` / `#atomcode新会话` / `#atomcode停止`
  * `lifecycle.js`：`#atomcode登录` / `#atomcode额度` / `#atomcode安装` / `#atomcode更新`
  * `configcmd.js`：`#atomcode配置` / `#atomcode目录` / `#atomcode过程`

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

### 技术特点

* **完全自包含**：不依赖 miao-plugin 或任何核心的内部模块
* **跨核心兼容**：通过 `Version.coreType()` 探测核心类型，FMC 启用联动，其他核心降级为独立模式
* **miao 风格**：组件挂 `#atomcode` 下，`App.init()` 声明式注册 apps
* **安全合规**：权限走 `rule.permission` 声明，不硬编码 QQ 号，通过 FMC 安全审计红线检查
* **测试覆盖**：17 个测试用例覆盖加载、配置、组件、安全审计

### 致谢

本项目参考了以下优秀开源项目的设计与实现：
- **miao-plugin**：组件组织、App.js 声明式注册、Version.js 核心探测
- **liulian-plugin**：自包含基类思路（adapter/lib/plugin.js）
- **MangoCat-Yunzai**：测试风格（node:test）、配置 schema 规范、安全审计红线规则
- **AtomCode**：AI coding agent 能力接口、daemon HTTP/SSE API、登录双通道设计

---

## 版本规范

版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)：
- **主版本号**：不兼容的 API 修改
- **次版本号**：向下兼容的功能性新增
- **修订号**：向下兼容的问题修正

每个版本条目包含：
- `### 新增`：新功能
- `### 变更`：现有功能的变更
- `### 修复`：问题修复
- `### 技术特点`：架构或设计特点（可选）

贡献者标注格式：`**@GitHub用户名**`（如 `**@AxiuCN**`）

---

## 未来规划

### 阶段一（待实现）

* 安装托管真正调用官方安装器（install.sh / install.ps1）
* `atomcode -p` 单发桥接（最快验证需求）
* 交互最小集（派任务→text 分片→done 回执→error）
* 自接 key 通道（免扫码最快跑通）
* 自己机器人自用收集反馈

### 阶段二（待实现）

* daemon 完整桥接（拉起/健康检查/SSE 流式）
* 会话/目录/并发管理（每群独立）
* 审批桥（QQ 按钮/文字）
* 扫码登录通道（免费额度）
* 本体联动一期：配置 schema + 目录授权 + 门禁接 sensitiveOps
* Termux 实测（决定手机用户形态）

### 阶段三（按需）

* 本体联动全量：面板 AI 状态卡片、审计台账、分级权限接入
* 定时任务、后台任务、群记忆薄层
* 反向上游：把使用反馈/定制需求推 AtomCode 合并