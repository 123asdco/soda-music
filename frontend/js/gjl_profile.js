/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 *
 * 个人中心：资料展示、歌单分区、收藏管理、资料编辑、退出登录
 */
(function () {
  'use strict';

  var gjl_state = {
    user: null,
    favorites: []
  };

  function gjl_initial(gjl_name) {
    return String(gjl_name || '汽').trim().slice(0, 1).toUpperCase();
  }

  function gjl_joinDays(gjl_createdAt) {
    var gjl_time = new Date(gjl_createdAt || Date.now()).getTime();
    if (isNaN(gjl_time)) {
      return 1;
    }
    return Math.max(1, Math.ceil((Date.now() - gjl_time) / 86400000));
  }

  function gjl_favRowHtml(gjl_song) {
    return '<div class="gjl_fav_row">' +
      '<a href="detail.html?id=' + gjl_song.gjl_id + '">' +
      '<img class="gjl_song_cover" src="' + gjl_escape(gjl_song.gjl_cover) + '" alt="' +
      gjl_escape(gjl_song.gjl_title) + ' 封面" loading="lazy"></a>' +
      '<a class="gjl_song_info" href="detail.html?id=' + gjl_song.gjl_id + '">' +
      '<span class="gjl_song_title">' + gjl_escape(gjl_song.gjl_title) + '</span>' +
      '<span class="gjl_song_meta">' + gjl_escape(gjl_song.gjl_artist) +
      ' · ' + gjl_escape(gjl_song.gjl_category_name || '音乐') + '</span></a>' +
      '<button type="button" class="gjl_fav_remove" data-gjl_song="' + gjl_song.gjl_id +
      '" aria-label="取消收藏">' + gjl_icon('trash') + '</button></div>';
  }

  function gjl_renderFavorites() {
    var gjl_box = document.getElementById('gjl_fav_list');
    var gjl_count = document.getElementById('gjl_fav_count');
    if (!gjl_box) {
      return;
    }
    gjl_count.textContent = gjl_state.favorites.length + ' 首';
    if (gjl_state.favorites.length === 0) {
      gjl_box.innerHTML = '<div class="gjl_empty">' + gjl_icon('heart') +
        '<div class="gjl_empty_title">还没有收藏歌曲</div>' +
        '<div class="gjl_empty_desc">去发现页逛逛，把喜欢的歌收进来</div>' +
        '<a class="gjl_btn gjl_btn_ghost" style="margin-top:14px" href="index.html">去发现</a></div>';
      return;
    }
    gjl_box.innerHTML = gjl_state.favorites.map(gjl_favRowHtml).join('');
  }

  function gjl_collageHtml() {
    var gjl_imgs = '';
    for (var gjl_i = 1; gjl_i <= 8; gjl_i += 1) {
      gjl_imgs += '<img src="images/cover-' + gjl_i + '.jpg" alt="" loading="lazy">';
    }
    return gjl_imgs;
  }

  function gjl_historyHtml() {
    var gjl_rows = [];
    try {
      gjl_rows = JSON.parse(localStorage.getItem('gjl_dy_history') || '[]');
    } catch (gjl_err) {
      console.warn('[gjl][个人中心] 历史记录读取失败：', gjl_err);
    }
    if (!Array.isArray(gjl_rows) || gjl_rows.length === 0) {
      return '<div class="gjl_empty"><div class="gjl_empty_title">还没有播放记录</div>' +
        '<div class="gjl_empty_desc">去听抖音或播放器里听几首歌吧</div></div>';
    }
    return gjl_rows.map(function (gjl_song) {
      return '<a class="gjl_my_song_row" href="detail.html?id=' + gjl_song.gjl_id + '">' +
        '<img src="' + gjl_escape(gjl_song.gjl_cover) + '" alt="" loading="lazy">' +
        '<span><strong>' + gjl_escape(gjl_song.gjl_title) + '</strong>' +
        '<em>' + gjl_escape(gjl_song.gjl_artist || '汽水音乐') + '</em></span>' +
        gjl_icon('play') + '</a>';
    }).join('');
  }

  function gjl_emptyPanel(gjl_text) {
    return '<div class="gjl_empty"><div class="gjl_empty_title">' + gjl_text + '</div>' +
      '<div class="gjl_empty_desc">相关内容会显示在这里</div></div>';
  }

  function gjl_renderLoggedOut() {
    var gjl_root = document.getElementById('gjl_profile_root');
    gjl_root.innerHTML =
      '<section class="gjl_my_hero">' +
      '<div class="gjl_my_collage" aria-hidden="true">' + gjl_collageHtml() + '</div>' +
      '<span class="gjl_my_shade" aria-hidden="true"></span>' +
      '<div class="gjl_my_user">' +
      '<div class="gjl_my_avatar">?</div>' +
      '<div class="gjl_my_user_info">' +
      '<h2 class="gjl_my_name">还未登录</h2>' +
      '<p class="gjl_my_stats"><span>登录后可同步喜欢的歌曲与收藏歌单</span></p>' +
      '</div></div></section>' +
      '<div class="gjl_my_shortcuts">' +
      '<a class="gjl_my_shortcut gjl_my_login" href="login.html?redirect=profile.html">登录</a>' +
      '<a class="gjl_my_shortcut" href="register.html">注册</a>' +
      '</div>' +
      '<section class="gjl_panel" id="gjl_fav_panel">' +
      '<div class="gjl_panel_head"><span class="gjl_panel_title">' + gjl_icon('heart') +
      '我喜欢的歌曲</span><span class="gjl_panel_count">登录后显示</span></div>' +
      '<div class="gjl_empty">' + gjl_icon('user') +
      '<div class="gjl_empty_title">登录后查看收藏</div>' +
      '<div class="gjl_empty_desc">喜欢的歌曲会保存在账号里，换设备也能同步</div>' +
      '<a class="gjl_btn gjl_btn_primary" style="margin-top:16px" href="login.html?redirect=profile.html">去登录</a></div></section>';
  }

  function gjl_render() {
    var gjl_user = gjl_state.user;
    var gjl_root = document.getElementById('gjl_profile_root');
    gjl_root.innerHTML =
      '<section class="gjl_my_hero">' +
      '<div class="gjl_my_collage" aria-hidden="true">' + gjl_collageHtml() + '</div>' +
      '<span class="gjl_my_shade" aria-hidden="true"></span>' +
      '<div class="gjl_my_top_icons">' +
      '<button class="gjl_my_icon_btn" id="gjl_bell_btn" type="button" aria-label="通知">' +
      gjl_icon('bell') + '</button>' +
      '<button class="gjl_my_icon_btn" id="gjl_setting_btn" type="button" aria-label="设置">' +
      gjl_icon('menu') + '</button>' +
      '</div>' +
      '<p class="gjl_my_total">听歌总时长<br><strong>90</strong> 小时 <strong>27</strong> 分钟</p>' +
      '<div class="gjl_my_user">' +
      '<div class="gjl_my_avatar" id="gjl_profile_avatar">' + gjl_escape(gjl_initial(gjl_user.gjl_nickname)) + '</div>' +
      '<div class="gjl_my_user_info">' +
      '<h2 class="gjl_my_name" id="gjl_profile_name">' + gjl_escape(gjl_user.gjl_nickname) + '</h2>' +
      '<a class="gjl_my_vip" href="vip.html">1元续费SVIP <span>›</span></a>' +
      '<p class="gjl_my_stats"><span>149 关注</span><b>·</b><span>66 粉丝</span><b>·</b><span>0 获赞</span></p>' +
      '</div></div></section>' +

      '<div class="gjl_my_shortcuts">' +
      '<a class="gjl_my_shortcut" href="vip.html">' + gjl_icon('crown') + '会员</a>' +
      '<button class="gjl_my_shortcut" id="gjl_ai_btn" type="button">' + gjl_icon('music') + 'AI写歌</button>' +
      '</div>' +

      '<div class="gjl_my_tabs" id="gjl_my_tabs">' +
      '<button class="gjl_my_tab gjl_active" type="button" data-gjl_tab="playlist">歌单</button>' +
      '<button class="gjl_my_tab" type="button" data-gjl_tab="download">下载</button>' +
      '<button class="gjl_my_tab" type="button" data-gjl_tab="history">历史播放</button>' +
      '<button class="gjl_my_tab" type="button" data-gjl_tab="video">视频</button>' +
      '<button class="gjl_my_tab" type="button" data-gjl_tab="share">音乐分享</button>' +
      '</div>' +

      '<div class="gjl_my_panel" data-gjl_panel="playlist">' +
      '<div class="gjl_my_section_head"><h3>创建的歌单</h3>' +
      '<span class="gjl_my_section_actions">导入 · ＋创建</span></div>' +
      '<a class="gjl_my_row" href="#gjl_fav_panel">' +
      '<span class="gjl_my_row_cover"><img src="images/cover-1.jpg" alt=""><i>' + gjl_icon('heart-fill') + '</i></span>' +
      '<span class="gjl_my_row_info"><strong>我喜欢的</strong><em id="gjl_my_liked_count">' +
      gjl_state.favorites.length + ' 首</em></span></a>' +
      '<button class="gjl_my_row" id="gjl_douyin_collect" type="button">' +
      '<span class="gjl_my_row_cover"><img src="images/cover-2.jpg" alt=""></span>' +
      '<span class="gjl_my_row_info"><strong>抖音收藏的音乐</strong><em>' + gjl_icon('lock') + ' 65 首</em></span></button>' +
      '<button class="gjl_my_row" id="gjl_import_btn" type="button">' +
      '<span class="gjl_my_row_cover gjl_my_row_import">' + gjl_icon('download') + '</span>' +
      '<span class="gjl_my_row_info"><strong>导入外部歌单</strong></span></button>' +

      '<div class="gjl_my_section_head gjl_my_like_head"><h3>你可能喜欢</h3></div>' +
      '<a class="gjl_my_like_row" href="douyin.html">' +
      '<span class="gjl_my_like_cover"><img src="images/cover-3.jpg" alt=""></span>' +
      '<span class="gjl_my_like_info"><strong>我的关注在听</strong><em>你抖音关注的人也在听</em></span>' +
      gjl_icon('play') + '</a>' +
      '<a class="gjl_my_like_row" href="douyin.html">' +
      '<span class="gjl_my_like_cover"><img src="images/cover-4.jpg" alt=""></span>' +
      '<span class="gjl_my_like_info"><strong>抖音爆火舞曲</strong><em>最近很火的舞曲合集</em></span>' +
      gjl_icon('play') + '</a></div>' +

      '<div class="gjl_my_panel" data-gjl_panel="download" hidden>' + gjl_emptyPanel('暂无下载') + '</div>' +
      '<div class="gjl_my_panel" data-gjl_panel="history" hidden>' + gjl_historyHtml() + '</div>' +
      '<div class="gjl_my_panel" data-gjl_panel="video" hidden>' + gjl_emptyPanel('暂无视频') + '</div>' +
      '<div class="gjl_my_panel" data-gjl_panel="share" hidden>' + gjl_emptyPanel('暂无音乐分享') + '</div>' +

      '<section class="gjl_panel" id="gjl_fav_panel">' +
      '<div class="gjl_panel_head"><span class="gjl_panel_title">' + gjl_icon('heart') +
      '我喜欢的歌曲</span><span class="gjl_panel_count" id="gjl_fav_count">' +
      gjl_state.favorites.length + ' 首</span></div>' +
      '<div id="gjl_fav_list"></div></section>' +

      '<section class="gjl_panel" id="gjl_edit_panel">' +
      '<div class="gjl_panel_head"><span class="gjl_panel_title">' + gjl_icon('edit') +
      '编辑资料</span><span class="gjl_panel_count">加入 ' + gjl_joinDays(gjl_user.gjl_created_at) + ' 天</span></div>' +
      '<form id="gjl_profile_form" novalidate>' +
      '<div class="gjl_field"><label class="gjl_label" for="gjl_profile_nickname">昵称</label>' +
      '<input class="gjl_input" id="gjl_profile_nickname" type="text" maxlength="20" value="' +
      gjl_escape(gjl_user.gjl_nickname) + '"><p class="gjl_error_text" id="gjl_err_profile_nickname"></p></div>' +
      '<div class="gjl_field"><label class="gjl_label" for="gjl_profile_email">邮箱</label>' +
      '<input class="gjl_input" id="gjl_profile_email" type="email" maxlength="60" value="' +
      gjl_escape(gjl_user.gjl_email || '') + '"><p class="gjl_error_text" id="gjl_err_profile_email"></p></div>' +
      '<button class="gjl_btn gjl_btn_primary gjl_btn_block" type="submit" style="height:46px;border-radius:14px" id="gjl_profile_save">保存资料</button>' +
      '</form></section>' +

      '<section class="gjl_panel">' +
      '<div class="gjl_panel_head"><span class="gjl_panel_title">' + gjl_icon('menu') +
      '账号与设置</span></div>' +
      (gjl_user.gjl_role === 'admin' ?
        '<a class="gjl_setting_row" href="admin.html"><span class="gjl_setting_link">' + gjl_icon('chart') +
        '进入后台管理</span><span class="gjl_setting_arrow">→</span></a>' : '') +
      '<a class="gjl_setting_row" href="about.html"><span class="gjl_setting_link">' + gjl_icon('music') +
      '关于汽水音乐</span><span class="gjl_setting_arrow">→</span></a>' +
      '<div class="gjl_setting_row"><span class="gjl_setting_link">' + gjl_icon('disc') +
      '登录状态</span><span style="font-size:11px;color:var(--gjl_accent)">已保持</span></div>' +
      '<button class="gjl_btn gjl_btn_danger gjl_btn_block" type="button" id="gjl_logout_btn" style="margin-top:12px;height:44px;border-radius:12px">' +
      gjl_icon('logout') + '退出登录</button></section>';

    gjl_renderFavorites();
    gjl_bindActions();
  }

  function gjl_bindActions() {
    var gjl_list = document.getElementById('gjl_fav_list');
    gjl_list.addEventListener('click', async function (gjl_event) {
      var gjl_btn = gjl_event.target.closest('[data-gjl_song]');
      if (!gjl_btn) {
        return;
      }
      var gjl_songId = Number(gjl_btn.getAttribute('data-gjl_song'));
      try {
        if (gjl_getToken()) {
          await gjl_request('/favorites/' + gjl_songId, { method: 'DELETE' });
        }
        gjl_state.favorites = gjl_state.favorites.filter(function (gjl_song) {
          return gjl_song.gjl_id !== gjl_songId;
        });
        gjl_renderFavorites();
        document.getElementById('gjl_my_liked_count').textContent = gjl_state.favorites.length + ' 首';
        gjl_toast('已取消收藏');
      } catch (gjl_err) {
        console.error('[gjl][个人中心] 取消收藏失败：', gjl_err);
        gjl_toast(gjl_err.message, 'error');
      }
    });

    document.getElementById('gjl_my_tabs').addEventListener('click', function (gjl_event) {
      var gjl_tab = gjl_event.target.closest('[data-gjl_tab]');
      if (!gjl_tab) {
        return;
      }
      var gjl_key = gjl_tab.getAttribute('data-gjl_tab');
      document.querySelectorAll('#gjl_my_tabs .gjl_my_tab').forEach(function (gjl_item) {
        gjl_item.classList.toggle('gjl_active', gjl_item === gjl_tab);
      });
      document.querySelectorAll('.gjl_my_panel').forEach(function (gjl_panel) {
        gjl_panel.hidden = gjl_panel.getAttribute('data-gjl_panel') !== gjl_key;
      });
      console.log('[gjl][个人中心] 切换分区：', gjl_key);
    });

    document.getElementById('gjl_ai_btn').addEventListener('click', function () {
      gjl_toast('AI写歌功能开发中');
    });
    document.getElementById('gjl_import_btn').addEventListener('click', function () {
      gjl_toast('导入歌单功能开发中');
    });
    document.getElementById('gjl_douyin_collect').addEventListener('click', function () {
      gjl_toast('抖音收藏请在抖音App中查看');
    });
    document.getElementById('gjl_bell_btn').addEventListener('click', function () {
      gjl_toast('暂无新消息');
    });
    document.getElementById('gjl_setting_btn').addEventListener('click', function () {
      document.getElementById('gjl_edit_panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    document.getElementById('gjl_profile_form').addEventListener('submit', async function (gjl_event) {
      gjl_event.preventDefault();
      var gjl_nickname = document.getElementById('gjl_profile_nickname').value.trim();
      var gjl_email = document.getElementById('gjl_profile_email').value.trim();
      var gjl_nameErr = document.getElementById('gjl_err_profile_nickname');
      var gjl_mailErr = document.getElementById('gjl_err_profile_email');
      gjl_nameErr.classList.remove('gjl_show');
      gjl_mailErr.classList.remove('gjl_show');

      if (gjl_nickname.length < 2 || gjl_nickname.length > 20) {
        gjl_nameErr.textContent = '昵称长度需为 2-20 位';
        gjl_nameErr.classList.add('gjl_show');
        return;
      }
      if (gjl_email && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(gjl_email)) {
        gjl_mailErr.textContent = '邮箱格式不正确';
        gjl_mailErr.classList.add('gjl_show');
        return;
      }

      var gjl_btn = document.getElementById('gjl_profile_save');
      gjl_btn.disabled = true;
      gjl_btn.textContent = '保存中…';
      if (!gjl_getToken()) {
        gjl_state.user.gjl_nickname = gjl_nickname;
        gjl_state.user.gjl_email = gjl_email;
        document.getElementById('gjl_profile_name').textContent = gjl_nickname;
        document.getElementById('gjl_profile_avatar').textContent = gjl_initial(gjl_nickname);
        gjl_btn.disabled = false;
        gjl_btn.textContent = '保存资料';
        gjl_toast('资料已更新');
        return;
      }
      try {
        var gjl_data = await gjl_request('/user/profile', {
          method: 'PUT',
          body: { nickname: gjl_nickname, email: gjl_email }
        });
        console.log('[gjl][个人中心] 资料更新：', gjl_data);
        gjl_state.user = gjl_data.user;
        gjl_updateUser(gjl_data.user);
        document.getElementById('gjl_profile_name').textContent = gjl_data.user.gjl_nickname;
        document.getElementById('gjl_profile_avatar').textContent = gjl_initial(gjl_data.user.gjl_nickname);
        gjl_toast('资料已更新');
      } catch (gjl_err) {
        console.error('[gjl][个人中心] 资料更新失败：', gjl_err);
        gjl_toast(gjl_err.message, 'error');
      } finally {
        gjl_btn.disabled = false;
        gjl_btn.textContent = '保存资料';
      }
    });

    document.getElementById('gjl_logout_btn').addEventListener('click', async function () {
      if (!window.confirm('确定要退出登录吗？')) {
        return;
      }
      try {
        await gjl_request('/user/logout', { method: 'POST' });
      } catch (gjl_err) {
        console.warn('[gjl][个人中心] 退出接口异常：', gjl_err.message);
      }
      gjl_clearAuth();
      gjl_toast('已退出登录');
      setTimeout(function () {
        location.href = 'index.html';
      }, 500);
    });
  }

  async function gjl_init() {
    if (!gjl_getToken()) {
      console.log('[gjl][个人中心] 未检测到登录态，展示登录入口');
      gjl_renderLoggedOut();
      return;
    }
    try {
      var gjl_results = await Promise.all([
        gjl_request('/user/profile'),
        gjl_request('/favorites?size=50')
      ]);
      console.log('[gjl][个人中心] 用户资料：', gjl_results[0]);
      console.log('[gjl][个人中心] 收藏列表：', gjl_results[1]);
      gjl_state.user = gjl_results[0].user;
      gjl_state.favorites = gjl_results[1].list || [];
      gjl_updateUser(gjl_state.user);
      gjl_render();
    } catch (gjl_err) {
      console.warn('[gjl][个人中心] 登录态失效：', gjl_err.message);
      gjl_clearAuth();
      gjl_renderLoggedOut();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', gjl_init);
  } else {
    gjl_init();
  }
})();
