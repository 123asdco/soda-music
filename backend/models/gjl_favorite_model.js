/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 收藏数据模型
 */
const gjl_pool = require('../config/gjl_db');
const { gjl_pageParams } = require('./gjl_song_model');

async function gjl_listByUser(gjl_userId, gjl_query) {
  const gjl_p = gjl_pageParams(gjl_query);
  const [gjl_countRows] = await gjl_pool.query(
    'SELECT COUNT(*) AS total FROM gjl_favorite WHERE gjl_user_id = ?', [gjl_userId]
  );
  const [gjl_rows] = await gjl_pool.query(
    'SELECT s.*, c.gjl_name AS gjl_category_name, f.gjl_created_at AS gjl_fav_at ' +
    'FROM gjl_favorite f JOIN gjl_song s ON s.gjl_id = f.gjl_song_id ' +
    'LEFT JOIN gjl_category c ON c.gjl_id = s.gjl_category_id ' +
    'WHERE f.gjl_user_id = ? ORDER BY f.gjl_id DESC LIMIT ? OFFSET ?',
    [gjl_userId, gjl_p.size, gjl_p.offset]
  );
  return { list: gjl_rows, total: gjl_countRows[0].total, page: gjl_p.page, size: gjl_p.size };
}

async function gjl_exists(gjl_userId, gjl_songId) {
  const [gjl_rows] = await gjl_pool.query(
    'SELECT gjl_id FROM gjl_favorite WHERE gjl_user_id = ? AND gjl_song_id = ?',
    [gjl_userId, gjl_songId]
  );
  return gjl_rows.length > 0;
}

async function gjl_add(gjl_userId, gjl_songId) {
  const [gjl_result] = await gjl_pool.query(
    'INSERT INTO gjl_favorite (gjl_user_id, gjl_song_id) VALUES (?,?)',
    [gjl_userId, gjl_songId]
  );
  return gjl_result.insertId;
}

async function gjl_remove(gjl_userId, gjl_songId) {
  const [gjl_result] = await gjl_pool.query(
    'DELETE FROM gjl_favorite WHERE gjl_user_id = ? AND gjl_song_id = ?',
    [gjl_userId, gjl_songId]
  );
  return gjl_result.affectedRows;
}

async function gjl_countByUser(gjl_userId) {
  const [gjl_rows] = await gjl_pool.query(
    'SELECT COUNT(*) AS total FROM gjl_favorite WHERE gjl_user_id = ?', [gjl_userId]
  );
  return gjl_rows[0].total;
}

module.exports = { gjl_listByUser, gjl_exists, gjl_add, gjl_remove, gjl_countByUser };
