# 工具脚本

## push.sh - 三源推送

一键推送当前分支到 Gitee/GitCode/GitHub 三源。

**用法**：
```bash
# 推送 main 分支（默认）
./tools/push.sh

# 推送指定分支
./tools/push.sh dev
```

**前置条件**：
- 已配置三个远端：`origin`（Gitee）、`gitcode`（GitCode）、`github`（GitHub）
- 配置命令：
  ```bash
  git remote add origin https://gitee.com/huifeidemangguomao/atomcode-plugin.git
  git remote add gitcode https://gitcode.com/huifeidemangguomao/atomcode-plugin.git
  git remote add github https://github.com/FlyingMangoCat/atomcode-plugin.git
  ```

**输出示例**：
```
推送 main 分支到三源...

[1/3] Gitee...
To https://gitee.com/huifeidemangguomao/atomcode-plugin
   bbb1ceb..ccc2def  main -> main
[2/3] GitCode...
To https://gitcode.com/huifeidemangguomao/atomcode-plugin.git
   bbb1ceb..ccc2def  main -> main
[3/3] GitHub...
To https://github.com/FlyingMangoCat/atomcode-plugin.git
   bbb1ceb..ccc2def  main -> main

✓ 三源推送完成
```