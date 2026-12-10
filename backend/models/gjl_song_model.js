/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 歌曲数据模型
 */
const gjl_pool = require('../config/gjl_db');

function gjl_pageParams(gjl_query) {
  let gjl_page = parseInt(gjl_query.page, 10) || 1;
  let gjl_size = parseInt(gjl_query.size, 10) || 10;
  gjl_page = Math.max(1, gjl_page);
  gjl_size = Math.min(50, Math.max(1, gjl_size));
  return { page: gjl_page, size: gjl_size, offset: (gjl_page - 1) * gjl_size };
}

async function gjl_findList(gjl_query) {
  const gjl_p = gjl_pageParams(gjl_query);
  const gjl_where = [];
  const gjl_args = [];

  if (gjl_query.categoryId) {
    gjl_where.push('s.gjl_category_id = ?');
    gjl_args.push(parseInt(gjl_query.categoryId, 10));
  }
  if (gjl_query.kw) {
    gjl_where.push('(s.gjl_title LIKE ? OR s.gjl_artist LIKE ? OR s.gjl_album LIKE ?)');
    const gjl_like = '%' + gjl_query.kw.trim() + '%';
    gjl_args.push(gjl_like, gjl_like, gjl_like);
  }
  const gjl_whereSql = gjl_where.length ? ' WHERE ' + gjl_where.join(' AND ') : '';

  const [gjl_countRows] = await gjl_pool.query(
    'SELECT COUNT(*) AS total FROM gjl_song s' + gjl_whereSql, gjl_args
  );
  const [gjl_rows] = await gjl_pool.query(
    'SELECT s.*, c.gjl_name AS gjl_category_name FROM gjl_song s ' +
    'LEFT JOIN gjl_category c ON c.gjl_id = s.gjl_category_id' + gjl_whereSql +
    ' ORDER BY s.gjl_id ASC LIMIT ? OFFSET ?',
    gjl_args.concat([gjl_p.size, gjl_p.offset])
  );

  return { list: gjl_rows, total: gjl_countRows[0].total, page: gjl_p.page, size: gjl_p.size };
}

async function gjl_findHot(gjl_limit) {
  const [gjl_rows] = await gjl_pool.query(
    'SELECT s.*, c.gjl_name AS gjl_category_name FROM gjl_song s ' +
    'LEFT JOIN gjl_category c ON c.gjl_id = s.gjl_category_id ' +
    'ORDER BY s.gjl_plays DESC LIMIT ?', [Math.min(20, Math.max(1, gjl_limit || 6))]
  );
  return gjl_rows;
}

async function gjl_findBasic(gjl_id) {
  const [gjl_rows] = await gjl_pool.query(
    'SELECT s.*, c.gjl_name AS gjl_category_name FROM gjl_song s ' +
    'LEFT JOIN gjl_category c ON c.gjl_id = s.gjl_category_id WHERE s.gjl_id = ?', [gjl_id]
  );
  return gjl_rows[0] || null;
}

async function gjl_findById(gjl_id) {
  const gjl_song = await gjl_findBasic(gjl_id);
  if (!gjl_song) {
    return null;
  }
  await gjl_pool.query('UPDATE gjl_song SET gjl_plays = gjl_plays + 1 WHERE gjl_id = ?', [gjl_id]);
  gjl_song.gjl_plays += 1;
  return gjl_song;
}

async function gjl_findRelated(gjl_id, gjl_categoryId, gjl_limit) {
  const [gjl_rows] = await gjl_pool.query(
    'SELECT s.*, c.gjl_name AS gjl_category_name FROM gjl_song s ' +
    'LEFT JOIN gjl_category c ON c.gjl_id = s.gjl_category_id ' +
    'WHERE s.gjl_id <> ? AND s.gjl_category_id = ? ORDER BY s.gjl_plays DESC LIMIT ?',
    [gjl_id, gjl_categoryId, Math.min(10, Math.max(1, gjl_limit || 3))]
  );
  return gjl_rows;
}

async function gjl_create(gjl_data) {
  const [gjl_result] = await gjl_pool.query(
    'INSERT INTO gjl_song (gjl_title, gjl_artist, gjl_album, gjl_category_id, gjl_cover, ' +
    'gjl_duration, gjl_plays, gjl_description, gjl_lyric) VALUES (?,?,?,?,?,?,?,?,?)',
    [gjl_data.title, gjl_data.artist, gjl_data.album || '', gjl_data.categoryId,
      gjl_data.cover || '/images/cover-1.jpg', gjl_data.duration || 0,
      gjl_data.plays || 0, gjl_data.description || '', gjl_data.lyric || '']
  );
  return gjl_result.insertId;
}

async function gjl_update(gjl_id, gjl_data) {
  const [gjl_result] = await gjl_pool.query(
    'UPDATE gjl_song SET gjl_title=?, gjl_artist=?, gjl_album=?, gjl_category_id=?, ' +
    'gjl_cover=?, gjl_duration=?, gjl_plays=?, gjl_description=?, gjl_lyric=? WHERE gjl_id=?',
    [gjl_data.title, gjl_data.artist, gjl_data.album || '', gjl_data.categoryId,
      gjl_data.cover || '/images/cover-1.jpg', gjl_data.duration || 0,
      gjl_data.plays || 0, gjl_data.description || '', gjl_data.lyric || '', gjl_id]
  );
  return gjl_result.affectedRows;
}

async function gjl_remove(gjl_id) {
  const [gjl_result] = await gjl_pool.query('DELETE FROM gjl_song WHERE gjl_id = ?', [gjl_id]);
  return gjl_result.affectedRows;
}

async function gjl_count() {
  const [gjl_rows] = await gjl_pool.query('SELECT COUNT(*) AS total FROM gjl_song');
  return gjl_rows[0].total;
}

module.exports = {
  gjl_findList,
  gjl_findHot,
  gjl_findBasic,
  gjl_findById,
  gjl_findRelated,
  gjl_create,
  gjl_update,
  gjl_remove,
  gjl_count,
  gjl_pageParams
};
