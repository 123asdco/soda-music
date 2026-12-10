/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 *
 * 听抖音页：分类 tab 筛选、双列视频卡片流、快捷入口计数
 */
(function () {
  'use strict';

  var gjl_state = {
    categoryId: 0
  };

  function gjl_cardHtml(gjl_song, gjl_index) {
    var gjl_seen = gjl_index < 1
      ? '<span class="gjl_dy_seen">最近在抖音看过</span>'
      : '';
    return '<a class="gjl_dy_card" href="detail.html?id=' + gjl_song.gjl_id + '"' +
      ' data-gjl_id="' + gjl_song.gjl_id + '"' +
      ' data-gjl_title="' + gjl_escape(gjl_song.gjl_title) + '"' +
      ' data-gjl_cover="' + gjl_escape(gjl_song.gjl_cover) + '"' +
      ' data-gjl_artist="' + gjl_escape(gjl_song.gjl_artist || '') + '"' +
      ' data-gjl_duration="' + (Number(gjl_song.gjl_duration) || 0) + '">' +
      '<span class="gjl_dy_thumb">' +
      '<img class="gjl_dy_img" src="' + gjl_escape(gjl_song.gjl_cover) + '" alt="' +
      gjl_escape(gjl_song.gjl_title) + '" loading="lazy">' +
      '<span class="gjl_dy_shade"></span>' +
      '<strong class="gjl_dy_title">' + gjl_escape(gjl_song.gjl_title) + '</strong>' +
      '<span class="gjl_dy_meta">' +
      '<span class="gjl_dy_plays">' + gjl_icon('heart-fill') +
      gjl_formatPlays(gjl_song.gjl_plays) + '</span>' +
      '<span>' + gjl_formatDuration(gjl_song.gjl_duration) + '</span>' +
      '</span></span>' +
      '<span class="gjl_dy_desc">#' + gjl_escape(gjl_song.gjl_category_name || '音乐') +
      ' · ' + gjl_escape(gjl_song.gjl_artist) +
      ' · ' + gjl_escape(gjl_song.gjl_album || '汽水音乐') + '</span>' +
      gjl_seen +
      '</a>';
  }

  async function gjl_loadFeed() {
    var gjl_box = document.getElementById('gjl_dy_feed');
    if (!gjl_box) {
      return;
    }
    try {
      var gjl_list;
      if (gjl_state.categoryId) {
        var gjl_page = await gjl_request('/songs?categoryId=' + gjl_state.categoryId + '&size=10');
        gjl_list = gjl_page.list;
      } else {
        gjl_list = await gjl_request('/songs/hot?limit=10');
      }
      console.log('[gjl][听抖音] 视频数据：', gjl_list);
      if (!gjl_list || gjl_list.length === 0) {
        gjl_box.innerHTML = '<div class="gjl_empty"><div class="gjl_empty_title">这个分类还没有视频</div>' +
          '<div class="gjl_empty_desc">换个分类看看吧</div></div>';
        return;
      }
      gjl_box.innerHTML = gjl_list.map(gjl_cardHtml).join('');
    } catch (gjl_err) {
      console.error('[gjl][听抖音] 视频加载失败：', gjl_err);
      gjl_box.innerHTML = '<div class="gjl_empty"><div class="gjl_empty_title">视频加载失败</div>' +
        '<div class="gjl_empty_desc">' + gjl_escape(gjl_err.message) + '</div></div>';
    }
  }

  async function gjl_loadTabs() {
    var gjl_box = document.getElementById('gjl_dy_tabs');
    if (!gjl_box) {
      return;
    }
    try {
      var gjl_rows = await gjl_request('/categories');
      console.log('[gjl][听抖音] 分类数据：', gjl_rows);
      var gjl_html = '<button type="button" class="gjl_dy_tab gjl_active" data-gjl_cid="0">推荐</button>';
      gjl_rows.forEach(function (gjl_item) {
        if (gjl_item.gjl_name === '推荐') {
          return;
        }
        gjl_html += '<button type="button" class="gjl_dy_tab" data-gjl_cid="' +
          gjl_item.gjl_id + '">' + gjl_escape(gjl_item.gjl_name) + '</button>';
      });
      gjl_box.innerHTML = gjl_html;
      gjl_box.addEventListener('click', function (gjl_event) {
        var gjl_btn = gjl_event.target.closest('.gjl_dy_tab');
        if (!gjl_btn || gjl_btn.classList.contains('gjl_active')) {
          return;
        }
        gjl_box.querySelectorAll('.gjl_dy_tab').forEach(function (gjl_tab) {
          gjl_tab.classList.remove('gjl_active');
        });
        gjl_btn.classList.add('gjl_active');
        gjl_state.categoryId = Number(gjl_btn.getAttribute('data-gjl_cid'));
        gjl_loadFeed();
      });
    } catch (gjl_err) {
      console.error('[gjl][听抖音] 分类加载失败：', gjl_err);
    }
  }

  async function gjl_loadQuicks() {
    var gjl_like = document.getElementById('gjl_dy_like_total');
    var gjl_fav = document.getElementById('gjl_dy_fav_total');
    try {
      var gjl_pl = await gjl_request('/playlists?page=1&size=1');
      if (gjl_fav) {
        gjl_fav.textContent = gjl_pl.total;
      }
      if (gjl_like && gjl_getToken()) {
        var gjl_favData = await gjl_request('/favorites?page=1&size=1');
        gjl_like.textContent = gjl_favData.total;
      }
    } catch (gjl_err) {
      console.error('[gjl][听抖音] 快捷入口数据加载失败：', gjl_err);
    }
  }

  function gjl_init() {
    gjl_loadTabs();
    gjl_loadFeed();
    gjl_loadQuicks();
    gjl_bindQuicks();
    gjl_bindSheet();
    gjl_bindHistoryRecord();
  }

  /* ---------------- 历史播放（本地记录） ---------------- */
  var gjl_historyKey = 'gjl_dy_history';

  function gjl_readHistory() {
    try {
      var gjl_rows = JSON.parse(localStorage.getItem(gjl_historyKey) || '[]');
      return Array.isArray(gjl_rows) ? gjl_rows : [];
    } catch (gjl_err) {
      console.error('[gjl][听抖音] 历史记录读取失败：', gjl_err);
      return [];
    }
  }

  function gjl_bindHistoryRecord() {
    var gjl_feed = document.getElementById('gjl_dy_feed');
    if (!gjl_feed) {
      return;
    }
    gjl_feed.addEventListener('click', function (gjl_event) {
      var gjl_card = gjl_event.target.closest('.gjl_dy_card');
      if (!gjl_card || !gjl_card.getAttribute('data-gjl_id')) {
        return;
      }
      var gjl_item = {
        gjl_id: Number(gjl_card.getAttribute('data-gjl_id')),
        gjl_title: gjl_card.getAttribute('data-gjl_title') || '',
        gjl_cover: gjl_card.getAttribute('data-gjl_cover') || '',
        gjl_artist: gjl_card.getAttribute('data-gjl_artist') || '',
        gjl_duration: Number(gjl_card.getAttribute('data-gjl_duration')) || 0
      };
      var gjl_rows = gjl_readHistory().filter(function (gjl_row) {
        return gjl_row.gjl_id !== gjl_item.gjl_id;
      });
      gjl_rows.unshift(gjl_item);
      localStorage.setItem(gjl_historyKey, JSON.stringify(gjl_rows.slice(0, 20)));
    });
  }

  /* ---------------- 底部弹层 ---------------- */
  function gjl_songRowHtml(gjl_song) {
    var gjl_meta = gjl_song.gjl_artist || gjl_song.gjl_category_name || '汽水音乐';
    if (gjl_song.gjl_duration) {
      gjl_meta += ' · ' + gjl_formatDuration(gjl_song.gjl_duration);
    }
    return '<a class="gjl_dy_row" href="detail.html?id=' + gjl_song.gjl_id + '">' +
      '<img class="gjl_dy_row_cover" src="' + gjl_escape(gjl_song.gjl_cover) + '" alt="" loading="lazy">' +
      '<span class="gjl_dy_row_info">' +
      '<span class="gjl_dy_row_title">' + gjl_escape(gjl_song.gjl_title) + '</span>' +
      '<span class="gjl_dy_row_meta">' + gjl_escape(gjl_meta) + '</span>' +
      '</span>' + gjl_icon('play', 'gjl_dy_row_play') + '</a>';
  }

  function gjl_playlistRowHtml(gjl_item) {
    return '<a class="gjl_dy_row" href="list.html?playlist=' + gjl_item.gjl_id + '">' +
      '<img class="gjl_dy_row_cover" src="' + gjl_escape(gjl_item.gjl_cover) + '" alt="" loading="lazy">' +
      '<span class="gjl_dy_row_info">' +
      '<span class="gjl_dy_row_title">' + gjl_escape(gjl_item.gjl_title) + '</span>' +
      '<span class="gjl_dy_row_meta">' + gjl_escape(gjl_item.gjl_subtitle || '歌单') +
      ' · ' + (Number(gjl_item.gjl_song_count) || 0) + ' 首</span>' +
      '</span>' + gjl_icon('play', 'gjl_dy_row_play') + '</a>';
  }

  function gjl_emptyHtml(gjl_text) {
    return '<div class="gjl_dy_sheet_empty">' + gjl_escape(gjl_text) + '</div>';
  }

  function gjl_openSheet(gjl_title, gjl_html) {
    var gjl_sheet = document.getElementById('gjl_dy_sheet');
    document.getElementById('gjl_dy_sheet_title').textContent = gjl_title;
    document.getElementById('gjl_dy_sheet_body').innerHTML = gjl_html;
    gjl_sheet.hidden = false;
  }

  function gjl_closeSheet() {
    var gjl_sheet = document.getElementById('gjl_dy_sheet');
    if (gjl_sheet) {
      gjl_sheet.hidden = true;
    }
  }

  function gjl_bindSheet() {
    var gjl_sheet = document.getElementById('gjl_dy_sheet');
    if (!gjl_sheet) {
      return;
    }
    document.getElementById('gjl_dy_sheet_mask').addEventListener('click', gjl_closeSheet);
    document.getElementById('gjl_dy_sheet_close').addEventListener('click', gjl_closeSheet);
    document.addEventListener('keydown', function (gjl_event) {
      if (gjl_event.key === 'Escape' && !gjl_sheet.hidden) {
        gjl_closeSheet();
      }
    });
  }

  function gjl_bindQuicks() {
    var gjl_buttons = document.querySelectorAll('.gjl_dy_quick');
    gjl_buttons.forEach(function (gjl_btn) {
      gjl_btn.addEventListener('click', function () {
        var gjl_type = gjl_btn.getAttribute('data-gjl_sheet');
        if (gjl_type === 'like') {
          gjl_openLike();
        } else if (gjl_type === 'fav') {
          gjl_openFav();
        } else if (gjl_type === 'history') {
          gjl_openHistory();
        }
      });
    });
  }

  async function gjl_openLike() {
    if (!gjl_getToken()) {
      gjl_toast('登录后才能查看我喜欢的');
      return;
    }
    gjl_openSheet('我喜欢的', '<div class="gjl_dy_sheet_empty">加载中…</div>');
    try {
      var gjl_data = await gjl_request('/favorites?page=1&size=20');
      console.log('[gjl][听抖音] 我喜欢的：', gjl_data);
      document.getElementById('gjl_dy_sheet_body').innerHTML = gjl_data.list && gjl_data.list.length
        ? gjl_data.list.map(gjl_songRowHtml).join('')
        : gjl_emptyHtml('还没有收藏的歌曲');
    } catch (gjl_err) {
      console.error('[gjl][听抖音] 我喜欢的加载失败：', gjl_err);
      document.getElementById('gjl_dy_sheet_body').innerHTML = gjl_emptyHtml('加载失败，请稍后再试');
    }
  }

  async function gjl_openFav() {
    gjl_openSheet('我收藏的', '<div class="gjl_dy_sheet_empty">加载中…</div>');
    try {
      var gjl_data = await gjl_request('/playlists?page=1&size=10');
      console.log('[gjl][听抖音] 我收藏的：', gjl_data);
      document.getElementById('gjl_dy_sheet_body').innerHTML = gjl_data.list && gjl_data.list.length
        ? gjl_data.list.map(gjl_playlistRowHtml).join('')
        : gjl_emptyHtml('还没有收藏的歌单');
    } catch (gjl_err) {
      console.error('[gjl][听抖音] 我收藏的加载失败：', gjl_err);
      document.getElementById('gjl_dy_sheet_body').innerHTML = gjl_emptyHtml('加载失败，请稍后再试');
    }
  }

  function gjl_openHistory() {
    var gjl_rows = gjl_readHistory();
    gjl_openSheet('历史播放', gjl_rows.length
      ? gjl_rows.map(gjl_songRowHtml).join('')
      : gjl_emptyHtml('还没有播放记录，去点开一首歌吧'));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', gjl_init);
  } else {
    gjl_init();
  }
})();
