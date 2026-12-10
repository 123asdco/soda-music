/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 收藏控制器（需登录）
 */
const gjl_favoriteModel = require('../models/gjl_favorite_model');
const gjl_songModel = require('../models/gjl_song_model');
const { gjl_ok, gjl_fail, gjl_async } = require('../utils/gjl_response');

const gjl_list = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_data = await gjl_favoriteModel.gjl_listByUser(gjl_req.gjl_user.gjl_id, gjl_req.query);
  gjl_ok(gjl_res, gjl_data, '收藏列表获取成功');
});

const gjl_add = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_songId = parseInt((gjl_req.body || {}).songId, 10);
  if (!gjl_songId) {
    return gjl_fail(gjl_res, '请提供歌曲 id');
  }
  const gjl_song = await gjl_songModel.gjl_findBasic(gjl_songId);
  if (!gjl_song) {
    return gjl_fail(gjl_res, '歌曲不存在', 404, 404);
  }
  if (await gjl_favoriteModel.gjl_exists(gjl_req.gjl_user.gjl_id, gjl_songId)) {
    return gjl_ok(gjl_res, { gjl_favorited: true }, '已收藏');
  }
  await gjl_favoriteModel.gjl_add(gjl_req.gjl_user.gjl_id, gjl_songId);
  gjl_ok(gjl_res, { gjl_favorited: true }, '收藏成功');
});

const gjl_remove = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_songId = parseInt(gjl_req.params.songId, 10);
  if (!gjl_songId) {
    return gjl_fail(gjl_res, '歌曲 id 不合法');
  }
  await gjl_favoriteModel.gjl_remove(gjl_req.gjl_user.gjl_id, gjl_songId);
  gjl_ok(gjl_res, { gjl_favorited: false }, '已取消收藏');
});

module.exports = { gjl_list, gjl_add, gjl_remove };
