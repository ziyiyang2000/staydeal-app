<div align="center">

<img src="public/favicon.svg" width="64" alt="StayDeal logo" />

# StayDeal

**酒店多平台比价、90 天价格走势与降价提醒的全栈 Web 应用。**

[![CI](https://github.com/ziyiyang2000/staydeal-app/actions/workflows/ci.yml/badge.svg)](https://github.com/ziyiyang2000/staydeal-app/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2d3748?logo=prisma)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[English](README.md) · 简体中文

<img src="docs/screenshots/home-dark-zh.png" alt="StayDeal 首页（深色模式）" width="900" />

</div>

> **说明：** StayDeal 使用**模拟数据层**。酒店、预订平台和价格都是生成的演示数据，不会抓取或调用任何真实预订网站。平台适配器接口已经抽象好，接入真实渠道时只需实现同一接口。

## 功能

- **多平台比价**：每次查询并行发送到所有平台适配器，每个平台单独超时、失败互不影响；总价包含服务费、是否可免费取消、是否含早餐。
- **搜索与筛选**：城市或国家、入住/退房日期、人数、每晚价格区间、住客评分、星级和 10 种设施；可按最划算、价格或评分排序。URL 可以直接分享，关闭 JavaScript 也能搜索。
- **划算指数**：根据今日最低价在近 30/90 天价格区间中的位置和住客评分，算出 0–100 分，并显示为徽章。
- **酒店详情页**：平台比价表、可切换 30/60/90 天的 **Recharts** 价格历史图（各平台曲线和最低价曲线），以及今日价、90 天最低价、均价和涨跌统计。
- **关注列表与降价提醒**：关注酒店，可设置目标价和降价阈值；价格跌破目标价或降幅达到阈值时生成提醒。
- **定时比价任务**：`/api/cron/check-prices` 由 **Vercel Cron** 每天触发，用 `CRON_SECRET` 鉴权，同一天重复触发不会重复执行，每次运行都会记入审计表。
- **仪表盘**：核心指标卡片、关注酒店价格指数图、最近提醒、定时任务记录，以及“立即检查价格”按钮。
- **登录认证**：Auth.js（NextAuth）账号密码登录，密码用 bcrypt 加密，JWT 会话，中间件保护路由，支持注册和一键演示登录。
- **中英双语**：根据 `Accept-Language` 自动选择语言，并保存在 Cookie 中；单元测试检查中英文词典的键和占位符完全一致。
- **深色模式与响应式**：跟随系统主题，适配移动端。
- **JSON API**：`GET /api/hotels`、`GET /api/hotels/:slug`、`GET /api/health`。

## 截图

| 搜索与筛选                                               | 酒店详情                                                       |
| -------------------------------------------------------- | -------------------------------------------------------------- |
| <img src="docs/screenshots/search.png" alt="搜索结果" /> | <img src="docs/screenshots/hotel-detail.png" alt="酒店详情" /> |

| 仪表盘（深色 · 中文）                                             | 关注列表                                                    |
| ----------------------------------------------------------------- | ----------------------------------------------------------- |
| <img src="docs/screenshots/dashboard-dark-zh.png" alt="仪表盘" /> | <img src="docs/screenshots/watchlist.png" alt="关注列表" /> |

截图由 Playwright 自动生成：`npm run screenshots`。

## 技术栈

| 层     | 选型                                                                                         |
| ------ | -------------------------------------------------------------------------------------------- |
| 框架   | Next.js 16（App Router、Turbopack、React Server Components、Server Actions、Route Handlers） |
| 语言   | TypeScript（strict 模式）                                                                    |
| UI     | Tailwind CSS v4、shadcn/ui 风格组件（基于 Radix）、Recharts、next-themes                     |
| 数据   | Prisma；本地 SQLite，生产 PostgreSQL（自动切换）                                             |
| 认证   | Auth.js / NextAuth v4                                                                        |
| 校验   | Zod v4                                                                                       |
| 测试   | Vitest 单元测试，Playwright 端到端测试                                                       |
| 工程化 | ESLint 9、Prettier、GitHub Actions、Docker                                                   |

## 架构

```mermaid
flowchart LR
  UI["浏览器<br/>RSC + 客户端组件"] --> MW["Proxy（登录保护）"] --> Pages["页面"]
  UI --> Actions["Server Actions"]
  Pages --> Search["搜索 / 酒店服务"]
  API["/api/hotels"] --> Search
  Search --> Agg["聚合器<br/>并行请求 · 超时隔离"] --> Adapters["平台适配器 x4（模拟）"]
  Adapters --> DB[("Prisma<br/>SQLite / PostgreSQL")]
  Cron(["Vercel Cron"]) -- Bearer CRON_SECRET --> CronAPI["/api/cron/check-prices"] --> PriceCheck["价格检查服务"] --> DB
  Actions --> DB
```

## 本地运行

需要 Node.js 20.9+（推荐 22）。

```bash
git clone https://github.com/ziyiyang2000/staydeal-app.git
cd staydeal-app
cp .env.example .env      # 设置 NEXTAUTH_SECRET 和 CRON_SECRET
npm install
npm run db:push           # 创建 SQLite 表结构
npm run db:seed           # 10 座城市、60 家酒店、21,600 条价格记录、演示账号
npm run dev               # 打开 http://localhost:3000
```

演示账号：**`demo@staydeal.dev` / `demo1234`**

常用命令：`npm run lint`、`npm run typecheck`、`npm test`、`npm run test:e2e`、`npm run build`。

## 部署到 Vercel

1. 准备一个 PostgreSQL 数据库（如 Neon 或 Supabase，都可以从 Vercel Marketplace 添加）。
2. 在 Vercel 导入仓库，并配置环境变量：`DATABASE_URL`、`NEXTAUTH_SECRET`、`NEXTAUTH_URL`、`CRON_SECRET`。
3. 部署。`vercel.json` 会执行 `npm run vercel-build`：自动把 Prisma 切换到 PostgreSQL，执行 `prisma db push` 和 `next build`，并注册每天 UTC 06:00 的定时任务。
4. 在本地对生产库执行一次种子数据：`DATABASE_URL="postgresql://..." npm run db:prepare && DATABASE_URL="postgresql://..." npm run db:seed`。

> SQLite 只用于本地开发。Vercel 的文件系统只读且不持久，生产环境必须使用 PostgreSQL。

## 许可证

[MIT](LICENSE) © 2026 ziyiyang2000
