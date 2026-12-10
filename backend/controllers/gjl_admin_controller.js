/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台管理控制器：歌曲 / 歌单 / 用户三实体 CRUD、统计
 */
const gjl_bcrypt = require('bcryptjs');
const gjl_songModel = require('../models/gjl_song_model');
const gjl_playlistModel = require('../models/gjl_playlist_model');
const gjl_userModel = require('../models/gjl_user_model');
const gjl_categoryModel = require('../models/gjl_category_model');
const gjl_statsModel = require('../models/gjl_stats_model');
const { gjl_ok, gjl_fail, gjl_async } = require('../utils/gjl_response');

/* ---------------- 歌曲 ---------------- */
const gjl_songList = gjl_async(async function (gjl_req, gjl_res) {
  gjl_ok(gjl_res, await gjl_songModel.gjl_findList(gjl_req.query), '歌曲列表获取成功');
});

const gjl_songDetail = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_song = await gjl_songModel.gjl_findBasic(parseInt(gjl_req.params.id, 10));
  if (!gjl_song) {
    return gjl_fail(gjl_res, '歌曲不存在', 404, 404);
  }
  gjl_ok(gjl_res, gjl_song, '歌曲详情获取成功');
});

const gjl_songCreate = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_body = gjl_req.body || {};
  if (!String(gjl_body.title || '').trim() || !String(gjl_body.artist || '').trim()) {
    return gjl_fail(gjl_res, '歌名与歌手不能为空');
  }
  if (!parseInt(gjl_body.categoryId, 10)) {
    return gjl_fail(gjl_res, '请选择歌曲分类');
  }
  const gjl_id = await gjl_songModel.gjl_create({
    title: String(gjl_body.title).trim(),
    artist: String(gjl_body.artist).trim(),
    album: gjl_body.album,
    categoryId: parseInt(gjl_body.categoryId, 10),
    cover: gjl_body.cover,
    duration: parseInt(gjl_body.duration, 10) || 0,
    plays: parseInt(gjl_body.plays, 10) || 0,
    description: gjl_body.description,
    lyric: gjl_body.lyric
  });
  gjl_ok(gjl_res, { gjl_id: gjl_id }, '歌曲新增成功');
});

const gjl_songUpdate = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_id = parseInt(gjl_req.params.id, 10);
  const gjl_body = gjl_req.body || {};
  if (!gjl_id) {
    return gjl_fail(gjl_res, '歌曲 id 不合法');
  }
  if (!String(gjl_body.title || '').trim() || !String(gjl_body.artist || '').trim()) {
    return gjl_fail(gjl_res, '歌名与歌手不能为空');
  }
  const gjl_affected = await gjl_songModel.gjl_update(gjl_id, {
    title: String(gjl_body.title).trim(),
    artist: String(gjl_body.artist).trim(),
    album: gjl_body.album,
    categoryId: parseInt(gjl_body.categoryId, 10) || null,
    cover: gjl_body.cover,
    duration: parseInt(gjl_body.duration, 10) || 0,
    plays: parseInt(gjl_body.plays, 10) || 0,
    description: gjl_body.description,
    lyric: gjl_body.lyric
  });
  if (!gjl_affected) {
    return gjl_fail(gjl_res, '歌曲不存在', 404, 404);
  }
  gjl_ok(gjl_res, { gjl_id: gjl_id }, '歌曲修改成功');
});

const gjl_songRemove = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_id = parseInt(gjl_req.params.id, 10);
  const gjl_affected = await gjl_songModel.gjl_remove(gjl_id);
  if (!gjl_affected) {
    return gjl_fail(gjl_res, '歌曲不存在', 404, 404);
  }
  gjl_ok(gjl_res, null, '歌曲删除成功');
});

/* ---------------- 歌单 ---------------- */
const gjl_playlistList = gjl_async(async function (gjl_req, gjl_res) {
  gjl_ok(gjl_res, await gjl_playlistModel.gjl_findList(gjl_req.query), '歌单列表获取成功');
});

const gjl_playlistDetail = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_playlist = await gjl_playlistModel.gjl_findById(parseInt(gjl_req.params.id, 10));
  if (!gjl_playlist) {
    return gjl_fail(gjl_res, '歌单不存在', 404, 404);
  }
  gjl_ok(gjl_res, gjl_playlist, '歌单详情获取成功');
});

const gjl_playlistCreate = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_body = gjl_req.body || {};
  if (!String(gjl_body.title || '').trim()) {
    return gjl_fail(gjl_res, '歌单名称不能为空');
  }
  const gjl_id = await gjl_playlistModel.gjl_create({
    title: String(gjl_body.title).trim(),
    subtitle: gjl_body.subtitle,
    cover: gjl_body.cover,
    tags: gjl_body.tags,
    playCount: parseInt(gjl_body.playCount, 10) || 0,
    description: gjl_body.description,
    songIds: gjl_body.songIds
  });
  gjl_ok(gjl_res, { gjl_id: gjl_id }, '歌单新增成功');
});

const gjl_playlistUpdate = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_id = parseInt(gjl_req.params.id, 10);
  const gjl_body = gjl_req.body || {};
  if (!gjl_id || !String(gjl_body.title || '').trim()) {
    return gjl_fail(gjl_res, '歌单 id 或名称不合法');
  }
  const gjl_affected = await gjl_playlistModel.gjl_update(gjl_id, {
    title: String(gjl_body.title).trim(),
    subtitle: gjl_body.subtitle,
    cover: gjl_body.cover,
    tags: gjl_body.tags,
    playCount: parseInt(gjl_body.playCount, 10) || 0,
    description: gjl_body.description,
    songIds: gjl_body.songIds
  });
  if (!gjl_affected) {
    return gjl_fail(gjl_res, '歌单不存在', 404, 404);
  }
  gjl_ok(gjl_res, { gjl_id: gjl_id }, '歌单修改成功');
});

const gjl_playlistRemove = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_id = parseInt(gjl_req.params.id, 10);
  const gjl_affected = await gjl_playlistModel.gjl_remove(gjl_id);
  if (!gjl_affected) {
    return gjl_fail(gjl_res, '歌单不存在', 404, 404);
  }
  gjl_ok(gjl_res, null, '歌单删除成功');
});

/* ---------------- 用户 ---------------- */
const gjl_userList = gjl_async(async function (gjl_req, gjl_res) {
  gjl_ok(gjl_res, await gjl_userModel.gjl_adminList(gjl_req.query), '用户列表获取成功');
});

const gjl_userCreate = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_body = gjl_req.body || {};
  const gjl_username = String(gjl_body.username || '').trim();
  const gjl_password = String(gjl_body.password || '');

  if (!/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(gjl_username)) {
    return gjl_fail(gjl_res, '用户名需以字母开头，3-20 位字母、数字或下划线');
  }
  if (gjl_password.length < 6 || gjl_password.length > 24) {
    return gjl_fail(gjl_res, '密码长度需为 6-24 位');
  }
  if (!String(gjl_body.nickname || '').trim()) {
    return gjl_fail(gjl_res, '昵称不能为空');
  }
  if (await gjl_userModel.gjl_findByUsername(gjl_username)) {
    return gjl_fail(gjl_res, '该用户名已存在');
  }
  const gjl_id = await gjl_userModel.gjl_create({
    username: gjl_username,
    password: await gjl_bcrypt.hash(gjl_password, 10),
    nickname: String(gjl_body.nickname).trim(),
    email: gjl_body.email,
    role: gjl_body.role === 'admin' ? 'admin' : 'user'
  });
  gjl_ok(gjl_res, { gjl_id: gjl_id }, '用户新增成功');
});

const gjl_userUpdate = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_id = parseInt(gjl_req.params.id, 10);
  const gjl_body = gjl_req.body || {};
  if (!gjl_id) {
    return gjl_fail(gjl_res, '用户 id 不合法');
  }
  if (!String(gjl_body.nickname || '').trim()) {
    return gjl_fail(gjl_res, '昵称不能为空');
  }
  if (gjl_id === gjl_req.gjl_user.gjl_id &&
    (gjl_body.role !== 'admin' || Number(gjl_body.status) === 0)) {
    return gjl_fail(gjl_res, '不能取消自己的管理员身份或禁用自己');
  }
  const gjl_affected = await gjl_userModel.gjl_adminUpdate(gjl_id, {
    nickname: String(gjl_body.nickname).trim(),
    email: gjl_body.email,
    role: gjl_body.role,
    status: gjl_body.status
  });
  if (!gjl_affected) {
    return gjl_fail(gjl_res, '用户不存在', 404, 404);
  }
  gjl_ok(gjl_res, { gjl_id: gjl_id }, '用户修改成功');
});

const gjl_userRemove = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_id = parseInt(gjl_req.params.id, 10);
  if (gjl_id === gjl_req.gjl_user.gjl_id) {
    return gjl_fail(gjl_res, '不能删除当前登录账号');
  }
  const gjl_affected = await gjl_userModel.gjl_remove(gjl_id);
  if (!gjl_affected) {
    return gjl_fail(gjl_res, '用户不存在', 404, 404);
  }
  gjl_ok(gjl_res, null, '用户删除成功');
});

/* ---------------- 统计 ---------------- */
const gjl_statsOverview = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_totals = await gjl_statsModel.gjl_totals();
  const gjl_categories = await gjl_statsModel.gjl_categoryStats();
  const gjl_trendRows = await gjl_statsModel.gjl_userTrend();
  const gjl_topSongs = await gjl_statsModel.gjl_topSongs(5);
  const gjl_recentSongs = await gjl_statsModel.gjl_recentSongs(5);

  const gjl_trendMap = {};
  gjl_trendRows.forEach(function (gjl_row) {
    gjl_trendMap[gjl_row.gjl_date] = gjl_row.gjl_count;
  });
  const gjl_trend = [];
  for (let gjl_i = 6; gjl_i >= 0; gjl_i--) {
    const gjl_day = new Date(Date.now() - gjl_i * 86400000);
    const gjl_key = gjl_day.getFullYear() + '-' +
      String(gjl_day.getMonth() + 1).padStart(2, '0') + '-' +
      String(gjl_day.getDate()).padStart(2, '0');
    gjl_trend.push({ gjl_date: gjl_key.slice(5), gjl_count: gjl_trendMap[gjl_key] || 0 });
  }

  gjl_ok(gjl_res, {
    gjl_totals: gjl_totals,
    gjl_categories: gjl_categories,
    gjl_user_trend: gjl_trend,
    gjl_top_songs: gjl_topSongs,
    gjl_recent_songs: gjl_recentSongs
  }, '统计数据获取成功');
});

const gjl_categories = gjl_async(async function (gjl_req, gjl_res) {
  gjl_ok(gjl_res, await gjl_categoryModel.gjl_findAll(), '分类列表获取成功');
});

module.exports = {
  gjl_songList,
  gjl_songDetail,
  gjl_songCreate,
  gjl_songUpdate,
  gjl_songRemove,
  gjl_playlistList,
  gjl_playlistDetail,
  gjl_playlistCreate,
  gjl_playlistUpdate,
  gjl_playlistRemove,
  gjl_userList,
  gjl_userCreate,
  gjl_userUpdate,
  gjl_userRemove,
  gjl_statsOverview,
  gjl_categories
};
