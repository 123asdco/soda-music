/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 登录、注册、验证码与个人资料控制器
 */
const gjl_crypto = require('crypto');
const gjl_bcrypt = require('bcryptjs');
const gjl_userModel = require('../models/gjl_user_model');
const gjl_favoriteModel = require('../models/gjl_favorite_model');
const { gjl_createCaptcha, gjl_verifyCaptcha } = require('../services/gjl_captcha');
const { gjl_ok, gjl_fail, gjl_async } = require('../utils/gjl_response');

const gjl_usernameReg = /^[a-zA-Z][a-zA-Z0-9_]{2,19}$/;
const gjl_emailReg = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function gjl_publicUser(gjl_user) {
  return {
    gjl_id: gjl_user.gjl_id,
    gjl_username: gjl_user.gjl_username,
    gjl_nickname: gjl_user.gjl_nickname,
    gjl_avatar: gjl_user.gjl_avatar,
    gjl_email: gjl_user.gjl_email,
    gjl_role: gjl_user.gjl_role,
    gjl_created_at: gjl_user.gjl_created_at
  };
}

async function gjl_issueToken(gjl_userId) {
  const gjl_token = gjl_crypto.randomBytes(24).toString('hex');
  const gjl_expireAt = new Date(Date.now() + 7 * 24 * 3600 * 1000);
  await gjl_userModel.gjl_createToken(gjl_userId, gjl_token, gjl_expireAt);
  return gjl_token;
}

const gjl_captcha = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_result = gjl_createCaptcha();
  gjl_ok(gjl_res, { gjl_captchaId: gjl_result.id, gjl_image: gjl_result.svg }, '验证码已生成');
});

const gjl_register = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_body = gjl_req.body || {};
  const gjl_username = String(gjl_body.username || '').trim();
  const gjl_password = String(gjl_body.password || '');
  const gjl_nickname = String(gjl_body.nickname || '').trim();
  const gjl_email = String(gjl_body.email || '').trim();

  if (!gjl_usernameReg.test(gjl_username)) {
    return gjl_fail(gjl_res, '用户名需以字母开头，3-20 位字母、数字或下划线');
  }
  if (gjl_password.length < 6 || gjl_password.length > 24) {
    return gjl_fail(gjl_res, '密码长度需为 6-24 位');
  }
  if (gjl_nickname.length < 2 || gjl_nickname.length > 20) {
    return gjl_fail(gjl_res, '昵称长度需为 2-20 位');
  }
  if (gjl_email && !gjl_emailReg.test(gjl_email)) {
    return gjl_fail(gjl_res, '邮箱格式不正确');
  }
  if (!gjl_verifyCaptcha(gjl_body.captchaId, gjl_body.captcha)) {
    return gjl_fail(gjl_res, '图形验证码错误或已过期');
  }

  const gjl_exist = await gjl_userModel.gjl_findByUsername(gjl_username);
  if (gjl_exist) {
    return gjl_fail(gjl_res, '该用户名已被注册');
  }

  const gjl_hash = await gjl_bcrypt.hash(gjl_password, 10);
  const gjl_userId = await gjl_userModel.gjl_create({
    username: gjl_username,
    password: gjl_hash,
    nickname: gjl_nickname,
    email: gjl_email
  });
  const gjl_user = await gjl_userModel.gjl_findById(gjl_userId);
  const gjl_token = await gjl_issueToken(gjl_userId);

  console.log('[gjl] 新用户注册：', gjl_username, 'ID =', gjl_userId);
  gjl_ok(gjl_res, { token: gjl_token, user: gjl_publicUser(gjl_user) }, '注册成功');
});

const gjl_login = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_body = gjl_req.body || {};
  const gjl_username = String(gjl_body.username || '').trim();
  const gjl_password = String(gjl_body.password || '');

  if (!gjl_username || !gjl_password) {
    return gjl_fail(gjl_res, '请输入用户名和密码');
  }
  if (!gjl_verifyCaptcha(gjl_body.captchaId, gjl_body.captcha)) {
    return gjl_fail(gjl_res, '图形验证码错误或已过期');
  }

  const gjl_user = await gjl_userModel.gjl_findByUsername(gjl_username);
  if (!gjl_user) {
    return gjl_fail(gjl_res, '用户名或密码错误');
  }
  if (gjl_user.gjl_status !== 1) {
    return gjl_fail(gjl_res, '该账号已被禁用，请联系管理员');
  }
  const gjl_match = await gjl_bcrypt.compare(gjl_password, gjl_user.gjl_password);
  if (!gjl_match) {
    return gjl_fail(gjl_res, '用户名或密码错误');
  }

  const gjl_token = await gjl_issueToken(gjl_user.gjl_id);
  console.log('[gjl] 用户登录：', gjl_username, '角色 =', gjl_user.gjl_role);
  gjl_ok(gjl_res, { token: gjl_token, user: gjl_publicUser(gjl_user) }, '登录成功');
});

const gjl_logout = gjl_async(async function (gjl_req, gjl_res) {
  await gjl_userModel.gjl_deleteToken(gjl_req.gjl_token);
  gjl_ok(gjl_res, null, '已退出登录');
});

const gjl_profile = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_user = await gjl_userModel.gjl_findById(gjl_req.gjl_user.gjl_id);
  const gjl_total = await gjl_favoriteModel.gjl_countByUser(gjl_req.gjl_user.gjl_id);
  gjl_ok(gjl_res, { user: gjl_publicUser(gjl_user), gjl_favorite_total: gjl_total });
});

const gjl_updateProfile = gjl_async(async function (gjl_req, gjl_res) {
  const gjl_body = gjl_req.body || {};
  const gjl_nickname = String(gjl_body.nickname || '').trim();
  const gjl_email = String(gjl_body.email || '').trim();

  if (gjl_nickname.length < 2 || gjl_nickname.length > 20) {
    return gjl_fail(gjl_res, '昵称长度需为 2-20 位');
  }
  if (gjl_email && !gjl_emailReg.test(gjl_email)) {
    return gjl_fail(gjl_res, '邮箱格式不正确');
  }

  await gjl_userModel.gjl_updateProfile(gjl_req.gjl_user.gjl_id, {
    nickname: gjl_nickname,
    email: gjl_email
  });
  const gjl_user = await gjl_userModel.gjl_findById(gjl_req.gjl_user.gjl_id);
  gjl_ok(gjl_res, { user: gjl_publicUser(gjl_user) }, '资料已更新');
});

module.exports = {
  gjl_captcha,
  gjl_register,
  gjl_login,
  gjl_logout,
  gjl_profile,
  gjl_updateProfile
};
