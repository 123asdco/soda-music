/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 歌单数据模型
 */
const gjl_pool = require('../config/gjl_db');
const { gjl_pageParams } = require('./gjl_song_model');

async function gjl_findList(gjl_query) {
  const gjl_p = gjl_pageParams(gjl_query);
  const gjl_where = [];
  const gjl_args = [];

  if (gjl_query.kw) {
    gjl_where.push('(gjl_title LIKE ? OR gjl_tags LIKE ?)');
    const gjl_like = '%' + gjl_query.kw.trim() + '%';
    gjl_args.push(gjl_like, gjl_like);
  }
  const gjl_whereSql = gjl_where.length ? ' WHERE ' + gjl_where.join(' AND ') : '';

  const [gjl_countRows] = await gjl_pool.query(
    'SELECT COUNT(*) AS total FROM gjl_playlist' + gjl_whereSql, gjl_args
  );
  const [gjl_rows] = await gjl_pool.query(
    'SELECT p.*, (SELECT COUNT(*) FROM gjl_playlist_song ps WHERE ps.gjl_playlist_id = p.gjl_id) AS gjl_song_count ' +
    'FROM gjl_playlist p' + gjl_whereSql + ' ORDER BY p.gjl_id ASC LIMIT ? OFFSET ?',
    gjl_args.concat([gjl_p.size, gjl_p.offset])
  );

  return { list: gjl_rows, total: gjl_countRows[0].total, page: gjl_p.page, size: gjl_p.size };
}

async function gjl_findById(gjl_id) {
  const [gjl_rows] = await gjl_pool.query(
    'SELECT p.*, (SELECT COUNT(*) FROM gjl_playlist_song ps WHERE ps.gjl_playlist_id = p.gjl_id) AS gjl_song_count ' +
    'FROM gjl_playlist p WHERE p.gjl_id = ?', [gjl_id]
  );
  if (gjl_rows.length === 0) {
    return null;
  }
  const [gjl_songs] = await gjl_pool.query(
    'SELECT s.*, c.gjl_name AS gjl_category_name, ps.gjl_seq FROM gjl_playlist_song ps ' +
    'JOIN gjl_song s ON s.gjl_id = ps.gjl_song_id ' +
    'LEFT JOIN gjl_category c ON c.gjl_id = s.gjl_category_id ' +
    'WHERE ps.gjl_playlist_id = ? ORDER BY ps.gjl_seq ASC', [gjl_id]
  );
  const gjl_playlist = gjl_rows[0];
  gjl_playlist.gjl_songs = gjl_songs;
  return gjl_playlist;
}

async function gjl_saveSongs(gjl_playlistId, gjl_songIds) {
  await gjl_pool.query('DELETE FROM gjl_playlist_song WHERE gjl_playlist_id = ?', [gjl_playlistId]);
  const gjl_ids = Array.isArray(gjl_songIds) ? gjl_songIds.map(Number).filter(Boolean) : [];
  if (gjl_ids.length === 0) {
    return;
  }
  const gjl_values = gjl_ids.map(function (gjl_songId, gjl_index) {
    return [gjl_playlistId, gjl_songId, gjl_index + 1];
  });
  await gjl_pool.query(
    'INSERT INTO gjl_playlist_song (gjl_playlist_id, gjl_song_id, gjl_seq) VALUES ?', [gjl_values]
  );
}

async function gjl_create(gjl_data) {
  const [gjl_result] = await gjl_pool.query(
    'INSERT INTO gjl_playlist (gjl_title, gjl_subtitle, gjl_cover, gjl_tags, gjl_play_count, gjl_description) ' +
    'VALUES (?,?,?,?,?,?)',
    [gjl_data.title, gjl_data.subtitle || '', gjl_data.cover || '/images/cover-1.jpg',
      gjl_data.tags || '', gjl_data.playCount || 0, gjl_data.description || '']
  );
  await gjl_saveSongs(gjl_result.insertId, gjl_data.songIds);
  return gjl_result.insertId;
}

async function gjl_update(gjl_id, gjl_data) {
  const [gjl_result] = await gjl_pool.query(
    'UPDATE gjl_playlist SET gjl_title=?, gjl_subtitle=?, gjl_cover=?, gjl_tags=?, ' +
    'gjl_play_count=?, gjl_description=? WHERE gjl_id=?',
    [gjl_data.title, gjl_data.subtitle || '', gjl_data.cover || '/images/cover-1.jpg',
      gjl_data.tags || '', gjl_data.playCount || 0, gjl_data.description || '', gjl_id]
  );
  if (gjl_result.affectedRows > 0) {
    await gjl_saveSongs(gjl_id, gjl_data.songIds);
  }
  return gjl_result.affectedRows;
}

async function gjl_remove(gjl_id) {
  const [gjl_result] = await gjl_pool.query('DELETE FROM gjl_playlist WHERE gjl_id = ?', [gjl_id]);
  return gjl_result.affectedRows;
}

async function gjl_count() {
  const [gjl_rows] = await gjl_pool.query('SELECT COUNT(*) AS total FROM gjl_playlist');
  return gjl_rows[0].total;
}

module.exports = {
  gjl_findList,
  gjl_findById,
  gjl_create,
  gjl_update,
  gjl_remove,
  gjl_count
};
