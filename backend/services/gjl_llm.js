/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 大模型调用服务：后端代理硅基流动接口，Key 不出现在前端
 */
async function gjl_chat(gjl_messages) {
  const gjl_key = process.env.SILICONFLOW_API_KEY;
  const gjl_base = process.env.SILICONFLOW_BASE_URL || 'https://api.siliconflow.cn/v1';
  const gjl_model = process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';

  if (!gjl_key) {
    throw new Error('后端未配置 SILICONFLOW_API_KEY');
  }

  const gjl_payload = {
    model: gjl_model,
    messages: gjl_messages,
    temperature: 0.7,
    max_tokens: 600
  };

  console.log('[gjl][AI 发送给大模型]', JSON.stringify(gjl_payload, null, 2));

  const gjl_controller = new AbortController();
  const gjl_timer = setTimeout(function () {
    gjl_controller.abort();
  }, 60000);

  let gjl_retry = 0;
  try {
    while (true) {
      const gjl_response = await fetch(gjl_base + '/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + gjl_key
        },
        body: JSON.stringify(gjl_payload),
        signal: gjl_controller.signal
      });
      const gjl_result = await gjl_response.json();

      if (gjl_response.ok) {
        console.log('[gjl][AI 大模型返回]', JSON.stringify(gjl_result, null, 2));
        const gjl_choice = gjl_result.choices && gjl_result.choices[0];
        const gjl_reply = gjl_choice && gjl_choice.message
          ? (gjl_choice.message.content || gjl_choice.message.reasoning_content || '')
          : '';
        return { reply: gjl_reply, model: gjl_result.model || gjl_model, usage: gjl_result.usage || null };
      }

      if (gjl_response.status !== 429 || gjl_retry >= 2) {
        const gjl_reason = (gjl_result.error && gjl_result.error.message) || ('HTTP ' + gjl_response.status);
        throw new Error(gjl_reason);
      }
      gjl_retry += 1;
      await new Promise(function (gjl_resolve) {
        setTimeout(gjl_resolve, 1500 * gjl_retry);
      });
    }
  } finally {
    clearTimeout(gjl_timer);
  }
}

module.exports = { gjl_chat };
