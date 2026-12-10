/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * MySQL 连接池配置：凭据统一从 backend/.env 读取
 */
const mysql = require('mysql2/promise');
require('dotenv').config();

const gjl_pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'soda_music',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  allowPublicKeyRetrieval: true
});

module.exports = gjl_pool;
