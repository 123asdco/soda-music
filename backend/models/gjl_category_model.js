/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 分类数据模型
 */
const gjl_pool = require('../config/gjl_db');

async function gjl_findAll() {
  const [gjl_rows] = await gjl_pool.query(
    'SELECT gjl_id, gjl_name, gjl_icon, gjl_sort FROM gjl_category ORDER BY gjl_sort ASC'
  );
  return gjl_rows;
}

module.exports = { gjl_findAll };
