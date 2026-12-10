/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 统一响应与异步控制器包装
 */
function gjl_ok(gjl_res, gjl_data, gjl_msg) {
  gjl_res.json({
    code: 0,
    msg: gjl_msg || 'ok',
    data: gjl_data === undefined ? null : gjl_data
  });
}

function gjl_fail(gjl_res, gjl_msg, gjl_code, gjl_status) {
  gjl_res.status(gjl_status || 400).json({
    code: gjl_code || 1,
    msg: gjl_msg || '请求失败',
    data: null
  });
}

function gjl_async(gjl_handler) {
  return function (gjl_req, gjl_res, gjl_next) {
    Promise.resolve(gjl_handler(gjl_req, gjl_res, gjl_next)).catch(gjl_next);
  };
}

module.exports = { gjl_ok, gjl_fail, gjl_async };
