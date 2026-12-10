/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 登录鉴权中间件：校验 Bearer Token 与管理员角色
 */
const gjl_pool = require('../config/gjl_db');

async function gjl_auth(gjl_req, gjl_res, gjl_next) {
  const gjl_header = gjl_req.headers.authorization || '';
  const gjl_token = gjl_header.startsWith('Bearer ') ? gjl_header.slice(7).trim() : '';
  if (!gjl_token) {
    return gjl_res.status(401).json({ code: 401, msg: '未登录', data: null });
  }
  try {
    const [gjl_rows] = await gjl_pool.query(
      'SELECT u.gjl_id, u.gjl_username, u.gjl_nickname, u.gjl_avatar, u.gjl_email, u.gjl_role ' +
      'FROM gjl_token t JOIN gjl_user u ON u.gjl_id = t.gjl_user_id ' +
      'WHERE t.gjl_token = ? AND t.gjl_expire_at > NOW() AND u.gjl_status = 1',
      [gjl_token]
    );
    if (gjl_rows.length === 0) {
      return gjl_res.status(401).json({ code: 401, msg: '登录已失效，请重新登录', data: null });
    }
    gjl_req.gjl_user = gjl_rows[0];
    gjl_req.gjl_token = gjl_token;
    gjl_next();
  } catch (gjl_err) {
    console.error('[gjl] 鉴权异常：', gjl_err.message);
    gjl_res.status(500).json({ code: 500, msg: '鉴权服务异常', data: null });
  }
}

function gjl_adminOnly(gjl_req, gjl_res, gjl_next) {
  if (!gjl_req.gjl_user || gjl_req.gjl_user.gjl_role !== 'admin') {
    return gjl_res.status(403).json({ code: 403, msg: '需要管理员权限', data: null });
  }
  gjl_next();
}

module.exports = { gjl_auth, gjl_adminOnly };
