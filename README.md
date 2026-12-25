# 星雪圣诞

基于 React、Vite、CSS 和原创 SVG 的互动圣诞祝福网页。支持点击礼物开启祝福、粒子效果、定制姓名与祝福语、生成分享链接，以及减少动态效果。

## 本地预览

使用 Node.js 22.13 或更新的受支持版本，在项目目录运行

```sh
npm ci
npm run dev
```

打开终端显示的地址，默认是 http://localhost:5173/ 。

如果本地端口无法访问，可生成无需启动服务的离线预览

~~~sh
npm run build
npm run preview:offline
~~~

双击 `dist/preview.html`，使用桌面浏览器打开。离线文件适合查看效果，分享给朋友时请先部署网站。

## 验证与构建

```sh
npm test
npm run smoke
npm run build
npm run preview
```

`npm test` 检查祝福链接编解码，`npm run smoke` 启动临时 Vite 服务并检查 HTTP 响应。构建产物位于 `dist/`，可部署到静态网站托管服务。

## GitHub Pages

1. 将项目文件提交并推送到自己的 GitHub 仓库。
2. 在仓库 Settings → Pages 的 Build and deployment 中，将 Source 设为 GitHub Actions。
3. 在 Actions 中选择 **Deploy Christmas wishes to GitHub Pages**，点击 **Run workflow**。
4. 部署完成后，从工作流的部署结果打开站点。分享链接会自动使用当前站点地址，包括仓库子路径。

仓库已包含手动触发的 Pages 工作流。后续更新后可再次运行它。

## 其他静态托管

运行 `npm ci` 和 `npm run build`，将 `dist/` 作为发布目录上传到静态托管服务。Vite 使用相对资源路径，可部署在域名根目录或子目录。建议使用 HTTPS，以便浏览器复制分享链接。

## 分享与动态效果

点击「分享祝福」填写名字和祝福语，复制生成的链接即可发送。内容保存在 URL 查询参数中，任何获得链接的人都能读取，请勿填写敏感信息。本地地址仅适合本机预览，公开分享前请先部署。

页面提供动态效果开关，并遵循系统的减少动态效果设置。祝福弹窗支持键盘操作和 Escape 关闭。

## 圣诞许愿

点击「向星空许愿」写下心愿。默认模式将心愿保存在当前浏览器，刷新后星位保持稳定。「我的心愿」可查看和删除记录。每个浏览器最多保存 24 颗心愿星。清除浏览器数据会同时清除本机心愿。

## 共享心愿墙

共享模式使用 Cloudflare Workers 和 D1。访客可以选择公开发布，确认后昵称与心愿会向所有访客展示。每次公开发布间隔至少 60 秒，按浏览器生成的标识计算。此限制适合轻量使用，无法防止更换标识后的重复发布。上线前请根据受众制定内容管理办法。

### 本地验证共享模式

先安装依赖并构建共享版本，再初始化本地 D1

```sh
npm ci
npm run build:cloud
npx wrangler d1 migrations apply xingxue-wishes --local
npx wrangler dev --local
```

打开 Wrangler 显示的本地地址。此模式使用本地数据库。也可以运行 `npm run smoke:cloud` 检查本地 Worker 的读取、发布和间隔逻辑。运行前需完成上述构建与本地迁移。测试会向本地数据库写入一条测试心愿。

### 部署共享版本

1. 在 Cloudflare 创建账户并登录 Wrangler，运行 `npx wrangler login`。
2. 运行 `npx wrangler d1 create xingxue-wishes`，将输出的数据库 ID 填入 `wrangler.jsonc` 的 `database_id`，替换全零示例值。
3. 运行 `npx wrangler d1 migrations apply xingxue-wishes --remote`。
4. 运行 `npm run build:cloud`，然后运行 `npx wrangler deploy`。
5. 将部署输出的站点地址分享给朋友。共享版本的页面和接口由同一 Worker 提供。

普通 `npm run build` 和 GitHub Pages 工作流生成本机许愿版本，无需云端配置。GitHub Pages 仅托管静态文件，不运行此 Worker。

参考 [D1 入门](https://developers.cloudflare.com/d1/get-started/) 和 [Workers 静态资源配置](https://developers.cloudflare.com/workers/static-assets/binding/)。
