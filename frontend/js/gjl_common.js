/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 公共脚本：接口封装、登录态、提示、图标、AI 客服组件
 */
(function () {
  'use strict';

  var gjl_apiBase = '/api';
  var gjl_tokenKey = 'gjl_token';
  var gjl_userKey = 'gjl_user';

  function gjl_getToken() {
    return localStorage.getItem(gjl_tokenKey) || '';
  }

  function gjl_getUser() {
    try {
      return JSON.parse(localStorage.getItem(gjl_userKey) || 'null');
    } catch (gjl_err) {
      return null;
    }
  }

  function gjl_setAuth(gjl_token, gjl_user) {
    localStorage.setItem(gjl_tokenKey, gjl_token);
    localStorage.setItem(gjl_userKey, JSON.stringify(gjl_user));
  }

  function gjl_updateUser(gjl_user) {
    localStorage.setItem(gjl_userKey, JSON.stringify(gjl_user));
  }

  function gjl_clearAuth() {
    localStorage.removeItem(gjl_tokenKey);
    localStorage.removeItem(gjl_userKey);
  }

  function gjl_isLoginPage() {
    return /login\.html|register\.html/.test(location.pathname);
  }

  function gjl_redirectToLogin() {
    if (gjl_isLoginPage()) {
      return;
    }
    var gjl_current = location.pathname.split('/').pop() + location.search;
    location.href = 'login.html?redirect=' + encodeURIComponent(gjl_current);
  }

  var gjl_demoLoading = null;

  function gjl_demoMode() {
    try {
      return /\.github\.io$/i.test(location.hostname) ||
        localStorage.getItem('gjl_force_demo') === '1';
    } catch (gjl_err) {
      return false;
    }
  }

  function gjl_ensureDemo() {
    if (window.gjl_demoRequest) {
      return Promise.resolve();
    }
    if (!gjl_demoLoading) {
      gjl_demoLoading = new Promise(function (gjl_resolve, gjl_reject) {
        var gjl_script = document.createElement('script');
        gjl_script.src = 'js/gjl_demo_data.js';
        gjl_script.onload = gjl_resolve;
        gjl_script.onerror = function () {
          gjl_reject(new Error('演示数据加载失败'));
        };
        document.head.appendChild(gjl_script);
      });
    }
    return gjl_demoLoading;
  }

  async function gjl_request(gjl_path, gjl_options) {
    if (gjl_demoMode()) {
      await gjl_ensureDemo();
      return window.gjl_demoRequest(gjl_path, gjl_options || {});
    }
    var gjl_opts = Object.assign({ method: 'GET' }, gjl_options || {});
    var gjl_headers = Object.assign({}, gjl_opts.headers || {});
    var gjl_token = gjl_getToken();
    if (gjl_token) {
      gjl_headers.Authorization = 'Bearer ' + gjl_token;
    }
    if (gjl_opts.body && typeof gjl_opts.body !== 'string') {
      gjl_headers['Content-Type'] = 'application/json';
      gjl_opts.body = JSON.stringify(gjl_opts.body);
    }

    var gjl_response = await fetch(gjl_apiBase + gjl_path, {
      method: gjl_opts.method,
      headers: gjl_headers,
      body: gjl_opts.body
    });
    var gjl_payload = null;
    try {
      gjl_payload = await gjl_response.json();
    } catch (gjl_err) {
      gjl_payload = null;
    }

    if (gjl_response.status === 401) {
      if (!/\/user\/(login|register)/.test(gjl_path)) {
        gjl_clearAuth();
        gjl_redirectToLogin();
      }
      throw new Error((gjl_payload && gjl_payload.msg) || '登录已失效，请重新登录');
    }

    if (!gjl_response.ok || !gjl_payload || gjl_payload.code !== 0) {
      throw new Error((gjl_payload && gjl_payload.msg) || ('请求失败（' + gjl_response.status + '）'));
    }

    return gjl_payload.data;
  }

  var gjl_toastTimer = null;

  function gjl_toast(gjl_msg, gjl_type) {
    var gjl_el = document.getElementById('gjl_toast');
    if (!gjl_el) {
      gjl_el = document.createElement('div');
      gjl_el.id = 'gjl_toast';
      gjl_el.className = 'gjl_toast';
      document.body.appendChild(gjl_el);
    }
    gjl_el.textContent = gjl_msg;
    gjl_el.className = 'gjl_toast' + (gjl_type === 'error' ? ' gjl_toast_error' : '') + ' gjl_show';
    clearTimeout(gjl_toastTimer);
    gjl_toastTimer = setTimeout(function () {
      gjl_el.classList.remove('gjl_show');
    }, 2400);
  }

  function gjl_icon(gjl_name, gjl_class) {
    return '<svg class="gjl_svg ' + (gjl_class || '') + '" aria-hidden="true">' +
      '<use href="images/icons/gjl-icons.svg#gjl-' + gjl_name + '"></use></svg>';
  }

  function gjl_formatPlays(gjl_num) {
    var gjl_n = Number(gjl_num) || 0;
    if (gjl_n >= 100000000) {
      return (gjl_n / 100000000).toFixed(1).replace(/\.0$/, '') + '亿';
    }
    if (gjl_n >= 10000) {
      return (gjl_n / 10000).toFixed(1).replace(/\.0$/, '') + '万';
    }
    return String(gjl_n);
  }

  function gjl_formatDuration(gjl_seconds) {
    var gjl_total = Math.max(0, Number(gjl_seconds) || 0);
    var gjl_min = Math.floor(gjl_total / 60);
    var gjl_sec = Math.floor(gjl_total % 60);
    return gjl_min + ':' + String(gjl_sec).padStart(2, '0');
  }

  function gjl_formatDate(gjl_value) {
    if (!gjl_value) {
      return '';
    }
    var gjl_date = new Date(gjl_value);
    if (isNaN(gjl_date.getTime())) {
      return String(gjl_value);
    }
    return gjl_date.getFullYear() + '-' + String(gjl_date.getMonth() + 1).padStart(2, '0') +
      '-' + String(gjl_date.getDate()).padStart(2, '0');
  }

  function gjl_escape(gjl_text) {
    return String(gjl_text === undefined || gjl_text === null ? '' : gjl_text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function gjl_highlight(gjl_text, gjl_kw) {
    var gjl_safe = gjl_escape(gjl_text);
    if (!gjl_kw) {
      return gjl_safe;
    }
    var gjl_pattern = String(gjl_kw).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return gjl_safe.replace(new RegExp('(' + gjl_pattern + ')', 'gi'), '<mark>$1</mark>');
  }

  function gjl_query(gjl_name) {
    return new URLSearchParams(location.search).get(gjl_name) || '';
  }

  function gjl_initScrollHeader() {
    var gjl_header = document.getElementById('gjl_header');
    if (!gjl_header) {
      return;
    }
    var gjl_onScroll = function () {
      gjl_header.classList.toggle('gjl_scrolled', window.scrollY > 8);
    };
    gjl_onScroll();
    window.addEventListener('scroll', gjl_onScroll, { passive: true });
  }

  function gjl_initTabbar() {
    var gjl_file = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.gjl_tabbar_item').forEach(function (gjl_item) {
      var gjl_href = (gjl_item.getAttribute('href') || '').split('/').pop();
      if (gjl_href === gjl_file) {
        gjl_item.classList.add('gjl_active');
      }
    });
  }

  function gjl_initUserIcon() {
    var gjl_btn = document.getElementById('gjl_header_user');
    if (gjl_btn && gjl_getToken()) {
      gjl_btn.classList.add('gjl_has_user');
    }
  }

  /* ---------------- AI 客服 ---------------- */
  function gjl_initAi() {
    if (!document.body.classList.contains('gjl_front') || document.getElementById('gjl_ai_fab')) {
      return;
    }
    if (document.body.classList.contains('gjl_no_ai')) {
      return;
    }

    var gjl_fab = document.createElement('button');
    gjl_fab.type = 'button';
    gjl_fab.id = 'gjl_ai_fab';
    gjl_fab.className = 'gjl_ai_fab';
    gjl_fab.innerHTML = gjl_icon('sparkles') + '<span>AI 选歌</span>';

    var gjl_panel = document.createElement('section');
    gjl_panel.id = 'gjl_ai_panel';
    gjl_panel.className = 'gjl_ai_panel';
    gjl_panel.setAttribute('aria-hidden', 'true');
    gjl_panel.innerHTML =
      '<div class="gjl_ai_head">' +
      '<div class="gjl_ai_avatar">' + gjl_icon('headphones') + '</div>' +
      '<div class="gjl_ai_head_info"><strong>汽水 AI 助手</strong><span>在线 · 大模型驱动</span></div>' +
      '<button type="button" class="gjl_ai_close" id="gjl_ai_close" aria-label="关闭">' + gjl_icon('close') + '</button>' +
      '</div>' +
      '<div class="gjl_ai_messages" id="gjl_ai_messages"></div>' +
      '<div class="gjl_ai_quick" id="gjl_ai_quick">' +
      '<button type="button" data-gjl_prompt="我有点失眠，推荐点歌">失眠听什么</button>' +
      '<button type="button" data-gjl_prompt="推荐适合通勤路上听的歌">通勤推荐</button>' +
      '<button type="button" data-gjl_prompt="怎么收藏喜欢的歌曲？">怎么收藏</button>' +
      '</div>' +
      '<form class="gjl_ai_form" id="gjl_ai_form">' +
      '<input class="gjl_ai_input" id="gjl_ai_input" type="text" maxlength="200" placeholder="说说你的心情或场景…" autocomplete="off">' +
      '<button type="submit" class="gjl_ai_send" id="gjl_ai_send" aria-label="发送">' + gjl_icon('send') + '</button>' +
      '</form>';

    document.body.appendChild(gjl_fab);
    document.body.appendChild(gjl_panel);

    var gjl_messagesEl = document.getElementById('gjl_ai_messages');
    var gjl_inputEl = document.getElementById('gjl_ai_input');
    var gjl_sendEl = document.getElementById('gjl_ai_send');
    var gjl_history = [];
    var gjl_greeted = false;
    var gjl_busy = false;

    function gjl_appendMessage(gjl_role, gjl_content) {
      var gjl_wrap = document.createElement('div');
      gjl_wrap.className = 'gjl_ai_msg' + (gjl_role === 'user' ? ' gjl_ai_user' : '');
      var gjl_avatar = document.createElement('div');
      gjl_avatar.className = 'gjl_ai_msg_avatar';
      gjl_avatar.innerHTML = gjl_icon(gjl_role === 'user' ? 'user' : 'sparkles');
      var gjl_bubble = document.createElement('div');
      gjl_bubble.className = 'gjl_ai_bubble';
      gjl_bubble.textContent = gjl_content;
      gjl_wrap.appendChild(gjl_avatar);
      gjl_wrap.appendChild(gjl_bubble);
      gjl_messagesEl.appendChild(gjl_wrap);
      gjl_messagesEl.scrollTop = gjl_messagesEl.scrollHeight;
      return gjl_wrap;
    }

    function gjl_showTyping() {
      var gjl_wrap = document.createElement('div');
      gjl_wrap.className = 'gjl_ai_msg';
      gjl_wrap.id = 'gjl_ai_typing';
      gjl_wrap.innerHTML = '<div class="gjl_ai_msg_avatar">' + gjl_icon('sparkles') + '</div>' +
        '<div class="gjl_ai_bubble"><span class="gjl_ai_typing"><i></i><i></i><i></i></span></div>';
      gjl_messagesEl.appendChild(gjl_wrap);
      gjl_messagesEl.scrollTop = gjl_messagesEl.scrollHeight;
    }

    function gjl_hideTyping() {
      var gjl_typing = document.getElementById('gjl_ai_typing');
      if (gjl_typing) {
        gjl_typing.remove();
      }
    }

    function gjl_openPanel() {
      gjl_panel.classList.add('gjl_show');
      gjl_panel.setAttribute('aria-hidden', 'false');
      if (!gjl_greeted) {
        gjl_greeted = true;
        gjl_appendMessage('assistant', '你好，我是汽水 AI 助手。告诉我你现在的心情或场景，我来帮你挑歌～');
      }
      setTimeout(function () {
        gjl_inputEl.focus();
      }, 260);
    }

    function gjl_closePanel() {
      gjl_panel.classList.remove('gjl_show');
      gjl_panel.setAttribute('aria-hidden', 'true');
    }

    async function gjl_send(gjl_text) {
      var gjl_content = String(gjl_text || '').trim();
      if (!gjl_content || gjl_busy) {
        return;
      }
      gjl_busy = true;
      gjl_sendEl.disabled = true;
      gjl_inputEl.value = '';
      gjl_history.push({ role: 'user', content: gjl_content });
      gjl_appendMessage('user', gjl_content);
      gjl_showTyping();

      console.log('[gjl][AI 客服] 发送消息：', gjl_content);
      try {
        var gjl_data = await gjl_request('/ai/chat', {
          method: 'POST',
          body: { messages: gjl_history.slice(-8) }
        });
        gjl_hideTyping();
        var gjl_reply = (gjl_data && gjl_data.reply) || '暂时没想到合适的推荐，再试一次吧。';
        gjl_history.push({ role: 'assistant', content: gjl_reply });
        gjl_appendMessage('assistant', gjl_reply);
        console.log('[gjl][AI 客服] 收到回复：', gjl_data);
        if (gjl_data && gjl_data.model === 'local-fallback') {
          console.warn('[gjl][AI 客服] 当前使用本地兜底回复，未连接大模型');
        }
      } catch (gjl_err) {
        gjl_hideTyping();
        gjl_appendMessage('assistant', 'AI 助手开小差了：' + gjl_err.message + '。请稍后再试。');
        console.error('[gjl][AI 客服] 请求失败：', gjl_err);
      } finally {
        gjl_busy = false;
        gjl_sendEl.disabled = false;
        gjl_inputEl.focus();
      }
    }

    gjl_fab.addEventListener('click', gjl_openPanel);
    document.getElementById('gjl_ai_close').addEventListener('click', gjl_closePanel);
    document.getElementById('gjl_ai_form').addEventListener('submit', function (gjl_event) {
      gjl_event.preventDefault();
      gjl_send(gjl_inputEl.value);
    });
    document.getElementById('gjl_ai_quick').addEventListener('click', function (gjl_event) {
      var gjl_btn = gjl_event.target.closest('button[data-gjl_prompt]');
      if (gjl_btn) {
        gjl_send(gjl_btn.getAttribute('data-gjl_prompt'));
      }
    });
    document.addEventListener('keydown', function (gjl_event) {
      if (gjl_event.key === 'Escape' && gjl_panel.classList.contains('gjl_show')) {
        gjl_closePanel();
      }
    });
  }

  function gjl_initCommon() {
    gjl_initScrollHeader();
    gjl_initTabbar();
    gjl_initUserIcon();
    gjl_initAi();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', gjl_initCommon);
  } else {
    gjl_initCommon();
  }

  window.gjl_apiBase = gjl_apiBase;
  window.gjl_getToken = gjl_getToken;
  window.gjl_getUser = gjl_getUser;
  window.gjl_setAuth = gjl_setAuth;
  window.gjl_updateUser = gjl_updateUser;
  window.gjl_clearAuth = gjl_clearAuth;
  window.gjl_redirectToLogin = gjl_redirectToLogin;
  window.gjl_request = gjl_request;
  window.gjl_toast = gjl_toast;
  window.gjl_icon = gjl_icon;
  window.gjl_formatPlays = gjl_formatPlays;
  window.gjl_formatDuration = gjl_formatDuration;
  window.gjl_formatDate = gjl_formatDate;
  window.gjl_escape = gjl_escape;
  window.gjl_highlight = gjl_highlight;
  window.gjl_query = gjl_query;
})();
