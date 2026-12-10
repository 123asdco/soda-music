/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 歌曲前台控制器
 */
const gjl_songModel = require('../models/gjl_song_model');
const { gjl_ok, gjl_fail, gjl_async } = require('../utils/gjl_response');

const gjl_list = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_data = await gjl_songModel.gjl_findList(gjl_req.query);
  gjl_ok(gjl_res, gjl_data, '歌曲列表获取成功');
});

const gjl_hot = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_limit = parseInt(gjl_req.query.limit, 10) || 6;
  const gjl_data = await gjl_songModel.gjl_findHot(gjl_limit);
  gjl_ok(gjl_res, gjl_data, '热门歌曲获取成功');
});

const gjl_search = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_kw = String(gjl_req.query.kw || '').trim();
  if (!gjl_kw) {
    return gjl_fail(gjl_res, '请输入搜索关键词');
  }
  const gjl_data = await gjl_songModel.gjl_findList({
    page: gjl_req.query.page,
    size: gjl_req.query.size,
    kw: gjl_kw
  });
  gjl_ok(gjl_res, Object.assign(gjl_data, { gjl_kw: gjl_kw }), '搜索完成');
});

const gjl_detail = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_id = parseInt(gjl_req.params.id, 10);
  if (!gjl_id) {
    return gjl_fail(gjl_res, '歌曲 id 不合法');
  }
  const gjl_song = await gjl_songModel.gjl_findById(gjl_id);
  if (!gjl_song) {
    return gjl_fail(gjl_res, '歌曲不存在', 404, 404);
  }
  gjl_ok(gjl_res, gjl_song, '歌曲详情获取成功');
});

const gjl_related = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_id = parseInt(gjl_req.params.id, 10);
  const gjl_limit = parseInt(gjl_req.query.limit, 10) || 3;
  const gjl_song = await gjl_songModel.gjl_findBasic(gjl_id);
  if (!gjl_song) {
    return gjl_fail(gjl_res, '歌曲不存在', 404, 404);
  }
  const gjl_rows = await gjl_songModel.gjl_findRelated(gjl_id, gjl_song.gjl_category_id, gjl_limit);
  gjl_ok(gjl_res, gjl_rows, '相关推荐获取成功');
});

module.exports = { gjl_list, gjl_hot, gjl_search, gjl_detail, gjl_related };
