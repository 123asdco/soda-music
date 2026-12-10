/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 发现页：分类筛选、关键词搜索、分页、歌单详情、返回顶部
 */
(function () {
  'use strict';

  var gjl_state = {
    page: 1,
    size: 5,
    categoryId: Number(gjl_query('categoryId')) || 0,
    kw: gjl_query('kw') || '',
    playlistId: Number(gjl_query('playlist')) || 0,
    total: 0,
    searchTimer: null
  };

  function gjl_songRowHtml(gjl_song, gjl_index) {
    return '<a class="gjl_song_row" href="detail.html?id=' + gjl_song.gjl_id + '">' +
      '<span class="gjl_song_rank ' + (gjl_index < 3 ? 'gjl_top' : '') + '">' +
      String(gjl_index + 1).padStart(2, '0') + '</span>' +
      '<img class="gjl_song_cover" src="' + gjl_escape(gjl_song.gjl_cover) + '" alt="' +
      gjl_escape(gjl_song.gjl_title) + ' 封面" loading="lazy">' +
      '<span class="gjl_song_info">' +
      '<span class="gjl_song_title">' + gjl_escape(gjl_song.gjl_title) + '</span>' +
      '<span class="gjl_song_meta">' + gjl_escape(gjl_song.gjl_artist) +
      ' · ' + gjl_escape(gjl_song.gjl_album || '单曲') +
      ' · ' + gjl_formatPlays(gjl_song.gjl_plays) + ' 次播放</span>' +
      '</span>' +
      '<span class="gjl_song_side"><span class="gjl_song_duration">' +
      gjl_formatDuration(gjl_song.gjl_duration) + '</span></span></a>';
  }

  function gjl_renderSongs(gjl_list, gjl_totalLabel) {
    var gjl_box = document.getElementById('gjl_song_list');
    var gjl_head = document.getElementById('gjl_list_result_head');
    if (!gjl_list || gjl_list.length === 0) {
      gjl_box.innerHTML = '<div class="gjl_empty">' + gjl_icon('search') +
        '<div class="gjl_empty_title">没有找到相关歌曲</div>' +
        '<div class="gjl_empty_desc">换个关键词或分类试试</div></div>';
      if (gjl_head) {
        gjl_head.innerHTML = '<span>共 0 首</span>';
      }
      return;
    }
    gjl_box.innerHTML = gjl_list.map(gjl_songRowHtml).join('');
    if (gjl_head) {
      gjl_head.innerHTML = '<span>共 <strong>' + gjl_totalLabel + '</strong> 首歌曲</span>' +
        '<span>第 ' + gjl_state.page + ' 页</span>';
    }
  }

  function gjl_renderPagination(gjl_total) {
    var gjl_box = document.getElementById('gjl_pagination');
    var gjl_pages = Math.ceil(gjl_total / gjl_state.size);
    if (gjl_pages <= 1) {
      gjl_box.innerHTML = '';
      return;
    }
    var gjl_html = '<button type="button" class="gjl_page_btn" data-gjl_page="' +
      (gjl_state.page - 1) + '" ' + (gjl_state.page <= 1 ? 'disabled' : '') + '>' +
      gjl_icon('back') + '</button>';
    var gjl_start = Math.max(1, gjl_state.page - 2);
    var gjl_end = Math.min(gjl_pages, gjl_start + 4);
    gjl_start = Math.max(1, gjl_end - 4);
    for (var gjl_i = gjl_start; gjl_i <= gjl_end; gjl_i++) {
      gjl_html += '<button type="button" class="gjl_page_btn ' +
        (gjl_i === gjl_state.page ? 'gjl_active' : '') + '" data-gjl_page="' + gjl_i + '">' +
        gjl_i + '</button>';
    }
    gjl_html += '<button type="button" class="gjl_page_btn" data-gjl_page="' +
      (gjl_state.page + 1) + '" ' + (gjl_state.page >= gjl_pages ? 'disabled' : '') + '>' +
      gjl_icon('chevron-right') + '</button>';
    gjl_box.innerHTML = gjl_html;
    gjl_box.onclick = function (gjl_event) {
      var gjl_btn = gjl_event.target.closest('.gjl_page_btn');
      if (!gjl_btn || gjl_btn.disabled) {
        return;
      }
      gjl_state.page = Number(gjl_btn.getAttribute('data-gjl_page'));
      gjl_loadSongs();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  }

  async function gjl_loadSongs() {
    var gjl_box = document.getElementById('gjl_song_list');
    gjl_box.innerHTML = '<div class="gjl_skeleton"></div><div class="gjl_skeleton" style="margin-top:8px"></div>';
    var gjl_url = '/songs?page=' + gjl_state.page + '&size=' + gjl_state.size +
      (gjl_state.categoryId ? '&categoryId=' + gjl_state.categoryId : '') +
      (gjl_state.kw ? '&kw=' + encodeURIComponent(gjl_state.kw) : '');
    try {
      var gjl_data = await gjl_request(gjl_url);
      console.log('[gjl][发现页] 歌曲数据：', gjl_data);
      gjl_state.total = gjl_data.total;
      gjl_renderSongs(gjl_data.list, gjl_data.total);
      gjl_renderPagination(gjl_data.total);
    } catch (gjl_err) {
      console.error('[gjl][发现页] 歌曲加载失败：', gjl_err);
      gjl_box.innerHTML = '<div class="gjl_empty"><div class="gjl_empty_title">歌曲加载失败</div>' +
        '<div class="gjl_empty_desc">' + gjl_escape(gjl_err.message) + '</div></div>';
      gjl_renderPagination(0);
    }
  }

  async function gjl_loadCategories() {
    var gjl_box = document.getElementById('gjl_list_tabs');
    try {
      var gjl_rows = await gjl_request('/categories');
      console.log('[gjl][发现页] 分类：', gjl_rows);
      var gjl_filters = gjl_rows.filter(function (gjl_item) {
        return gjl_item.gjl_name !== '推荐';
      });
      var gjl_html = '<button type="button" class="gjl_chip ' +
        (gjl_state.categoryId === 0 ? 'gjl_active' : '') + '" data-gjl_cid="0">全部</button>';
      gjl_filters.forEach(function (gjl_item) {
        gjl_html += '<button type="button" class="gjl_chip ' +
          (gjl_state.categoryId === gjl_item.gjl_id ? 'gjl_active' : '') +
          '" data-gjl_cid="' + gjl_item.gjl_id + '">' + gjl_escape(gjl_item.gjl_name) + '</button>';
      });
      gjl_box.innerHTML = gjl_html;
      gjl_box.addEventListener('click', function (gjl_event) {
        var gjl_btn = gjl_event.target.closest('.gjl_chip');
        if (!gjl_btn) {
          return;
        }
        gjl_box.querySelectorAll('.gjl_chip').forEach(function (gjl_chip) {
          gjl_chip.classList.remove('gjl_active');
        });
        gjl_btn.classList.add('gjl_active');
        gjl_state.categoryId = Number(gjl_btn.getAttribute('data-gjl_cid'));
        gjl_state.page = 1;
        gjl_loadSongs();
      });
    } catch (gjl_err) {
      console.error('[gjl][发现页] 分类加载失败：', gjl_err);
    }
  }

  async function gjl_loadPlaylist() {
    var gjl_filter = document.getElementById('gjl_filter_panel');
    var gjl_searchBar = gjl_filter.querySelector('.gjl_search_bar');
    if (gjl_searchBar) {
      gjl_searchBar.style.display = 'none';
    }
    document.getElementById('gjl_list_tabs').style.display = 'none';
    document.getElementById('gjl_list_eyebrow').textContent = 'PLAYLIST';
    document.getElementById('gjl_list_title').textContent = '歌单详情';
    document.getElementById('gjl_list_desc').textContent = '一份歌单，一种情绪。';
    document.querySelector('.gjl_page_head').style.display = 'none';

    var gjl_box = document.getElementById('gjl_song_list');
    try {
      var gjl_data = await gjl_request('/playlists/' + gjl_state.playlistId);
      console.log('[gjl][发现页] 歌单详情：', gjl_data);
      var gjl_banner = document.getElementById('gjl_playlist_banner');
      var gjl_tags = String(gjl_data.gjl_tags || '').split(',').filter(Boolean);
      gjl_banner.style.display = 'block';
      gjl_banner.innerHTML =
        '<img class="gjl_playlist_hero_cover" src="' + gjl_escape(gjl_data.gjl_cover) +
        '" alt="' + gjl_escape(gjl_data.gjl_title) + ' 封面">' +
        '<div class="gjl_playlist_hero_info">' +
        '<span class="gjl_page_eyebrow">PLAYLIST</span>' +
        '<h1 class="gjl_playlist_hero_title">' + gjl_escape(gjl_data.gjl_title) + '</h1>' +
        '<p class="gjl_playlist_hero_sub">' + gjl_escape(gjl_data.gjl_subtitle || '') + '</p>' +
        '<div class="gjl_playlist_hero_tags">' + gjl_tags.map(function (gjl_tag) {
          return '<span class="gjl_playlist_tag">' + gjl_escape(gjl_tag) + '</span>';
        }).join('') + '</div>' +
        '<p class="gjl_playlist_hero_meta">' + gjl_data.gjl_song_count + ' 首 · ' +
        gjl_formatPlays(gjl_data.gjl_play_count) + ' 次播放</p>' +
        '<p class="gjl_playlist_hero_desc">' + gjl_escape(gjl_data.gjl_description || '') + '</p>' +
        '</div>';
      document.getElementById('gjl_list_result_head').style.display = 'none';
      gjl_renderSongs(gjl_data.gjl_songs, gjl_data.gjl_song_count);
      document.getElementById('gjl_pagination').innerHTML = '';
    } catch (gjl_err) {
      console.error('[gjl][发现页] 歌单加载失败：', gjl_err);
      gjl_box.innerHTML = '<div class="gjl_empty"><div class="gjl_empty_title">歌单加载失败</div>' +
        '<div class="gjl_empty_desc">' + gjl_escape(gjl_err.message) + '</div></div>';
    }
  }

  function gjl_initSearch() {
    var gjl_input = document.getElementById('gjl_list_search');
    gjl_input.value = gjl_state.kw;
    gjl_input.addEventListener('input', function () {
      clearTimeout(gjl_state.searchTimer);
      gjl_state.searchTimer = setTimeout(function () {
        gjl_state.kw = gjl_input.value.trim();
        gjl_state.page = 1;
        gjl_loadSongs();
      }, 350);
    });
  }

  function gjl_initBackTop() {
    var gjl_btn = document.getElementById('gjl_backtop');
    var gjl_onScroll = function () {
      var gjl_show = window.scrollY > 320;
      gjl_btn.style.display = gjl_show ? 'flex' : 'none';
      gjl_btn.classList.toggle('gjl_show', gjl_show);
    };
    window.addEventListener('scroll', gjl_onScroll, { passive: true });
    gjl_btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    gjl_onScroll();
  }

  function gjl_init() {
    gjl_initBackTop();
    if (gjl_state.playlistId) {
      gjl_loadPlaylist();
    } else {
      gjl_initSearch();
      gjl_loadCategories();
      gjl_loadSongs();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', gjl_init);
  } else {
    gjl_init();
  }
})();
