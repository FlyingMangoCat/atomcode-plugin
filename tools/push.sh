#!/bin/bash
# 三源推送脚本（Gitee/GitCode/GitHub）
# 用法：./tools/push.sh [branch]
# 默认推送 main 分支

set -e

BRANCH="${1:-main}"
REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "推送 ${BRANCH} 分支到三源..."
echo ""

# Gitee
echo "[1/3] Gitee..."
git -C "$REPO_ROOT" push origin "$BRANCH"

# GitCode
echo "[2/3] GitCode..."
git -C "$REPO_ROOT" push gitcode "$BRANCH"

# GitHub
echo "[3/3] GitHub..."
git -C "$REPO_ROOT" push github "$BRANCH"

echo ""
echo "✓ 三源推送完成"