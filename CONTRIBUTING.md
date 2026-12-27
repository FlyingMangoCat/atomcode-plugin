# 贡献指南

中文 | [English](CONTRIBUTING_EN.md)

感谢你对 AtomCode 插件的关注！本文档说明如何参与项目贡献。

## 开发环境

### 前置要求

- Node.js >= 18.0.0
- Git
- 云崽机器人本体（FMC/Miao/TRSS 任一核心）用于测试

### 本地开发

```bash
# 克隆仓库
git clone https://gitee.com/huifeidemangguomao/atomcode-plugin.git
cd atomcode-plugin

# 安装依赖
npm install

# 运行测试
npm test

# 链接到本地云崽插件目录（可选）
ln -s "$(pwd)" /path/to/Yunzai/plugins/atomcode-plugin
```

## 代码规范

### 提交规范

遵循 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/)：

- `feat:` 新功能
- `fix:` 问题修复
- `docs:` 文档更新
- `style:` 代码风格调整（不影响功能）
- `refactor:` 重构（既不修复 bug 也不新增功能）
- `perf:` 性能优化
- `test:` 测试相关
- `chore:` 构建过程或辅助工具的变动

示例：
```
feat: 添加 #atomcode版本 指令支持更新日志渲染
fix: 修复 #ac 缩写正则匹配问题
docs: 更新 README 安装步骤
```

### 代码风格

- 使用 ES Module（`import/export`）
- 组件挂 `#atomcode` 别名下
- 注释只写技术事实，不写对话痕迹
- 权限走 `rule.permission` 声明，不硬编码 QQ 号

### 测试要求

- 新功能必须附测试用例
- 所有测试必须通过（`npm test`）
- 测试覆盖：加载、配置、组件、安全审计

## 贡献流程

### 1. Fork 仓库

在 GitHub/Gitee/GitCode 上 Fork 本仓库到你的账号。

### 2. 创建分支

```bash
git checkout -b feat/your-feature
# 或
git checkout -b fix/your-bugfix
```

分支命名建议：
- `feat/xxx`：新功能
- `fix/xxx`：问题修复
- `docs/xxx`：文档更新
- `refactor/xxx`：重构

### 3. 开发并提交

```bash
# 开发代码
# 运行测试
npm test

# 提交（遵循 Conventional Commits）
git add .
git commit -m "feat: 添加新功能"
```

### 4. 推送并创建 PR

```bash
git push origin feat/your-feature
```

在 GitHub/Gitee/GitCode 上创建 Pull Request，描述：
- 改了什么、为什么
- 测试覆盖情况
- 相关 Issue（如有）

### 5. 代码审查

维护者会审查你的 PR，可能提出修改意见。根据反馈迭代改进。

## Issue 规范

### 报告 Bug

请包含：
- 复现步骤
- 期望行为
- 实际行为
- 环境信息（核心类型、Node 版本、插件版本）

### 建议新功能

请说明：
- 功能用途
- 使用场景
- 可能的实现思路

## 行为准则

参与本项目即表示你同意 [行为准则](CODE_OF_CONDUCT.md)。

## 许可

贡献的代码将采用 [MIT 许可证](LICENSE)。

## 联系方式

- 邮箱：fmc@liulian-ai.top
- Issue：[GitHub Issues](https://github.com/FlyingMangoCat/atomcode-plugin/issues)

感谢你的贡献！