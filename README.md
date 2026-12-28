# AtomCode 插件

AtomCode 的云崽插件 - 把 AI coding agent 接进 QQ 群

中文 | [English](README_EN.md)

## 功能

- `#atomcode <任务>` - 派发 AI 编码任务
- `#atomcode新会话` - 开始新会话
- `#atomcode目录 [路径]` - 查看/切换工作目录
- `#atomcode停止` - 停止当前任务
- `#atomcode过程 [完整|进度|答案]` - 过程显示档位
- `#atomcode登录` - 扫码登录（免费额度）
- `#atomcode额度` - 查询 CodingPlan 用量
- `#atomcode安装` - 安装/更新 atomcode
- `#atomcode更新` - 检查上游新版
- `#atomcode配置` - 查看配置摘要
- `#atomcode帮助` - 显示帮助

## 安装

### 前置要求

- Node.js >= 18.0.0
- 云崽机器人（FMC/Miao/TRSS 任一核心）

### 安装步骤

1. 克隆仓库到云崽插件目录（三源任选其一）：

**Gitee（国内推荐）**：
```bash
cd Yunzai/plugins
git clone https://gitee.com/huifeidemangguomao/atomcode-plugin.git
```

**GitCode（国内备用）**：
```bash
cd Yunzai/plugins
git clone https://gitcode.com/huifeidemangguomao/atomcode-plugin.git
```

**GitHub（国际）**：
```bash
cd Yunzai/plugins
git clone https://github.com/FlyingMangoCat/atomcode-plugin.git
```

2. 安装依赖：

```bash
cd atomcode-plugin
npm install
```

3. 重启云崽机器人

插件会自动加载，发送 `#atomcode帮助` 验证安装成功。

## 配置

### 默认配置

插件默认配置在 `config/default_config/atomcode.yaml`，主要配置项：

- `enable`: 功能开关（默认 true）
- `invite`: 邀请码（默认 2HDR8HFQ）
- `daemon_port`: daemon 端口（默认 13456）
- `daemon_idle_timeout`: daemon 空闲超时（默认 30 分钟）
- `process_level`: 过程显示档位（默认 answer）

### 用户配置

用户配置放 `config/config/atomcode.yaml`，会覆盖默认配置。

### FMC 面板配置

FMC 核心用户可在面板「配置管理」页图形化配置插件（读取 `config/schema.yaml`）。

#### 联系方式🌾 
* liulian-plugin榴莲插件   **[806760403](http://qm.qq.com/cgi-bin/qm/qr?_wv=1027&k=sbYoEYRgwMkO66UsD1RIjyQMys1SSFsn&authKey=LWGw08%2BP0EQepYtZ19T3gRYEbTiV0YeodQTcthEmNdIHnxID%2BT9TTYnYuSGKTjqm&noverify=0&group_code=806760403)**
* 电子邮箱 **fmc@liulian-ai.top**

## 开发

### 目录结构

```
atomcode-plugin/
├── index.js              # 插件入口
├── package.json          # 包配置（含 #atomcode 别名）
├── plugin.yaml         # L2 权限声明
├── apps/                 # 指令实现
│   ├── help.js         # 帮助指令
│   ├── task.js       # 任务派发
│   ├── lifecycle.js  # 生命周期管理
│   └── configcmd.js  # 配置指令
├── components/         # 自包含组件
│   ├── App.js       # 业务基类
│   ├── Cfg.js     # 配置管理
│   ├── Common.js   # 通用工具
│   ├── Version.js   # 版本与核心探测
│   └── common/Plugin.js  # V3 基类
├── lib/              # 桥接层
│   ├── daemon.js   # daemon HTTP/SSE 客户端
│   ├── bridge.js   # QQ 与 daemon 桥接
│   ├── installer.js  # 安装托管
│   ├── auth.js   # 登录双通道
│   ├── session.js   # 会话管理
│   └── gate.js  # FMC 联动门禁
└── config/       # 配置目录
    ├── default_config/  # 默认配置
    ├── config/     # 用户配置
    └── schema.yaml  # FMC 面板配置语义
```

### 核心设计

- **完全自包含**：不依赖 miao-plugin 或任何核心的内部模块
- **跨核心兼容**：通过 `Version.coreType()` 探测核心类型，FMC 启用联动，其他核心降级为独立模式
- **miao 风格**：组件挂 `#atomcode` 下，`App.init()` 声明式注册 apps

### 开发规范

- 注释只写技术事实，不写对话痕迹
- 权限走 `rule.permission` 声明，不硬编码 QQ 号
- 渲染优先 `e.runtime.render`，降级 `puppeteer`

## 许可证

MIT License

## 作者

会飞的芒果猫

## 仓库

https://gitee.com/huifeidemangguomao/atomcode-plugin

## 致谢

本项目参考了以下优秀开源项目的设计与实现：

- **[miao-plugin](https://github.com/yoimiya-kokomi/miao-plugin)**：组件组织、App.js 声明式注册、Version.js 核心探测
- **[liulian-plugin](https://github.com/FlyingMangoCat/liulian-plugin)**[（Gitcode 镜像）](https://gitcode.com/huifeidemangguomao/liulian-plugin)：自包含基类思路（adapter/lib/plugin.js）
- **[MangoCat-Yunzai](https://github.com/FlyingMangoCat/MangoCat-Yunzai)**[（Gitcode 镜像）](https://gitcode.com/bairimenggongchang/MangoCat-Yunzai)：测试风格（node:test）、配置 schema 规范、安全审计红线规则
- **[AtomCode](https://github.com/atomgit-atomcode/atomcode)**[（Gitcode）](https://gitcode.com/atomgit_atomcode/atomcode)：AI coding agent 能力接口、daemon HTTP/SSE API、登录双通道设计

感谢上述项目的作者与贡献者，本项目的许多设计思路与代码组织方式受益于此。