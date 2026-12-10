/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 歌单、分类前台控制器
 */
const gjl_playlistModel = require('../models/gjl_playlist_model');
const gjl_categoryModel = require('../models/gjl_category_model');
const { gjl_ok, gjl_fail, gjl_async } = require('../utils/gjl_response');

const gjl_playlistList = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_data = await gjl_playlistModel.gjl_findList(gjl_req.query);
  gjl_ok(gjl_res, gjl_data, '歌单列表获取成功');
});

const gjl_playlistDetail = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_id = parseInt(gjl_req.params.id, 10);
  if (!gjl_id) {
    return gjl_fail(gjl_res, '歌单 id 不合法');
  }
  const gjl_playlist = await gjl_playlistModel.gjl_findById(gjl_id);
  if (!gjl_playlist) {
    return gjl_fail(gjl_res, '歌单不存在', 404, 404);
  }
  gjl_ok(gjl_res, gjl_playlist, '歌单详情获取成功');
});

const gjl_categoryList = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_rows = await gjl_categoryModel.gjl_findAll();
  gjl_ok(gjl_res, gjl_rows, '分类列表获取成功');
});

module.exports = { gjl_playlistList, gjl_playlistDetail, gjl_categoryList };
