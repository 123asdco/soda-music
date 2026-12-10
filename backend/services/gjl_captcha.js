/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 图形验证码服务：内存存储，2 分钟有效，校验后立即失效
 */
const gjl_crypto = require('crypto');

const gjl_store = new Map();
const gjl_chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function gjl_randomInt(gjl_min, gjl_max) {
  return Math.floor(Math.random() * (gjl_max - gjl_min + 1)) + gjl_min;
}

function gjl_createCaptcha() {
  let gjl_code = '';
  for (let gjl_i = 0; gjl_i < 4; gjl_i++) {
    gjl_code += gjl_chars[gjl_randomInt(0, gjl_chars.length - 1)];
  }
  const gjl_id = gjl_crypto.randomBytes(12).toString('hex');
  gjl_store.set(gjl_id, { code: gjl_code, expire: Date.now() + 120000 });

  // 清理过期验证码
  gjl_store.forEach(function (gjl_item, gjl_key) {
    if (gjl_item.expire < Date.now()) {
      gjl_store.delete(gjl_key);
    }
  });

  const gjl_texts = gjl_code.split('').map(function (gjl_char, gjl_index) {
    const gjl_x = 18 + gjl_index * 28;
    const gjl_y = gjl_randomInt(26, 36);
    const gjl_rotate = gjl_randomInt(-24, 24);
    return '<text x="' + gjl_x + '" y="' + gjl_y + '" fill="' +
      (gjl_index % 2 ? '#ccff00' : '#e8ffb0') + '" font-size="26" font-family="Verdana" ' +
      'font-weight="bold" transform="rotate(' + gjl_rotate + ' ' + gjl_x + ' ' + gjl_y + ')">' +
      gjl_char + '</text>';
  }).join('');

  const gjl_lines = Array.from({ length: 5 }).map(function () {
    return '<line x1="' + gjl_randomInt(0, 130) + '" y1="' + gjl_randomInt(0, 46) +
      '" x2="' + gjl_randomInt(0, 130) + '" y2="' + gjl_randomInt(0, 46) +
      '" stroke="rgba(204,255,0,0.35)" stroke-width="1"/>';
  }).join('');

  const gjl_svg = '<svg xmlns="http://www.w3.org/2000/svg" width="130" height="46">' +
    '<rect width="130" height="46" rx="8" fill="#15171b"/>' + gjl_lines + gjl_texts + '</svg>';

  return {
    id: gjl_id,
    svg: 'data:image/svg+xml;base64,' + Buffer.from(gjl_svg).toString('base64')
  };
}

function gjl_verifyCaptcha(gjl_id, gjl_code) {
  const gjl_item = gjl_store.get(gjl_id);
  if (!gjl_item) {
    return false;
  }
  gjl_store.delete(gjl_id);
  return gjl_item.expire > Date.now() &&
    String(gjl_code || '').toUpperCase() === gjl_item.code;
}

module.exports = { gjl_createCaptcha, gjl_verifyCaptcha };
