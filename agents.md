# agents.md

> 汽水音乐 · 移动端音乐网站（高级网页设计I 三级项目）
> 姓名：葛佳磊　学号：24001010612

## 一、命名约定

- HTML 中自定义的 class、id、data 属性一律以 `gjl_` 开头，例如 `gjl_song_card`。
- JavaScript 变量、函数、常量一律以 `gjl_` 开头，例如 `gjl_renderSongs`、`gjl_API_BASE`。
- 数据库表名、字段名一律以 `gjl_` 开头，例如 `gjl_song`、`gjl_user`。
- CSS 文件命名为本人姓名全拼：`gejialei.css`（后台补充 `gejialei_admin.css`）。
- 图片、图标、字体、页面文件、目录全部使用英文小写或数字，禁止中文文件名。

## 二、目录约定

```
soda-music/
├── frontend/              前端静态资源（由后端 express.static 托管）
│   ├── css/               gejialei.css、gejialei_admin.css
│   ├── js/                公共脚本、各页面脚本、本地 echarts.min.js
│   ├── images/            本地专辑封面、横幅
│   │   └── icons/         本地 SVG 图标
│   ├── index.html         首页（一级）
│   ├── list.html          歌单/歌曲列表页（二级）
│   ├── detail.html        歌曲详情页（三级）
│   ├── search.html        搜索结果页
│   ├── login.html         登录页
│   ├── register.html      注册页
│   ├── profile.html       个人中心
│   ├── about.html         关于/帮助页
│   └── admin.html         后台管理（仪表盘 + 三实体管理）
└── backend/               Node.js + Express，RESTful 接口
    ├── config/            数据库连接
    ├── routes/            路由层
    ├── controllers/       控制器层
    ├── models/            数据模型层
    ├── services/          验证码、LLM 调用
    └── scripts/           建库与测试数据脚本
```

## 三、代码风格

- 前端只使用原生 HTML5、CSS3、ES6+，禁止 Vue、React、jQuery、Bootstrap 等框架与任何 CDN 资源。
- 允许的第三方库：本地 ECharts（`frontend/js/echarts.min.js`）。
- 后端为 Node.js + Express，RESTful + MVC 风格，使用 `express.static` 托管 `frontend/` 静态资源。
- 服务端口固定为 `8612`（学号后三位 `612`，按「8 + 学号后三位」规则）。
- 后端通过 `cors` 中间件开放全部跨域访问，本配置仅用于课程作业。
- 安装依赖前先切换国内镜像：`npm config set registry https://registry.npmmirror.com`，再执行 `npm i 包名`。
- 所有页面统一设置 `<meta name="viewport" content="width=device-width, initial-scale=1.0">`。
- 页面结构包含页头、主体、页脚三部分；移动端固定宽度设计，不要求响应式。
- 所有接口以 `/api/` 为前缀，统一响应格式：

  ```json
  { "code": 0, "msg": "ok", "data": {} }
  ```

  `code=0` 成功，非 0 失败；未登录或 token 失效返回 `code=401`。
- 数据库凭据、大模型 Key 只写在 `backend/.env`（变量名 `DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`），`.env` 已加入 `.gitignore`，不得出现在代码与本文档中。
- 每张数据表建立后，插入至少 8 条有真实业务意义的测试数据。
- 每个源码文件头部包含注释块：姓名 `葛佳磊` | 学号 `24001010612` | 时间（`yyyy-mm-dd`）| 大模型名称。
- 前端将服务器返回的数据与错误信息输出到浏览器控制台（`console.log` / `console.error`）。
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；文件名包含 `detail` 的页面除外。
- 每次向 AI 发出开发指令后，追加记录到 `24001010612-葛佳磊-prompt.md`；接口变更追加到 `24001010612-葛佳磊-interface.md`；建表/数据变更追加到 `24001010612-葛佳磊-database.md`。
