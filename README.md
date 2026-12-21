# 顺天装备知识库 · GitHub Pages 移植包

基于原站 v201（2026-12-21）。原站：https://shuntian-assets-prototype.artfulhull1.chatgpt.site/

本目录是可编辑的静态网页、样式、脚本和资源，不是原站后台或数据库备份。保留公开浏览用的栏目和文件；可读取的数据正文以快照为准。管理员登录、在线上传/编辑、权限与 Office 在线转换仍由原站提供。后台上传的其他文件未随包复制。105.5 MB 的 PPTX 模板通过原站入口下载，不放入 Git 仓库。

## 上传到独立仓库

1. 解压。用 GitHub Desktop 将 **包含 `index.html` 的本目录** 建为本地 Git 仓库，仓库名建议为 `shuntian-knowledge-base`。不要上传 ZIP 本身，也不要放进现有个人主页仓库。
2. Commit 到 `main` 后点击 **Publish repository**。只做备份时建议保持 **Keep this code private**。
3. 如确定所有文件均可公开，并决定让公众浏览此镜像，打开仓库 **Settings → Pages → Deploy from a branch → main → /(root) → Save**。免费账号通常需要 Public 仓库才能开启 Pages。仓库公开与开启网页是两件事。
4. 发布后在 Pages 设置页查看实际地址；预计为 `https://<你的账号>.github.io/shuntian-knowledge-base/`。测试首页、产品手册的 PDF 和 Word、VI、活动物料、防止路径丢失。

## 本地查看

不要直接双击 HTML。可在该目录运行 `py -m http.server 8000`，然后打开 `http://localhost:8000/`。无需安装网站构建依赖。

## 更新与范围

这个包是单独的快照，GitHub 上改动不会同步回原站，原站后续改动也不会自动同步过来。本包不含数据库、运行密钥、管理员数据、Git 历史或安装依赖。企业资料公开前请自行核对授权和适用范围，尤其是商业计划书、研发资料、证书和客户信息。 
