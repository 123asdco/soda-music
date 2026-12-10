/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 搜索页：防抖搜索、关键词高亮、localStorage 搜索历史
 */
(function () {
  'use strict';

  var gjl_historyKey = 'gjl_search_history';
  var gjl_hotWords = ['夏日', '电子', '说唱', '民谣', '林晚', '深夜', '治愈', '吉他'];
  var gjl_timer = null;

  function gjl_getHistory() {
    try {
      var gjl_rows = JSON.parse(localStorage.getItem(gjl_historyKey) || '[]');
      return Array.isArray(gjl_rows) ? gjl_rows : [];
    } catch (gjl_err) {
      return [];
    }
  }

  function gjl_renderHistory() {
    var gjl_rows = gjl_getHistory();
    var gjl_head = document.getElementById('gjl_history_head');
    var gjl_box = document.getElementById('gjl_history_tags');
    gjl_head.style.display = gjl_rows.length ? 'flex' : 'none';
    gjl_box.innerHTML = gjl_rows.map(function (gjl_word) {
      return '<button type="button" class="gjl_tag" data-gjl_kw="' + gjl_escape(gjl_word) + '">' +
        gjl_escape(gjl_word) + '</button>';
    }).join('');
  }

  function gjl_addHistory(gjl_word) {
    var gjl_wordTrim = String(gjl_word || '').trim();
    if (!gjl_wordTrim) {
      return;
    }
    var gjl_rows = gjl_getHistory().filter(function (gjl_item) {
      return gjl_item !== gjl_wordTrim;
    });
    gjl_rows.unshift(gjl_wordTrim);
    localStorage.setItem(gjl_historyKey, JSON.stringify(gjl_rows.slice(0, 8)));
    gjl_renderHistory();
  }

  function gjl_rowHtml(gjl_song, gjl_kw) {
    return '<a class="gjl_song_row" href="detail.html?id=' + gjl_song.gjl_id + '">' +
      '<img class="gjl_song_cover" src="' + gjl_escape(gjl_song.gjl_cover) + '" alt="' +
      gjl_escape(gjl_song.gjl_title) + ' 封面" loading="lazy">' +
      '<span class="gjl_song_info">' +
      '<span class="gjl_song_title">' + gjl_highlight(gjl_song.gjl_title, gjl_kw) + '</span>' +
      '<span class="gjl_song_meta">' + gjl_highlight(gjl_song.gjl_artist, gjl_kw) +
      ' · ' + gjl_escape(gjl_song.gjl_album || '单曲') +
      ' · ' + gjl_escape(gjl_song.gjl_category_name || '音乐') + '</span></span>' +
      '<span class="gjl_song_side"><span class="gjl_song_duration">' +
      gjl_formatDuration(gjl_song.gjl_duration) + '</span></span></a>';
  }

  function gjl_showDiscover() {
    document.getElementById('gjl_discover_panel').style.display = 'block';
    document.getElementById('gjl_result_panel').style.display = 'none';
    document.getElementById('gjl_search_clear').style.display = 'none';
  }

  async function gjl_search(gjl_kw, gjl_saveHistory) {
    var gjl_keyword = String(gjl_kw || '').trim();
    if (!gjl_keyword) {
      gjl_showDiscover();
      return;
    }
    if (gjl_saveHistory) {
      gjl_addHistory(gjl_keyword);
    }
    document.getElementById('gjl_discover_panel').style.display = 'none';
    document.getElementById('gjl_result_panel').style.display = 'block';
    document.getElementById('gjl_search_clear').style.display = 'flex';
    var gjl_box = document.getElementById('gjl_search_results');
    gjl_box.innerHTML = '<div class="gjl_skeleton"></div><div class="gjl_skeleton" style="margin-top:8px"></div>';

    try {
      var gjl_data = await gjl_request('/songs/search?kw=' + encodeURIComponent(gjl_keyword) + '&page=1&size=20');
      console.log('[gjl][搜索页] 搜索结果：', gjl_data);
      document.getElementById('gjl_search_result_head').innerHTML =
        '“<strong>' + gjl_escape(gjl_keyword) + '</strong>” 共找到 ' +
        '<strong>' + gjl_data.total + '</strong> 首歌曲';
      if (!gjl_data.list || gjl_data.list.length === 0) {
        gjl_box.innerHTML = '<div class="gjl_empty">' + gjl_icon('search') +
          '<div class="gjl_empty_title">没有找到相关歌曲</div>' +
          '<div class="gjl_empty_desc">换一个关键词试试，比如“夏日”“电子”</div></div>';
        return;
      }
      gjl_box.innerHTML = gjl_data.list.map(function (gjl_song) {
        return gjl_rowHtml(gjl_song, gjl_keyword);
      }).join('');
    } catch (gjl_err) {
      console.error('[gjl][搜索页] 搜索失败：', gjl_err);
      gjl_box.innerHTML = '<div class="gjl_empty"><div class="gjl_empty_title">搜索失败</div>' +
        '<div class="gjl_empty_desc">' + gjl_escape(gjl_err.message) + '</div></div>';
    }
  }

  function gjl_init() {
    var gjl_input = document.getElementById('gjl_search_kw');
    var gjl_clear = document.getElementById('gjl_search_clear');
    var gjl_initial = gjl_query('kw');

    gjl_renderHistory();
    document.getElementById('gjl_hot_tags').innerHTML = gjl_hotWords.map(function (gjl_word) {
      return '<button type="button" class="gjl_tag" data-gjl_kw="' + gjl_word + '">' +
        gjl_icon('search') + ' ' + gjl_word + '</button>';
    }).join('');

    if (gjl_initial) {
      gjl_input.value = gjl_initial;
      gjl_search(gjl_initial, false);
    }

    gjl_input.addEventListener('input', function () {
      var gjl_value = gjl_input.value.trim();
      gjl_clear.style.display = gjl_value ? 'flex' : 'none';
      clearTimeout(gjl_timer);
      if (!gjl_value) {
        gjl_showDiscover();
        return;
      }
      gjl_timer = setTimeout(function () {
        gjl_search(gjl_value, false);
      }, 420);
    });

    document.getElementById('gjl_search_form').addEventListener('submit', function (gjl_event) {
      gjl_event.preventDefault();
      clearTimeout(gjl_timer);
      gjl_search(gjl_input.value, true);
      gjl_input.blur();
    });

    gjl_clear.addEventListener('click', function () {
      gjl_input.value = '';
      gjl_input.focus();
      gjl_showDiscover();
    });

    document.getElementById('gjl_history_tags').addEventListener('click', function (gjl_event) {
      var gjl_btn = gjl_event.target.closest('[data-gjl_kw]');
      if (!gjl_btn) {
        return;
      }
      gjl_input.value = gjl_btn.getAttribute('data-gjl_kw');
      gjl_search(gjl_input.value, true);
    });

    document.getElementById('gjl_history_clear').addEventListener('click', function () {
      localStorage.removeItem(gjl_historyKey);
      gjl_renderHistory();
      gjl_toast('搜索历史已清空');
    });

    document.getElementById('gjl_hot_tags').addEventListener('click', function (gjl_event) {
      var gjl_btn = gjl_event.target.closest('[data-gjl_kw]');
      if (!gjl_btn) {
        return;
      }
      gjl_input.value = gjl_btn.getAttribute('data-gjl_kw');
      gjl_search(gjl_input.value, true);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', gjl_init);
  } else {
    gjl_init();
  }
})();
