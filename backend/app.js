/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 服务入口：Express 托管前端静态资源，挂载 /api 接口
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const gjl_apiRouter = require('./routes/gjl_api');

const gjl_app = express();
const gjl_port = Number(process.env.PORT) || 8612;

// 课程作业：开放跨域
gjl_app.use(cors());
gjl_app.use(express.json({ limit: '2mb' }));
gjl_app.use(express.urlencoded({ extended: true }));

// 托管前端静态资源
gjl_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 所有接口统一 /api 前缀
gjl_app.use('/api', gjl_apiRouter);

gjl_app.use('/api', function (gjl_req, gjl_res) {
  gjl_res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 统一错误处理
gjl_app.use(function (gjl_err, gjl_req, gjl_res, gjl_next) {
  console.error('[gjl] 服务器异常：', gjl_err);
  gjl_res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

gjl_app.listen(gjl_port, function () {
  console.log('汽水音乐服务已启动：http://localhost:' + gjl_port);
});
