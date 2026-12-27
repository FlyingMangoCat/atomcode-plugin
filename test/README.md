# 测试脚本

运行所有测试：

```bash
npm test
```

运行单个测试文件：

```bash
node --test test/plugin-load.test.mjs
node --test test/config-schema.test.mjs
node --test test/components.test.mjs
node --test test/security-audit.test.mjs
```

## 测试覆盖

- **plugin-load.test.mjs**: 插件入口、组件导出、别名解析、核心探测、配置读取
- **config-schema.test.mjs**: schema.yaml 语法、键路径存在性、枚举选项一致性
- **components.test.mjs**: Cfg/Common/Version/Data/Format 组件单元测试
- **security-audit.test.mjs**: 安全审计红线检查、硬编码 QQ 号检测、权限声明检查

## 测试规范

- 使用 Node.js 内置测试运行器（`node:test`）
- 断言使用 `node:assert/strict`
- 测试文件命名：`*.test.mjs`
- 每个测试文件独立可运行