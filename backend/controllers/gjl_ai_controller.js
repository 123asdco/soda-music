/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * AI 客服控制器：后端代理大模型，未配置 Key 时返回本地兜底建议
 */
const gjl_songModel = require('../models/gjl_song_model');
const { gjl_chat } = require('../services/gjl_llm');
const { gjl_ok, gjl_async } = require('../utils/gjl_response');

const gjl_systemPrompt =
  '你是「汽水音乐」App 的 AI 音乐助手，语气年轻、简洁、有礼貌。' +
  '你可以根据用户的心情、场景推荐站内歌曲与歌单，也可以解答登录、收藏、后台管理等使用问题。' +
  '回答控制在 120 字以内，需要推荐歌曲时给出歌名和歌手，不要编造不存在的功能。';

async function gjl_localFallback() {
  const gjl_hotSongs = await gjl_songModel.gjl_findHot(3);
  const gjl_names = gjl_hotSongs.map(function (gjl_song) {
    return '《' + gjl_song.gjl_title + '》-' + gjl_song.gjl_artist;
  }).join('、');
  return 'AI 服务当前未连接到大模型（请在 backend/.env 配置 SILICONFLOW_API_KEY）。' +
    '先听听站内热歌：' + gjl_names + '。你也可以在「发现」页按分类筛选，或在搜索页输入关键词找歌。';
}

const gjl_chatHandler = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_body = gjl_req.body || {};
  const gjl_rawMessages = Array.isArray(gjl_body.messages) ? gjl_body.messages : [];

  const gjl_history = gjl_rawMessages
    .filter(function (gjl_item) {
      return gjl_item && (gjl_item.role === 'user' || gjl_item.role === 'assistant') &&
        typeof gjl_item.content === 'string' && gjl_item.content.trim();
    })
    .slice(-8)
    .map(function (gjl_item) {
      return { role: gjl_item.role, content: gjl_item.content.trim().slice(0, 800) };
    });

  if (gjl_history.length === 0 || gjl_history[gjl_history.length - 1].role !== 'user') {
    return gjl_ok(gjl_res, { reply: '想听点什么？可以告诉我你现在的心情或场景，我来帮你选歌。', model: 'local' });
  }

  const gjl_messages = [{ role: 'system', content: gjl_systemPrompt }].concat(gjl_history);

  try {
    const gjl_result = await gjl_chat(gjl_messages);
    if (!gjl_result.reply) {
      throw new Error('大模型返回内容为空');
    }
    gjl_ok(gjl_res, {
      reply: gjl_result.reply,
      model: gjl_result.model,
      usage: gjl_result.usage
    }, 'AI 回复成功');
  } catch (gjl_err) {
    console.error('[gjl][AI 调用失败]', gjl_err.message);
    const gjl_reply = await gjl_localFallback();
    gjl_ok(gjl_res, { reply: gjl_reply, model: 'local-fallback', gjl_error: gjl_err.message }, 'AI 服务降级');
  }
});

module.exports = { gjl_chatHandler };
