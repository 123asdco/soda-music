/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 用户、Token 数据模型
 */
const gjl_pool = require('../config/gjl_db');
const { gjl_pageParams } = require('./gjl_song_model');

async function gjl_findByUsername(gjl_username) {
  const [gjl_rows] = await gjl_pool.query(
    'SELECT * FROM gjl_user WHERE gjl_username = ?', [gjl_username]
  );
  return gjl_rows[0] || null;
}

async function gjl_findById(gjl_id) {
  const [gjl_rows] = await gjl_pool.query(
    'SELECT gjl_id, gjl_username, gjl_nickname, gjl_avatar, gjl_email, gjl_role, gjl_status, gjl_created_at ' +
    'FROM gjl_user WHERE gjl_id = ?', [gjl_id]
  );
  return gjl_rows[0] || null;
}

async function gjl_create(gjl_data) {
  const [gjl_result] = await gjl_pool.query(
    'INSERT INTO gjl_user (gjl_username, gjl_password, gjl_nickname, gjl_email, gjl_role) VALUES (?,?,?,?,?)',
    [gjl_data.username, gjl_data.password, gjl_data.nickname, gjl_data.email || '',
      gjl_data.role === 'admin' ? 'admin' : 'user']
  );
  return gjl_result.insertId;
}

async function gjl_updateProfile(gjl_id, gjl_data) {
  const [gjl_result] = await gjl_pool.query(
    'UPDATE gjl_user SET gjl_nickname = ?, gjl_email = ? WHERE gjl_id = ?',
    [gjl_data.nickname, gjl_data.email || '', gjl_id]
  );
  return gjl_result.affectedRows;
}

async function gjl_adminList(gjl_query) {
  const gjl_p = gjl_pageParams(gjl_query);
  const gjl_where = [];
  const gjl_args = [];
  if (gjl_query.kw) {
    gjl_where.push('(gjl_username LIKE ? OR gjl_nickname LIKE ? OR gjl_email LIKE ?)');
    const gjl_like = '%' + gjl_query.kw.trim() + '%';
    gjl_args.push(gjl_like, gjl_like, gjl_like);
  }
  const gjl_whereSql = gjl_where.length ? ' WHERE ' + gjl_where.join(' AND ') : '';
  const [gjl_countRows] = await gjl_pool.query(
    'SELECT COUNT(*) AS total FROM gjl_user' + gjl_whereSql, gjl_args
  );
  const [gjl_rows] = await gjl_pool.query(
    'SELECT gjl_id, gjl_username, gjl_nickname, gjl_email, gjl_role, gjl_status, gjl_created_at ' +
    'FROM gjl_user' + gjl_whereSql + ' ORDER BY gjl_id ASC LIMIT ? OFFSET ?',
    gjl_args.concat([gjl_p.size, gjl_p.offset])
  );
  return { list: gjl_rows, total: gjl_countRows[0].total, page: gjl_p.page, size: gjl_p.size };
}

async function gjl_adminUpdate(gjl_id, gjl_data) {
  const [gjl_result] = await gjl_pool.query(
    'UPDATE gjl_user SET gjl_nickname=?, gjl_email=?, gjl_role=?, gjl_status=? WHERE gjl_id=?',
    [gjl_data.nickname, gjl_data.email || '', gjl_data.role === 'admin' ? 'admin' : 'user',
      Number(gjl_data.status) === 0 ? 0 : 1, gjl_id]
  );
  return gjl_result.affectedRows;
}

async function gjl_remove(gjl_id) {
  const [gjl_result] = await gjl_pool.query('DELETE FROM gjl_user WHERE gjl_id = ?', [gjl_id]);
  return gjl_result.affectedRows;
}

async function gjl_count() {
  const [gjl_rows] = await gjl_pool.query('SELECT COUNT(*) AS total FROM gjl_user');
  return gjl_rows[0].total;
}

async function gjl_createToken(gjl_userId, gjl_token, gjl_expireAt) {
  await gjl_pool.query(
    'INSERT INTO gjl_token (gjl_token, gjl_user_id, gjl_expire_at) VALUES (?,?,?)',
    [gjl_token, gjl_userId, gjl_expireAt]
  );
}

async function gjl_deleteToken(gjl_token) {
  await gjl_pool.query('DELETE FROM gjl_token WHERE gjl_token = ?', [gjl_token]);
}

async function gjl_findToken(gjl_token) {
  const [gjl_rows] = await gjl_pool.query(
    'SELECT gjl_user_id FROM gjl_token WHERE gjl_token = ? AND gjl_expire_at > NOW()', [gjl_token]
  );
  return gjl_rows[0] || null;
}

module.exports = {
  gjl_findByUsername,
  gjl_findById,
  gjl_create,
  gjl_updateProfile,
  gjl_adminList,
  gjl_adminUpdate,
  gjl_remove,
  gjl_count,
  gjl_createToken,
  gjl_deleteToken,
  gjl_findToken
};
