/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台仪表盘统计模型
 */
const gjl_pool = require('../config/gjl_db');

async function gjl_totals() {
  const [gjl_rows] = await gjl_pool.query(
    'SELECT (SELECT COUNT(*) FROM gjl_song) AS gjl_song_total, ' +
    '(SELECT COUNT(*) FROM gjl_playlist) AS gjl_playlist_total, ' +
    '(SELECT COUNT(*) FROM gjl_user) AS gjl_user_total, ' +
    '(SELECT COUNT(*) FROM gjl_favorite) AS gjl_favorite_total, ' +
    '(SELECT IFNULL(SUM(gjl_plays),0) FROM gjl_song) AS gjl_play_total, ' +
    '(SELECT COUNT(*) FROM gjl_category) AS gjl_category_total'
  );
  return gjl_rows[0];
}

async function gjl_categoryStats() {
  const [gjl_rows] = await gjl_pool.query(
    'SELECT c.gjl_name AS gjl_name, COUNT(s.gjl_id) AS gjl_count ' +
    'FROM gjl_category c LEFT JOIN gjl_song s ON s.gjl_category_id = c.gjl_id ' +
    'GROUP BY c.gjl_id, c.gjl_name ORDER BY gjl_count DESC, c.gjl_sort ASC'
  );
  return gjl_rows;
}

async function gjl_userTrend() {
  const [gjl_rows] = await gjl_pool.query(
    'SELECT DATE_FORMAT(gjl_created_at, "%Y-%m-%d") AS gjl_date, COUNT(*) AS gjl_count ' +
    'FROM gjl_user WHERE gjl_created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY) ' +
    'GROUP BY DATE_FORMAT(gjl_created_at, "%Y-%m-%d") ORDER BY gjl_date ASC'
  );
  return gjl_rows;
}

async function gjl_topSongs(gjl_limit) {
  const [gjl_rows] = await gjl_pool.query(
    'SELECT gjl_id, gjl_title, gjl_artist, gjl_plays, gjl_cover FROM gjl_song ' +
    'ORDER BY gjl_plays DESC LIMIT ?', [Math.min(10, Math.max(1, gjl_limit || 5))]
  );
  return gjl_rows;
}

async function gjl_recentSongs(gjl_limit) {
  const [gjl_rows] = await gjl_pool.query(
    'SELECT gjl_id, gjl_title, gjl_artist, gjl_created_at FROM gjl_song ' +
    'ORDER BY gjl_id DESC LIMIT ?', [Math.min(10, Math.max(1, gjl_limit || 5))]
  );
  return gjl_rows;
}

module.exports = { gjl_totals, gjl_categoryStats, gjl_userTrend, gjl_topSongs, gjl_recentSongs };
