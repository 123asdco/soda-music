/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 登录 / 注册：表单校验、图形验证码、密码可见切换、Token 登录态
 */
(function () {
  'use strict';

  var gjl_isLogin = document.body.classList.contains('gjl_page_login');
  var gjl_captchaId = '';

  function gjl_setError(gjl_key, gjl_msg) {
    var gjl_el = document.getElementById('gjl_err_' + gjl_key);
    var gjl_input = document.getElementById(gjl_key === 'username' ? 'gjl_login_username' :
      gjl_key === 'reg_username' ? 'gjl_reg_username' :
        gjl_key === 'reg_nickname' ? 'gjl_reg_nickname' :
          gjl_key === 'reg_email' ? 'gjl_reg_email' :
            gjl_key === 'reg_password' ? 'gjl_reg_password' :
              gjl_key === 'reg_confirm' ? 'gjl_reg_confirm' :
                gjl_key === 'reg_captcha' ? 'gjl_reg_captcha' :
                  gjl_key === 'captcha' ? 'gjl_login_captcha' :
                    gjl_key === 'password' ? 'gjl_login_password' : gjl_key);
    if (gjl_el) {
      gjl_el.textContent = gjl_msg || '';
      gjl_el.classList.toggle('gjl_show', Boolean(gjl_msg));
    }
    if (gjl_input) {
      gjl_input.classList.toggle('gjl_invalid', Boolean(gjl_msg));
    }
  }

  function gjl_clearErrors() {
    document.querySelectorAll('.gjl_error_text').forEach(function (gjl_el) {
      gjl_el.textContent = '';
      gjl_el.classList.remove('gjl_show');
    });
    document.querySelectorAll('.gjl_input').forEach(function (gjl_el) {
      gjl_el.classList.remove('gjl_invalid');
    });
  }

  async function gjl_loadCaptcha() {
    var gjl_img = document.getElementById('gjl_captcha_img');
    if (!gjl_img) {
      return;
    }
    try {
      var gjl_data = await gjl_request('/captcha');
      gjl_captchaId = gjl_data.gjl_captchaId;
      gjl_img.src = gjl_data.gjl_image;
      console.log('[gjl][验证码] 已刷新：', gjl_captchaId);
    } catch (gjl_err) {
      console.error('[gjl][验证码] 获取失败：', gjl_err);
      gjl_toast('验证码加载失败，请刷新页面', 'error');
    }
  }

  function gjl_bindEye() {
    document.querySelectorAll('[data-gjl_eye]').forEach(function (gjl_btn) {
      gjl_btn.addEventListener('click', function () {
        var gjl_input = document.getElementById(gjl_btn.getAttribute('data-gjl_eye'));
        if (!gjl_input) {
          return;
        }
        var gjl_show = gjl_input.type === 'password';
        gjl_input.type = gjl_show ? 'text' : 'password';
        var gjl_use = gjl_btn.querySelector('use');
        if (gjl_use) {
          gjl_use.setAttribute('href', 'images/icons/gjl-icons.svg#gjl-' +
            (gjl_show ? 'eye-off' : 'eye'));
        }
        gjl_btn.setAttribute('aria-label', gjl_show ? '隐藏密码' : '显示密码');
      });
    });
  }

  function gjl_validateLogin() {
    var gjl_username = document.getElementById('gjl_login_username').value.trim();
    var gjl_password = document.getElementById('gjl_login_password').value;
    var gjl_captcha = document.getElementById('gjl_login_captcha').value.trim();
    var gjl_ok = true;

    if (!gjl_username) {
      gjl_setError('username', '请输入用户名');
      gjl_ok = false;
    }
    if (!gjl_password) {
      gjl_setError('password', '请输入密码');
      gjl_ok = false;
    } else if (gjl_password.length < 6) {
      gjl_setError('password', '密码至少 6 位');
      gjl_ok = false;
    }
    if (!gjl_captcha) {
      gjl_setError('captcha', '请输入图形验证码');
      gjl_ok = false;
    } else if (gjl_captcha.length !== 4) {
      gjl_setError('captcha', '验证码为 4 位字符');
      gjl_ok = false;
    }
    return gjl_ok;
  }

  function gjl_validateRegister() {
    var gjl_username = document.getElementById('gjl_reg_username').value.trim();
    var gjl_nickname = document.getElementById('gjl_reg_nickname').value.trim();
    var gjl_email = document.getElementById('gjl_reg_email').value.trim();
    var gjl_password = document.getElementById('gjl_reg_password').value;
    var gjl_confirm = document.getElementById('gjl_reg_confirm').value;
    var gjl_captcha = document.getElementById('gjl_reg_captcha').value.trim();
    var gjl_ok = true;

    if (!/^[a-zA-Z][a-zA-Z0-9_]{2,19}$/.test(gjl_username)) {
      gjl_setError('reg_username', '需以字母开头，3-20 位字母、数字或下划线');
      gjl_ok = false;
    }
    if (gjl_nickname.length < 2 || gjl_nickname.length > 20) {
      gjl_setError('reg_nickname', '昵称长度需为 2-20 位');
      gjl_ok = false;
    }
    if (gjl_email && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(gjl_email)) {
      gjl_setError('reg_email', '邮箱格式不正确');
      gjl_ok = false;
    }
    if (gjl_password.length < 6 || gjl_password.length > 24) {
      gjl_setError('reg_password', '密码长度需为 6-24 位');
      gjl_ok = false;
    }
    if (gjl_confirm !== gjl_password) {
      gjl_setError('reg_confirm', '两次输入的密码不一致');
      gjl_ok = false;
    }
    if (gjl_captcha.length !== 4) {
      gjl_setError('reg_captcha', '请输入 4 位图形验证码');
      gjl_ok = false;
    }
    return gjl_ok;
  }

  function gjl_afterAuth(gjl_data) {
    gjl_setAuth(gjl_data.token, gjl_data.user);
    console.log('[gjl][登录态] 已保存用户：', gjl_data.user);
    var gjl_redirect = gjl_query('redirect');
    var gjl_target = '';
    if (gjl_redirect && !/^(https?:)?\/\//.test(gjl_redirect)) {
      gjl_target = gjl_redirect;
    } else if (gjl_data.user.gjl_role === 'admin') {
      gjl_target = 'admin.html';
    } else {
      gjl_target = 'index.html';
    }
    setTimeout(function () {
      location.href = gjl_target;
    }, 500);
  }

  function gjl_setLoading(gjl_btn, gjl_loading, gjl_text) {
    gjl_btn.disabled = gjl_loading;
    gjl_btn.classList.toggle('gjl_btn_gjl_loading', gjl_loading);
    gjl_btn.textContent = gjl_loading ? '处理中…' : gjl_text;
  }

  function gjl_bindLogin() {
    var gjl_form = document.getElementById('gjl_login_form');
    var gjl_btn = document.getElementById('gjl_login_submit');
    gjl_form.addEventListener('submit', async function (gjl_event) {
      gjl_event.preventDefault();
      gjl_clearErrors();
      if (!gjl_validateLogin()) {
        return;
      }
      gjl_setLoading(gjl_btn, true, '登录');
      try {
        var gjl_data = await gjl_request('/user/login', {
          method: 'POST',
          body: {
            username: document.getElementById('gjl_login_username').value.trim(),
            password: document.getElementById('gjl_login_password').value,
            captchaId: gjl_captchaId,
            captcha: document.getElementById('gjl_login_captcha').value.trim()
          }
        });
        console.log('[gjl][登录] 成功：', gjl_data);
        gjl_toast('登录成功，正在跳转…');
        gjl_afterAuth(gjl_data);
      } catch (gjl_err) {
        console.error('[gjl][登录] 失败：', gjl_err);
        gjl_toast(gjl_err.message, 'error');
        gjl_setError('captcha', gjl_err.message.indexOf('验证码') >= 0 ? gjl_err.message : '');
        document.getElementById('gjl_login_captcha').value = '';
        gjl_loadCaptcha();
        gjl_setLoading(gjl_btn, false, '登录');
      }
    });
  }

  function gjl_bindRegister() {
    var gjl_form = document.getElementById('gjl_register_form');
    var gjl_btn = document.getElementById('gjl_register_submit');
    gjl_form.addEventListener('submit', async function (gjl_event) {
      gjl_event.preventDefault();
      gjl_clearErrors();
      if (!gjl_validateRegister()) {
        return;
      }
      gjl_setLoading(gjl_btn, true, '注册并登录');
      try {
        var gjl_data = await gjl_request('/user/register', {
          method: 'POST',
          body: {
            username: document.getElementById('gjl_reg_username').value.trim(),
            nickname: document.getElementById('gjl_reg_nickname').value.trim(),
            email: document.getElementById('gjl_reg_email').value.trim(),
            password: document.getElementById('gjl_reg_password').value,
            captchaId: gjl_captchaId,
            captcha: document.getElementById('gjl_reg_captcha').value.trim()
          }
        });
        console.log('[gjl][注册] 成功：', gjl_data);
        gjl_toast('注册成功，欢迎加入汽水音乐');
        gjl_afterAuth(gjl_data);
      } catch (gjl_err) {
        console.error('[gjl][注册] 失败：', gjl_err);
        gjl_toast(gjl_err.message, 'error');
        gjl_setError('reg_captcha', gjl_err.message.indexOf('验证码') >= 0 ? gjl_err.message : '');
        document.getElementById('gjl_reg_captcha').value = '';
        gjl_loadCaptcha();
        gjl_setLoading(gjl_btn, false, '注册并登录');
      }
    });
  }

  function gjl_init() {
    gjl_loadCaptcha();
    document.getElementById('gjl_captcha_img').addEventListener('click', gjl_loadCaptcha);
    var gjl_refresh = document.getElementById('gjl_refresh_captcha');
    if (gjl_refresh) {
      gjl_refresh.addEventListener('click', function (gjl_event) {
        gjl_event.preventDefault();
        gjl_loadCaptcha();
      });
    }
    gjl_bindEye();
    document.querySelectorAll('.gjl_input').forEach(function (gjl_input) {
      gjl_input.addEventListener('input', function () {
        gjl_input.classList.remove('gjl_invalid');
        var gjl_suffix = gjl_input.id.replace('gjl_login_', '').replace('gjl_reg_', '');
        if (!gjl_isLogin) {
          gjl_suffix = 'reg_' + gjl_suffix;
        }
        var gjl_el = document.getElementById('gjl_err_' + gjl_suffix);
        if (gjl_el) {
          gjl_el.classList.remove('gjl_show');
        }
      });
    });
    if (gjl_isLogin) {
      gjl_bindLogin();
    } else {
      gjl_bindRegister();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', gjl_init);
  } else {
    gjl_init();
  }
})();
