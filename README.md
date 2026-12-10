# 汽水音乐 · 移动端音乐网站

> 高级网页设计 I · 三级项目
> 姓名：葛佳磊　学号：24001010612　班级：高级网页设计 I
> 开发时间：2026-12-07　辅助大模型：DeepSeek-V4.1-Flash

## 一、项目概况

「汽水音乐」是一个面向年轻人的移动端音乐网站，选题参考主流音乐 App 的推荐流与歌单形态，独立完成了前台 8 个页面、后台管理控制台、Express + MySQL 接口、登录鉴权、收藏、AI 选歌客服与 ECharts 数据仪表盘。

- 前端：原生 HTML5、CSS3、ES6+，零框架、零 CDN，全部图片/图标/字体本地存放。
- 后端：Node.js + Express，RESTful 风格，统一响应格式 `{ code, msg, data }`。
- 数据库：MySQL 8，共 7 张表，表名与字段均以 `gjl_` 开头。
- 大模型：后端代理硅基流动接口实现 AI 音乐助手，API Key 只存在于 `backend/.env`。
- 图表：本地 `frontend/js/echarts.min.js`，仪表盘数据来自真实统计接口。

## 二、技术架构

```
浏览器（移动端 480px 视觉稿）
   │  fetch / JSON
   ▼
Express 应用（端口 8612）
   ├── express.static → frontend/
   ├── /api 路由 → controllers → models → MySQL
   ├── 登录鉴权中间件（Bearer Token + 管理员角色）
   └── 大模型代理（siliconflow chat/completions）
```

### 目录结构

```
soda-music/
├── frontend/
│   ├── css/            gejialei.css、gejialei_admin.css
│   ├── js/             gjl_common.js、各页面脚本、echarts.min.js（本地）
│   ├── images/         cover-1.jpg ~ cover-8.jpg
│   │   └── icons/      gjl-icons.svg（本地 SVG 图标精灵）
│   ├── index.html      首页（一级）
│   ├── list.html       发现 / 列表页（二级）
│   ├── detail.html     歌曲详情页（三级）
│   ├── search.html     搜索结果页
│   ├── login.html      登录页
│   ├── register.html   注册页
│   ├── profile.html    个人中心
│   ├── about.html      关于 / 帮助页
│   └── admin.html      后台管理（不计入前台 8 页）
├── backend/
│   ├── app.js          服务入口
│   ├── config/         数据库连接池
│   ├── routes/         路由
│   ├── controllers/    控制器
│   ├── models/         数据模型
│   ├── middleware/     鉴权中间件
│   ├── services/       验证码、大模型调用
│   ├── scripts/        建库 / 测试数据 / 数据同步脚本
│   ├── utils/          统一响应封装
│   ├── .env.example    环境变量模板
│   └── package.json
├── 24001010612-葛佳磊-prompt.md      提示词记录（≥10 条）
├── 24001010612-葛佳磊-interface.md   接口文档
├── 24001010612-葛佳磊-database.md    数据库文档（可据此重建）
├── 24001010612-葛佳磊.sql            数据库导出 SQL
├── agents.md                          项目规则
└── README.md
```

## 三、页面清单

| 序号 | 页面 | 层级 | 主要功能 |
| --- | --- | --- | --- |
| 1 | index.html | 一级 | 轮播、Canvas 粒子、分类 tab、热歌榜、精选歌单、AI 客服 |
| 2 | list.html | 二级 | 分类筛选、关键词过滤、卡片列表、分页、歌单详情、返回顶部 |
| 3 | detail.html | 三级 | URL id 取详情、播放进度、歌词滚动、收藏、相关推荐 |
| 4 | login.html | — | 表单校验、图形验证码、Token 登录态 |
| 5 | register.html | — | 用户名/昵称/邮箱/密码校验、bcrypt 入库、注册即登录 |
| 6 | profile.html | — | 用户资料、收藏管理、编辑资料、退出登录 |
| 7 | search.html | — | 防抖搜索、关键词高亮、localStorage 搜索历史 |
| 8 | about.html | — | 项目介绍、真实统计、FAQ 手风琴 |
| 9 | admin.html | 后台 | 仪表盘 ECharts、歌曲/歌单/用户 CRUD、搜索、分页、鉴权 |

## 四、功能完成情况

- 前台页面 8 个，均包含页头、主体、页脚，viewport 设置正确。
- 接口 30+ 个，包含列表、详情、搜索、登录、注册、收藏、AI、后台 CRUD、统计。
- 后台实体 3 个：歌曲、歌单、用户；每个实体均有列表、搜索、分页、新增、编辑、删除。
- 登录状态用 localStorage + Bearer Token 保持；密码 bcrypt 加密；登录/注册均校验图形验证码。
- JavaScript 效果：轮播、tab 选项卡、滚动监听、返回顶部、localStorage 搜索历史、表单校验、搜索防抖、分页、手风琴、AI 对话等。
- 动画：Canvas 粒子、CSS transition、CSS animation（呼吸、均衡器、唱片旋转、悬浮、跑马灯）至少覆盖 3 类。
- 自定义图标：本地 `gjl-icons.svg` 图标精灵，全站使用 20+ 处。
- 无 Vue / React / jQuery / Bootstrap，无任何 CDN 引用。

## 五、本地运行步骤

### 1. 环境要求

- Node.js 18+
- MySQL 8（默认端口 3306）
- 现代浏览器 Chrome / Edge

### 2. 安装依赖

```bash
cd backend
npm config set registry https://registry.npmmirror.com
npm install
```

### 3. 配置环境变量

复制 `backend/.env.example` 为 `backend/.env`，填写本机 MySQL 密码与大模型 Key：

```ini
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=你的MySQL密码
DB_NAME=soda_music
PORT=8612
SILICONFLOW_API_KEY=你的硅基流动API Key
SILICONFLOW_BASE_URL=https://api.siliconflow.cn/v1
SILICONFLOW_MODEL=deepseek-ai/DeepSeek-V4-Flash
```

> `backend/.env` 不提交仓库。未配置 `SILICONFLOW_API_KEY` 时，AI 助手会自动降级为本地推荐回复，不影响其他功能。

### 4. 初始化数据库

```bash
cd backend
npm run seed
```

该脚本会创建 `soda_music` 数据库、7 张表与全部测试数据（9 个分类、12 首歌曲、9 个歌单、8 个用户、8 条收藏、演示 Token）。

> 注意：`npm run seed` 会先删除同名数据表再重建，已有数据会被清空；只想补数据时请使用 `24001010612-葛佳磊.sql` 手动导入或备份后再执行。

### 5. 启动服务

```bash
cd backend
npm start
```

访问：<http://localhost:8612>

## 六、测试账号

| 角色 | 用户名 | 密码 | 说明 |
| --- | --- | --- | --- |
| 管理员 | admin | admin123 | 登录后自动进入后台管理 |
| 普通用户 | gjl | 123456 | 体验收藏、个人中心 |

> 登录需要输入页面上显示的 4 位图形验证码。

## 七、接口概览

| 分组 | 方法 | 路径 | 说明 |
| --- | --- | --- | --- |
| 验证码 | GET | /api/captcha | 获取图形验证码 |
| 分类 | GET | /api/categories | 分类列表 |
| 歌曲 | GET | /api/songs | 歌曲分页列表 / 分类筛选 / 关键词 |
| 歌曲 | GET | /api/songs/hot | 热门歌曲 |
| 歌曲 | GET | /api/songs/search | 关键词搜索 |
| 歌曲 | GET | /api/songs/:id | 歌曲详情（播放量 +1） |
| 歌曲 | GET | /api/songs/:id/related | 相关推荐 |
| 歌单 | GET | /api/playlists | 歌单分页列表 |
| 歌单 | GET | /api/playlists/:id | 歌单详情及歌曲 |
| 用户 | POST | /api/user/register | 注册 |
| 用户 | POST | /api/user/login | 登录 |
| 用户 | POST | /api/user/logout | 退出登录 |
| 用户 | GET/PUT | /api/user/profile | 个人资料 |
| 收藏 | GET/POST | /api/favorites | 收藏列表 / 添加收藏 |
| 收藏 | DELETE | /api/favorites/:songId | 取消收藏 |
| AI | POST | /api/ai/chat | AI 选歌客服 |
| 后台 | GET | /api/admin/stats/overview | 仪表盘统计 |
| 后台 | GET/POST/PUT/DELETE | /api/admin/songs | 歌曲管理 |
| 后台 | GET/POST/PUT/DELETE | /api/admin/playlists | 歌单管理 |
| 后台 | GET/POST/PUT/DELETE | /api/admin/users | 用户管理 |

每个接口的请求参数与响应示例见 [24001010612-葛佳磊-interface.md](./24001010612-葛佳磊-interface.md)。

## 八、数据库

- 数据库名：`soda_music`
- 数据表：`gjl_user`、`gjl_category`、`gjl_song`、`gjl_playlist`、`gjl_playlist_song`、`gjl_favorite`、`gjl_token`
- 建表 SQL、测试数据与字段说明见 [24001010612-葛佳磊-database.md](./24001010612-葛佳磊-database.md)
- 可直接导入的 SQL 文件：[24001010612-葛佳磊.sql](./24001010612-葛佳磊.sql)

## 九、大模型调用说明

- 目的：为「AI 选歌」客服提供自然语言理解与推荐能力。
- 方式：前端把对话消息 POST 到 `/api/ai/chat`，后端拼接系统提示词后调用硅基流动 `chat/completions`，密钥仅保存在 `backend/.env`。
- 降级：未配置 Key 或上游异常时，返回本地热歌推荐，保证页面可用。
- 效果：支持按心情/场景推荐歌曲、解答登录与收藏等问题；浏览器控制台会打印请求与回复，便于演示。

## 十、发布说明

- Git 仓库地址：`待填写（GitHub / Gitee 公开仓库）`
- 在线访问地址：`待填写`
- 提交源码时请勿包含 `node_modules/`、`backend/.env` 与无关临时文件。

## 十一、项目规则与记录

- 命名与目录约定见 [agents.md](./agents.md)。
- 提示词记录见 [24001010612-葛佳磊-prompt.md](./24001010612-葛佳磊-prompt.md)。
- 接口与数据库变更记录分别见对应文档。
