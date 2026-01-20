# 部署到 GitHub Pages 指南

## 快速开始

### 1. 创建 GitHub 仓库

1. 登录 [GitHub](https://github.com)
2. 点击右上角的 "+" → "New repository"
3. 仓库名称填写：`zhuanpan`
4. 选择 Public（公开）
5. **不要**勾选 "Initialize this repository with a README"
6. 点击 "Create repository"

### 2. 初始化本地仓库并推送代码

在项目目录下执行以下命令：

```bash
# 初始化 Git 仓库
git init

# 添加所有文件
git add .

# 创建首次提交
git commit -m "Initial commit: 转盘抽奖应用"

# 添加远程仓库（替换 YOUR_USERNAME 为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/zhuanpan.git

# 推送到 GitHub
git branch -M main
git push -u origin main
```

### 3. 安装部署依赖

```bash
npm install
```

### 4. 部署到 GitHub Pages

```bash
npm run deploy
```

这个命令会：
1. 自动构建项目（生成 dist 目录）
2. 将构建结果推送到 `gh-pages` 分支
3. GitHub Pages 会自动从该分支部署网站

### 5. 启用 GitHub Pages

1. 进入你的 GitHub 仓库页面
2. 点击 "Settings"（设置）
3. 在左侧菜单找到 "Pages"
4. Source 选择：`Deploy from a branch`
5. Branch 选择：`gh-pages` 和 `/ (root)`
6. 点击 "Save"

### 6. 访问你的网站

稍等片刻（通常1-2分钟），你的网站就会上线：

```
https://YOUR_USERNAME.github.io/zhuanpan/
```

## 后续更新

每次修改代码后，重新部署只需：

```bash
# 1. 提交更改
git add .
git commit -m "更新描述"
git push

# 2. 重新部署
npm run deploy
```

## 自定义域名（可选）

如果你有自己的域名，可以在 GitHub Pages 设置中配置 Custom domain。

## 注意事项

1. **仓库必须是 Public**（公开）才能免费使用 GitHub Pages
2. **首次部署**可能需要等待几分钟才能访问
3. 如果网站无法访问，检查 Settings → Pages 中是否显示 "Your site is live at..."
4. 如果修改了 `vite.config.js` 中的 `base` 路径，需要与仓库名保持一致

## 分享到朋友圈

网站上线后，你可以：

1. **直接分享链接**：
   ```
   🎲 今天吃什么？让转盘帮你决定！
   https://YOUR_USERNAME.github.io/zhuanpan/
   完全免费，无需下载，点开就能玩 ✨
   ```

2. **生成二维码分享**：
   - 使用草料二维码等工具生成链接二维码
   - 保存图片发朋友圈

## 常见问题

### Q: 部署后页面显示 404
**A**: 检查以下几点：
1. 确认 `gh-pages` 分支已创建
2. 确认 Settings → Pages 已正确配置
3. 等待 2-5 分钟让 GitHub Pages 生效

### Q: 样式丢失或页面空白
**A**: 确认 `vite.config.js` 中的 `base` 配置与仓库名一致

### Q: 想改域名怎么办？
**A**: 如果改了仓库名，需要：
1. 更新 `vite.config.js` 中的 `base` 为新仓库名
2. 重新执行 `npm run deploy`

## 技术支持

如遇问题，可以查看：
- [GitHub Pages 官方文档](https://docs.github.com/en/pages)
- [Vite 部署文档](https://vitejs.dev/guide/static-deploy.html)
