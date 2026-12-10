/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 增量同步脚本：不删表、不删数据，仅补齐分类、歌单、封面后缀与演示 Token
 * 运行：node scripts/gjl_sync_data.js
 */
require('dotenv').config();
const mysql = require('mysql2/promise');

async function gjl_main() {
  const gjl_conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'soda_music'
  });

  const [gjl_coverResult] = await gjl_conn.query(
    "UPDATE gjl_song SET gjl_cover = REPLACE(gjl_cover, '.svg', '.jpg') WHERE gjl_cover LIKE '%.svg'"
  );
  const [gjl_coverResult2] = await gjl_conn.query(
    "UPDATE gjl_playlist SET gjl_cover = REPLACE(gjl_cover, '.svg', '.jpg') WHERE gjl_cover LIKE '%.svg'"
  );

  await gjl_conn.query(
    'INSERT INTO gjl_category (gjl_name, gjl_icon, gjl_sort) ' +
    'SELECT * FROM (SELECT "爵士" AS a, "jazz" AS b, 7 AS c UNION ALL ' +
    'SELECT "古风", "chinoiserie", 8 UNION ALL SELECT "治愈", "healing", 9) AS gjl_tmp ' +
    'WHERE NOT EXISTS (SELECT 1 FROM gjl_category WHERE gjl_name = gjl_tmp.a)'
  );

  const gjl_playlists = [
    [7, '爵士小酒馆', '萨克斯风里的夜晚', '/images/cover-7.jpg', '爵士,夜晚', 3100, '慵懒的萨克斯和低音贝斯，适合睡前放松。'],
    [8, '古风渡口', '一叶扁舟入画来', '/images/cover-8.jpg', '古风,国风', 2900, '琵琶、竹笛与弦乐交织，把故事唱成山水。'],
    [9, '治愈电波', '给情绪一个软着陆', '/images/cover-1.jpg', '治愈,轻音乐', 2600, '没有歌词也没关系，让旋律把心慢慢放平。']
  ];
  for (const gjl_p of gjl_playlists) {
    await gjl_conn.query(
      'INSERT INTO gjl_playlist (gjl_id, gjl_title, gjl_subtitle, gjl_cover, gjl_tags, gjl_play_count, gjl_description) ' +
      'SELECT ?,?,?,?,?,?,? FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM gjl_playlist WHERE gjl_id = ?)',
      [gjl_p[0], gjl_p[1], gjl_p[2], gjl_p[3], gjl_p[4], gjl_p[5], gjl_p[6], gjl_p[0]]
    );
  }

  await gjl_conn.query(
    'INSERT IGNORE INTO gjl_playlist_song (gjl_playlist_id, gjl_song_id, gjl_seq) VALUES ?', [[
      [7, 5, 1], [7, 8, 2], [7, 11, 3],
      [8, 4, 1], [8, 10, 2], [8, 1, 3],
      [9, 3, 1], [9, 7, 2], [9, 8, 3]
    ]]
  );

  await gjl_conn.query(
    'INSERT IGNORE INTO gjl_token (gjl_token, gjl_user_id, gjl_expire_at) VALUES ?', [[
      ['demo_token_admin_0000000000000000000000000001', 1, new Date(Date.now() + 7 * 86400000)],
      ['demo_token_user_0000000000000000000000000001', 2, new Date(Date.now() + 7 * 86400000)],
      ['demo_token_user_0000000000000000000000000002', 3, new Date(Date.now() + 7 * 86400000)],
      ['demo_token_user_0000000000000000000000000003', 4, new Date(Date.now() + 7 * 86400000)],
      ['demo_token_user_0000000000000000000000000004', 5, new Date(Date.now() + 7 * 86400000)],
      ['demo_token_user_0000000000000000000000000005', 6, new Date(Date.now() + 7 * 86400000)],
      ['demo_token_user_0000000000000000000000000006', 7, new Date(Date.now() + 7 * 86400000)],
      ['demo_token_user_0000000000000000000000000007', 8, new Date(Date.now() + 7 * 86400000)]
    ]]
  );

  const [gjl_rows] = await gjl_conn.query(
    'SELECT (SELECT COUNT(*) FROM gjl_user) u, (SELECT COUNT(*) FROM gjl_song) s, ' +
    '(SELECT COUNT(*) FROM gjl_playlist) p, (SELECT COUNT(*) FROM gjl_favorite) f, ' +
    '(SELECT COUNT(*) FROM gjl_category) c, (SELECT COUNT(*) FROM gjl_token) t'
  );
  console.log('封面更新：歌曲', gjl_coverResult.affectedRows, '条，歌单', gjl_coverResult2.affectedRows, '条');
  console.log('数据同步完成：', gjl_rows[0]);
  await gjl_conn.end();
}

gjl_main().catch(function (gjl_err) {
  console.error('同步失败：', gjl_err.message);
  process.exit(1);
});
