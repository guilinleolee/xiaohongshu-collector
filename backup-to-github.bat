@echo off
echo 🚀 开始GitHub备份流程...
echo.

REM 切换到项目目录
cd /d "%~dp0"

echo 📋 检查Git状态...
git status
echo.

echo 📊 显示提交历史...
git log --oneline -3
echo.

echo 🔧 准备推送到GitHub...
echo.
echo 请选择执行方式：
echo 1. 使用GitHub CLI（推荐，如果已安装）
echo 2. 手动创建GitHub仓库后推送
echo 3. 退出
echo.
set /p choice="请输入选择 (1/2/3): "

if "%choice%"=="1" (
    echo 🎯 使用GitHub CLI创建仓库...
    echo.
    echo 首先请确保您已登录GitHub:
    gh auth login
    echo.
    echo 创建GitHub仓库并推送...
    gh repo create xiaohongshu-collector --description "智能小红书内容收集系统" --public --source=. --push
    echo.
    echo ✅ GitHub备份完成！
) else if "%choice%"=="2" (
    echo 📋 手动推送步骤：
    echo 1. 访问 https://github.com/new
    echo 2. 创建仓库名为 "xiaohongshu-collector"
    echo 3. 复制仓库的HTTPS地址
    echo 4. 在下面输入仓库地址：
    echo.
    set /p repo_url="请输入GitHub仓库地址: "
    echo.
    echo 添加远程仓库...
    git remote add origin %repo_url%
    echo.
    echo 推送代码...
    git push -u origin main
    echo.
    echo ✅ GitHub备份完成！
) else (
    echo ❌ 取消备份
)

echo.
echo 🎉 GitHub备份流程结束
pause