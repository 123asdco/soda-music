/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台管理：登录鉴权、仪表盘 ECharts、歌曲/歌单/用户三实体 CRUD
 */
(function () {
  'use strict';

  var gjl_admin = {
    view: 'dashboard',
    user: null,
    categories: [],
    allSongs: [],
    charts: { category: null, trend: null },
    songs: { page: 1, size: 6, kw: '', total: 0, rows: [] },
    playlists: { page: 1, size: 4, kw: '', total: 0, rows: [] },
    users: { page: 1, size: 5, kw: '', total: 0, rows: [] },
    modal: { type: '', id: 0 }
  };

  var gjl_viewMeta = {
    dashboard: ['数据仪表盘', '歌曲、歌单与用户数据总览，图表由统计接口真实驱动。'],
    songs: ['歌曲管理', '支持搜索、分页、新增、编辑与删除，覆盖前台列表与详情字段。'],
    playlists: ['歌单管理', '维护歌单信息与歌曲关联，支持搜索、分页与增删改。'],
    users: ['用户管理', '查看注册用户，支持搜索、分页、新增、角色与状态调整。']
  };

  function gjl_esc(gjl_value) {
    return window.gjl_escape(gjl_value);
  }

  function gjl_icon(gjl_name) {
    return window.gjl_icon(gjl_name);
  }

  function gjl_num(gjl_value) {
    return Number(gjl_value || 0).toLocaleString('zh-CN');
  }

  function gjl_val(gjl_id) {
    var gjl_el = document.getElementById(gjl_id);
    return gjl_el ? gjl_el.value.trim() : '';
  }

  function gjl_initial(gjl_name) {
    return String(gjl_name || 'A').trim().slice(0, 1).toUpperCase();
  }

  function gjl_showGate(gjl_msg) {
    var gjl_gate = document.getElementById('gjl_gate');
    document.getElementById('gjl_gate_msg').textContent = gjl_msg;
    gjl_gate.hidden = false;
    document.querySelector('.gjl_admin_layout').style.display = 'none';
  }

  /* ---------------- 视图切换 ---------------- */
  function gjl_switchView(gjl_view) {
    gjl_admin.view = gjl_view;
    document.querySelectorAll('.gjl_sidebar_item').forEach(function (gjl_btn) {
      gjl_btn.classList.toggle('gjl_active', gjl_btn.getAttribute('data-gjl_view') === gjl_view);
    });
    document.querySelectorAll('.gjl_view').forEach(function (gjl_section) {
      gjl_section.hidden = gjl_section.id !== 'gjl_view_' + gjl_view;
    });
    document.getElementById('gjl_admin_title').textContent = gjl_viewMeta[gjl_view][0];
    document.getElementById('gjl_admin_desc').textContent = gjl_viewMeta[gjl_view][1];
    gjl_loadCurrent();
  }

  function gjl_loadCurrent() {
    if (gjl_admin.view === 'dashboard') {
      gjl_loadDashboard();
    } else if (gjl_admin.view === 'songs') {
      gjl_loadSongs();
    } else if (gjl_admin.view === 'playlists') {
      gjl_loadPlaylists();
    } else if (gjl_admin.view === 'users') {
      gjl_loadUsers();
    }
  }

  /* ---------------- 仪表盘 ---------------- */
  function gjl_setStat(gjl_id, gjl_value) {
    var gjl_el = document.getElementById(gjl_id);
    var gjl_target = Number(gjl_value) || 0;
    var gjl_start = performance.now();
    function gjl_step(gjl_now) {
      var gjl_ratio = Math.min(1, (gjl_now - gjl_start) / 700);
      var gjl_eased = 1 - Math.pow(1 - gjl_ratio, 3);
      gjl_el.textContent = gjl_num(Math.round(gjl_target * gjl_eased));
      if (gjl_ratio < 1) {
        requestAnimationFrame(gjl_step);
      }
    }
    requestAnimationFrame(gjl_step);
  }

  function gjl_renderCategoryChart(gjl_rows) {
    var gjl_el = document.getElementById('gjl_chart_category');
    if (!window.echarts) {
      gjl_el.innerHTML = '<div class="gjl_admin_empty">ECharts 未加载</div>';
      return;
    }
    if (!gjl_admin.charts.category) {
      gjl_admin.charts.category = window.echarts.init(gjl_el);
    }
    gjl_admin.charts.category.setOption({
      grid: { left: 8, right: 14, top: 24, bottom: 8, containLabel: true },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#1b1e24',
        borderColor: 'rgba(255,255,255,0.12)',
        textStyle: { color: '#f2f4ef', fontSize: 11 },
        axisPointer: { type: 'shadow' }
      },
      xAxis: {
        type: 'category',
        data: gjl_rows.map(function (gjl_row) { return gjl_row.gjl_name; }),
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.12)' } },
        axisLabel: { color: '#9aa0a8', fontSize: 10, interval: 0, rotate: 30 },
        axisTick: { show: false }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
        axisLabel: { color: '#697077', fontSize: 10 }
      },
      series: [{
        type: 'bar',
        barWidth: '46%',
        data: gjl_rows.map(function (gjl_row) { return gjl_row.gjl_count; }),
        itemStyle: {
          borderRadius: [7, 7, 0, 0],
          color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#ccff00' },
            { offset: 1, color: 'rgba(204,255,0,0.12)' }
          ])
        }
      }]
    });
  }

  function gjl_renderTrendChart(gjl_rows) {
    var gjl_el = document.getElementById('gjl_chart_trend');
    if (!window.echarts) {
      gjl_el.innerHTML = '<div class="gjl_admin_empty">ECharts 未加载</div>';
      return;
    }
    if (!gjl_admin.charts.trend) {
      gjl_admin.charts.trend = window.echarts.init(gjl_el);
    }
    gjl_admin.charts.trend.setOption({
      grid: { left: 8, right: 18, top: 24, bottom: 8, containLabel: true },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#1b1e24',
        borderColor: 'rgba(255,255,255,0.12)',
        textStyle: { color: '#f2f4ef', fontSize: 11 }
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: gjl_rows.map(function (gjl_row) { return gjl_row.gjl_date; }),
        axisLine: { lineStyle: { color: 'rgba(255,255,255,0.12)' } },
        axisLabel: { color: '#9aa0a8', fontSize: 10 },
        axisTick: { show: false }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        splitLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
        axisLabel: { color: '#697077', fontSize: 10 }
      },
      series: [{
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 7,
        data: gjl_rows.map(function (gjl_row) { return gjl_row.gjl_count; }),
        lineStyle: { color: '#ccff00', width: 2.5 },
        itemStyle: { color: '#ccff00', borderColor: '#0b0c0e', borderWidth: 2 },
        areaStyle: {
          color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(204,255,0,0.32)' },
            { offset: 1, color: 'rgba(204,255,0,0.01)' }
          ])
        }
      }]
    });
  }

  async function gjl_loadDashboard() {
    try {
      var gjl_data = await window.gjl_request('/admin/stats/overview');
      console.log('[gjl][后台] 统计数据：', gjl_data);
      gjl_setStat('gjl_stat_songs', gjl_data.gjl_totals.gjl_song_total);
      gjl_setStat('gjl_stat_playlists', gjl_data.gjl_totals.gjl_playlist_total);
      gjl_setStat('gjl_stat_users', gjl_data.gjl_totals.gjl_user_total);
      gjl_setStat('gjl_stat_plays', gjl_data.gjl_totals.gjl_play_total);
      gjl_renderCategoryChart(gjl_data.gjl_categories);
      gjl_renderTrendChart(gjl_data.gjl_user_trend);
      document.getElementById('gjl_top_songs').innerHTML = gjl_data.gjl_top_songs.map(function (gjl_song, gjl_i) {
        return '<div class="gjl_top_song">' +
          '<span class="gjl_top_song_rank ' + (gjl_i < 3 ? 'gjl_top' : '') + '">' + (gjl_i + 1) + '</span>' +
          '<img src="' + gjl_esc(gjl_song.gjl_cover) + '" alt="' + gjl_esc(gjl_song.gjl_title) + '">' +
          '<div class="gjl_top_song_info"><strong>' + gjl_esc(gjl_song.gjl_title) + '</strong>' +
          '<span>' + gjl_esc(gjl_song.gjl_artist) + '</span></div>' +
          '<span class="gjl_top_song_plays">' + window.gjl_formatPlays(gjl_song.gjl_plays) + ' 播放</span></div>';
      }).join('');
    } catch (gjl_err) {
      console.error('[gjl][后台] 统计数据加载失败：', gjl_err);
      window.gjl_toast(gjl_err.message, 'error');
    }
  }

  /* ---------------- 分页组件 ---------------- */
  function gjl_renderPager(gjl_container, gjl_state, gjl_loadFn) {
    var gjl_pages = Math.ceil(gjl_state.total / gjl_state.size);
    if (gjl_pages <= 1) {
      gjl_container.innerHTML = '';
      return;
    }
    var gjl_html = '<button type="button" class="gjl_admin_page" data-gjl_page="' +
      (gjl_state.page - 1) + '" ' + (gjl_state.page <= 1 ? 'disabled' : '') + '>上一页</button>';
    var gjl_start = Math.max(1, gjl_state.page - 2);
    var gjl_end = Math.min(gjl_pages, gjl_start + 4);
    gjl_start = Math.max(1, gjl_end - 4);
    for (var gjl_i = gjl_start; gjl_i <= gjl_end; gjl_i++) {
      gjl_html += '<button type="button" class="gjl_admin_page ' +
        (gjl_i === gjl_state.page ? 'gjl_active' : '') + '" data-gjl_page="' + gjl_i + '">' +
        gjl_i + '</button>';
    }
    gjl_html += '<button type="button" class="gjl_admin_page" data-gjl_page="' +
      (gjl_state.page + 1) + '" ' + (gjl_state.page >= gjl_pages ? 'disabled' : '') + '>下一页</button>';
    gjl_container.innerHTML = gjl_html;
    gjl_container.onclick = function (gjl_event) {
      var gjl_btn = gjl_event.target.closest('[data-gjl_page]');
      if (!gjl_btn || gjl_btn.disabled) {
        return;
      }
      gjl_state.page = Number(gjl_btn.getAttribute('data-gjl_page'));
      gjl_loadFn();
    };
  }

  /* ---------------- 歌曲管理 ---------------- */
  async function gjl_loadSongs() {
    var gjl_state = gjl_admin.songs;
    var gjl_tbody = document.getElementById('gjl_song_tbody');
    gjl_tbody.innerHTML = '<tr><td colspan="7"><div class="gjl_admin_empty">加载中…</div></td></tr>';
    try {
      var gjl_url = '/admin/songs?page=' + gjl_state.page + '&size=' + gjl_state.size +
        (gjl_state.kw ? '&kw=' + encodeURIComponent(gjl_state.kw) : '');
      var gjl_data = await window.gjl_request(gjl_url);
      console.log('[gjl][后台] 歌曲列表：', gjl_data);
      gjl_state.rows = gjl_data.list;
      gjl_state.total = gjl_data.total;
      if (!gjl_data.list.length) {
        gjl_tbody.innerHTML = '<tr><td colspan="7"><div class="gjl_admin_empty">' +
          gjl_icon('music') + '暂无歌曲数据</div></td></tr>';
      } else {
        gjl_tbody.innerHTML = gjl_data.list.map(function (gjl_song) {
          return '<tr>' +
            '<td>' + gjl_song.gjl_id + '</td>' +
            '<td><img class="gjl_table_cover" src="' + gjl_esc(gjl_song.gjl_cover) + '" alt="封面"></td>' +
            '<td><div class="gjl_table_song"><div class="gjl_table_song_info">' +
            '<strong>' + gjl_esc(gjl_song.gjl_title) + '</strong>' +
            '<span>' + gjl_esc(gjl_song.gjl_artist) + ' · ' + gjl_esc(gjl_song.gjl_album || '单曲') +
            '</span></div></div></td>' +
            '<td><span class="gjl_badge">' + gjl_esc(gjl_song.gjl_category_name || '未分类') + '</span></td>' +
            '<td>' + window.gjl_formatDuration(gjl_song.gjl_duration) + '</td>' +
            '<td>' + window.gjl_formatPlays(gjl_song.gjl_plays) + '</td>' +
            '<td><div class="gjl_row_actions">' +
            '<button type="button" class="gjl_row_btn" data-gjl_edit="' + gjl_song.gjl_id + '" title="编辑">' +
            gjl_icon('edit') + '</button>' +
            '<button type="button" class="gjl_row_btn gjl_del" data-gjl_del="' + gjl_song.gjl_id +
            '" title="删除">' + gjl_icon('trash') + '</button></div></td></tr>';
        }).join('');
      }
      gjl_renderPager(document.getElementById('gjl_song_pagination'), gjl_state, gjl_loadSongs);
    } catch (gjl_err) {
      console.error('[gjl][后台] 歌曲加载失败：', gjl_err);
      gjl_tbody.innerHTML = '<tr><td colspan="7"><div class="gjl_admin_empty">' +
        gjl_esc(gjl_err.message) + '</div></td></tr>';
    }
  }

  async function gjl_ensureCategories() {
    if (gjl_admin.categories.length) {
      return gjl_admin.categories;
    }
    gjl_admin.categories = await window.gjl_request('/admin/categories');
    console.log('[gjl][后台] 分类：', gjl_admin.categories);
    return gjl_admin.categories;
  }

  async function gjl_openSongModal(gjl_song) {
    var gjl_categories = await gjl_ensureCategories();
    var gjl_isEdit = Boolean(gjl_song);
    var gjl_data = gjl_song || {
      gjl_title: '', gjl_artist: '', gjl_album: '', gjl_category_id: '',
      gjl_cover: '/images/cover-1.jpg', gjl_duration: 200, gjl_plays: 0,
      gjl_description: '', gjl_lyric: ''
    };
    var gjl_options = gjl_categories.map(function (gjl_cat) {
      return '<option value="' + gjl_cat.gjl_id + '" ' +
        (Number(gjl_data.gjl_category_id) === gjl_cat.gjl_id ? 'selected' : '') + '>' +
        gjl_esc(gjl_cat.gjl_name) + '</option>';
    }).join('');

    var gjl_html = '<div class="gjl_form_grid">' +
      '<div class="gjl_form_item"><label>歌名</label><input id="gjl_f_title" value="' +
      gjl_esc(gjl_data.gjl_title) + '" placeholder="歌曲名称"></div>' +
      '<div class="gjl_form_item"><label>歌手</label><input id="gjl_f_artist" value="' +
      gjl_esc(gjl_data.gjl_artist) + '" placeholder="歌手名称"></div>' +
      '<div class="gjl_form_item"><label>专辑</label><input id="gjl_f_album" value="' +
      gjl_esc(gjl_data.gjl_album || '') + '" placeholder="专辑名称"></div>' +
      '<div class="gjl_form_item"><label>分类</label><select id="gjl_f_category">' +
      '<option value="">请选择分类</option>' + gjl_options + '</select></div>' +
      '<div class="gjl_form_item"><label>封面路径</label><input id="gjl_f_cover" value="' +
      gjl_esc(gjl_data.gjl_cover || '/images/cover-1.jpg') + '"></div>' +
      '<div class="gjl_form_item"><label>时长（秒）</label><input id="gjl_f_duration" type="number" min="0" value="' +
      (gjl_data.gjl_duration || 0) + '"></div>' +
      '<div class="gjl_form_item"><label>播放量</label><input id="gjl_f_plays" type="number" min="0" value="' +
      (gjl_data.gjl_plays || 0) + '"></div>' +
      '<div class="gjl_form_item"><label>排序参考</label><input value="按播放量自动排序" disabled></div>' +
      '<div class="gjl_form_item gjl_full"><label>歌曲简介</label><textarea id="gjl_f_desc" placeholder="一句话介绍这首歌">' +
      gjl_esc(gjl_data.gjl_description || '') + '</textarea></div>' +
      '<div class="gjl_form_item gjl_full"><label>歌词（每行一句）</label><textarea id="gjl_f_lyric" placeholder="歌词内容">' +
      gjl_esc(gjl_data.gjl_lyric || '') + '</textarea></div></div>';

    gjl_openModal(gjl_isEdit ? '编辑歌曲' : '新增歌曲', gjl_html, 'song', gjl_isEdit ? gjl_data.gjl_id : 0);
  }

  async function gjl_saveSong(gjl_id) {
    var gjl_payload = {
      title: gjl_val('gjl_f_title'),
      artist: gjl_val('gjl_f_artist'),
      album: gjl_val('gjl_f_album'),
      categoryId: Number(gjl_val('gjl_f_category')) || 0,
      cover: gjl_val('gjl_f_cover') || '/images/cover-1.jpg',
      duration: Number(gjl_val('gjl_f_duration')) || 0,
      plays: Number(gjl_val('gjl_f_plays')) || 0,
      description: gjl_val('gjl_f_desc'),
      lyric: document.getElementById('gjl_f_lyric').value
    };
    if (!gjl_payload.title || !gjl_payload.artist) {
      window.gjl_toast('歌名与歌手不能为空', 'error');
      return;
    }
    if (!gjl_payload.categoryId) {
      window.gjl_toast('请选择歌曲分类', 'error');
      return;
    }
    await window.gjl_request('/admin/songs' + (gjl_id ? '/' + gjl_id : ''), {
      method: gjl_id ? 'PUT' : 'POST',
      body: gjl_payload
    });
    window.gjl_toast(gjl_id ? '歌曲已更新' : '歌曲已新增');
    gjl_closeModal();
    gjl_loadSongs();
  }

  async function gjl_deleteSong(gjl_id) {
    var gjl_song = gjl_admin.songs.rows.find(function (gjl_item) {
      return gjl_item.gjl_id === gjl_id;
    });
    if (!window.confirm('确定删除歌曲《' + (gjl_song ? gjl_song.gjl_title : '') + '》吗？删除后不可恢复。')) {
      return;
    }
    try {
      await window.gjl_request('/admin/songs/' + gjl_id, { method: 'DELETE' });
      window.gjl_toast('歌曲已删除');
      gjl_loadSongs();
    } catch (gjl_err) {
      window.gjl_toast(gjl_err.message, 'error');
    }
  }

  /* ---------------- 歌单管理 ---------------- */
  async function gjl_loadPlaylists() {
    var gjl_state = gjl_admin.playlists;
    var gjl_tbody = document.getElementById('gjl_playlist_tbody');
    gjl_tbody.innerHTML = '<tr><td colspan="7"><div class="gjl_admin_empty">加载中…</div></td></tr>';
    try {
      var gjl_url = '/admin/playlists?page=' + gjl_state.page + '&size=' + gjl_state.size +
        (gjl_state.kw ? '&kw=' + encodeURIComponent(gjl_state.kw) : '');
      var gjl_data = await window.gjl_request(gjl_url);
      console.log('[gjl][后台] 歌单列表：', gjl_data);
      gjl_state.rows = gjl_data.list;
      gjl_state.total = gjl_data.total;
      if (!gjl_data.list.length) {
        gjl_tbody.innerHTML = '<tr><td colspan="7"><div class="gjl_admin_empty">' +
          gjl_icon('list') + '暂无歌单数据</div></td></tr>';
      } else {
        gjl_tbody.innerHTML = gjl_data.list.map(function (gjl_item) {
          return '<tr>' +
            '<td>' + gjl_item.gjl_id + '</td>' +
            '<td><img class="gjl_table_cover" src="' + gjl_esc(gjl_item.gjl_cover) + '" alt="封面"></td>' +
            '<td><div class="gjl_table_song_info"><strong>' + gjl_esc(gjl_item.gjl_title) + '</strong>' +
            '<span>' + gjl_esc(gjl_item.gjl_subtitle || '') + '</span></div></td>' +
            '<td><span class="gjl_badge">' + gjl_esc(gjl_item.gjl_tags || '无标签') + '</span></td>' +
            '<td>' + gjl_item.gjl_song_count + ' 首</td>' +
            '<td>' + window.gjl_formatPlays(gjl_item.gjl_play_count) + '</td>' +
            '<td><div class="gjl_row_actions">' +
            '<button type="button" class="gjl_row_btn" data-gjl_edit="' + gjl_item.gjl_id + '" title="编辑">' +
            gjl_icon('edit') + '</button>' +
            '<button type="button" class="gjl_row_btn gjl_del" data-gjl_del="' + gjl_item.gjl_id +
            '" title="删除">' + gjl_icon('trash') + '</button></div></td></tr>';
        }).join('');
      }
      gjl_renderPager(document.getElementById('gjl_playlist_pagination'), gjl_state, gjl_loadPlaylists);
    } catch (gjl_err) {
      console.error('[gjl][后台] 歌单加载失败：', gjl_err);
      gjl_tbody.innerHTML = '<tr><td colspan="7"><div class="gjl_admin_empty">' +
        gjl_esc(gjl_err.message) + '</div></td></tr>';
    }
  }

  async function gjl_openPlaylistModal(gjl_playlist) {
    var gjl_isEdit = Boolean(gjl_playlist);
    if (!gjl_admin.allSongs.length) {
      var gjl_all = await window.gjl_request('/admin/songs?page=1&size=50');
      gjl_admin.allSongs = gjl_all.list;
    }
    var gjl_detail = null;
    if (gjl_isEdit) {
      gjl_detail = await window.gjl_request('/admin/playlists/' + gjl_playlist.gjl_id);
      console.log('[gjl][后台] 歌单详情：', gjl_detail);
    }
    var gjl_data = gjl_detail || {
      gjl_title: '', gjl_subtitle: '', gjl_cover: '/images/cover-1.jpg',
      gjl_tags: '', gjl_play_count: 0, gjl_description: '', gjl_songs: []
    };
    var gjl_selected = {};
    (gjl_data.gjl_songs || []).forEach(function (gjl_song) {
      gjl_selected[gjl_song.gjl_id] = true;
    });

    var gjl_checks = gjl_admin.allSongs.map(function (gjl_song) {
      return '<label class="gjl_check_item"><input type="checkbox" value="' + gjl_song.gjl_id + '" ' +
        (gjl_selected[gjl_song.gjl_id] ? 'checked' : '') + '>' +
        gjl_esc(gjl_song.gjl_title) + ' · ' + gjl_esc(gjl_song.gjl_artist) + '</label>';
    }).join('');

    var gjl_html = '<div class="gjl_form_grid">' +
      '<div class="gjl_form_item"><label>歌单名称</label><input id="gjl_p_title" value="' +
      gjl_esc(gjl_data.gjl_title) + '"></div>' +
      '<div class="gjl_form_item"><label>副标题</label><input id="gjl_p_subtitle" value="' +
      gjl_esc(gjl_data.gjl_subtitle || '') + '"></div>' +
      '<div class="gjl_form_item"><label>封面路径</label><input id="gjl_p_cover" value="' +
      gjl_esc(gjl_data.gjl_cover || '/images/cover-1.jpg') + '"></div>' +
      '<div class="gjl_form_item"><label>标签（逗号分隔）</label><input id="gjl_p_tags" value="' +
      gjl_esc(gjl_data.gjl_tags || '') + '"></div>' +
      '<div class="gjl_form_item"><label>播放量</label><input id="gjl_p_plays" type="number" min="0" value="' +
      (gjl_data.gjl_play_count || 0) + '"></div>' +
      '<div class="gjl_form_item"><label>已选歌曲</label><input value="下方勾选" disabled></div>' +
      '<div class="gjl_form_item gjl_full"><label>歌单简介</label><textarea id="gjl_p_desc">' +
      gjl_esc(gjl_data.gjl_description || '') + '</textarea></div>' +
      '<div class="gjl_form_item gjl_full"><label>包含歌曲（多选）</label>' +
      '<div class="gjl_check_grid" id="gjl_p_songs">' + gjl_checks + '</div></div></div>';

    gjl_openModal(gjl_isEdit ? '编辑歌单' : '新增歌单', gjl_html, 'playlist',
      gjl_isEdit ? gjl_playlist.gjl_id : 0);
  }

  async function gjl_savePlaylist(gjl_id) {
    var gjl_songIds = Array.prototype.slice.call(
      document.querySelectorAll('#gjl_p_songs input:checked')
    ).map(function (gjl_input) {
      return Number(gjl_input.value);
    });
    var gjl_payload = {
      title: gjl_val('gjl_p_title'),
      subtitle: gjl_val('gjl_p_subtitle'),
      cover: gjl_val('gjl_p_cover') || '/images/cover-1.jpg',
      tags: gjl_val('gjl_p_tags'),
      playCount: Number(gjl_val('gjl_p_plays')) || 0,
      description: gjl_val('gjl_p_desc'),
      songIds: gjl_songIds
    };
    if (!gjl_payload.title) {
      window.gjl_toast('歌单名称不能为空', 'error');
      return;
    }
    await window.gjl_request('/admin/playlists' + (gjl_id ? '/' + gjl_id : ''), {
      method: gjl_id ? 'PUT' : 'POST',
      body: gjl_payload
    });
    window.gjl_toast(gjl_id ? '歌单已更新' : '歌单已新增');
    gjl_closeModal();
    gjl_loadPlaylists();
  }

  async function gjl_deletePlaylist(gjl_id) {
    var gjl_item = gjl_admin.playlists.rows.find(function (gjl_row) {
      return gjl_row.gjl_id === gjl_id;
    });
    if (!window.confirm('确定删除歌单《' + (gjl_item ? gjl_item.gjl_title : '') + '》吗？')) {
      return;
    }
    try {
      await window.gjl_request('/admin/playlists/' + gjl_id, { method: 'DELETE' });
      window.gjl_toast('歌单已删除');
      gjl_loadPlaylists();
    } catch (gjl_err) {
      window.gjl_toast(gjl_err.message, 'error');
    }
  }

  /* ---------------- 用户管理 ---------------- */
  async function gjl_loadUsers() {
    var gjl_state = gjl_admin.users;
    var gjl_tbody = document.getElementById('gjl_user_tbody');
    gjl_tbody.innerHTML = '<tr><td colspan="7"><div class="gjl_admin_empty">加载中…</div></td></tr>';
    try {
      var gjl_url = '/admin/users?page=' + gjl_state.page + '&size=' + gjl_state.size +
        (gjl_state.kw ? '&kw=' + encodeURIComponent(gjl_state.kw) : '');
      var gjl_data = await window.gjl_request(gjl_url);
      console.log('[gjl][后台] 用户列表：', gjl_data);
      gjl_state.rows = gjl_data.list;
      gjl_state.total = gjl_data.total;
      if (!gjl_data.list.length) {
        gjl_tbody.innerHTML = '<tr><td colspan="7"><div class="gjl_admin_empty">' +
          gjl_icon('user') + '暂无用户数据</div></td></tr>';
      } else {
        gjl_tbody.innerHTML = gjl_data.list.map(function (gjl_user) {
          return '<tr>' +
            '<td>' + gjl_user.gjl_id + '</td>' +
            '<td><div class="gjl_table_song"><div class="gjl_sidebar_avatar" style="width:32px;height:32px;border-radius:8px;font-size:12px">' +
            gjl_esc(gjl_initial(gjl_user.gjl_nickname)) + '</div><div class="gjl_table_song_info">' +
            '<strong>' + gjl_esc(gjl_user.gjl_nickname) + '</strong>' +
            '<span>@' + gjl_esc(gjl_user.gjl_username) + '</span></div></div></td>' +
            '<td>' + gjl_esc(gjl_user.gjl_email || '—') + '</td>' +
            '<td><span class="gjl_badge ' + (gjl_user.gjl_role === 'admin' ? 'gjl_badge_admin' : '') + '">' +
            (gjl_user.gjl_role === 'admin' ? '管理员' : '普通用户') + '</span></td>' +
            '<td><span class="gjl_badge ' + (gjl_user.gjl_status ? 'gjl_badge_ok' : 'gjl_badge_off') + '">' +
            (gjl_user.gjl_status ? '正常' : '禁用') + '</span></td>' +
            '<td>' + window.gjl_formatDate(gjl_user.gjl_created_at) + '</td>' +
            '<td><div class="gjl_row_actions">' +
            '<button type="button" class="gjl_row_btn" data-gjl_edit="' + gjl_user.gjl_id + '" title="编辑">' +
            gjl_icon('edit') + '</button>' +
            '<button type="button" class="gjl_row_btn gjl_del" data-gjl_del="' + gjl_user.gjl_id +
            '" title="删除">' + gjl_icon('trash') + '</button></div></td></tr>';
        }).join('');
      }
      gjl_renderPager(document.getElementById('gjl_user_pagination'), gjl_state, gjl_loadUsers);
    } catch (gjl_err) {
      console.error('[gjl][后台] 用户加载失败：', gjl_err);
      gjl_tbody.innerHTML = '<tr><td colspan="7"><div class="gjl_admin_empty">' +
        gjl_esc(gjl_err.message) + '</div></td></tr>';
    }
  }

  function gjl_openUserModal(gjl_user) {
    var gjl_isEdit = Boolean(gjl_user);
    var gjl_data = gjl_user || { gjl_nickname: '', gjl_email: '', gjl_role: 'user', gjl_status: 1 };
    var gjl_html;
    if (gjl_isEdit) {
      gjl_html = '<div class="gjl_form_grid">' +
        '<div class="gjl_form_item"><label>昵称</label><input id="gjl_u_nickname" value="' +
        gjl_esc(gjl_data.gjl_nickname) + '"></div>' +
        '<div class="gjl_form_item"><label>邮箱</label><input id="gjl_u_email" value="' +
        gjl_esc(gjl_data.gjl_email || '') + '"></div>' +
        '<div class="gjl_form_item"><label>角色</label><select id="gjl_u_role">' +
        '<option value="user" ' + (gjl_data.gjl_role === 'user' ? 'selected' : '') + '>普通用户</option>' +
        '<option value="admin" ' + (gjl_data.gjl_role === 'admin' ? 'selected' : '') + '>管理员</option>' +
        '</select></div>' +
        '<div class="gjl_form_item"><label>状态</label><select id="gjl_u_status">' +
        '<option value="1" ' + (Number(gjl_data.gjl_status) === 1 ? 'selected' : '') + '>正常</option>' +
        '<option value="0" ' + (Number(gjl_data.gjl_status) === 0 ? 'selected' : '') + '>禁用</option>' +
        '</select></div></div>';
    } else {
      gjl_html = '<div class="gjl_form_grid">' +
        '<div class="gjl_form_item"><label>用户名</label><input id="gjl_u_username" placeholder="字母开头，3-20 位"></div>' +
        '<div class="gjl_form_item"><label>初始密码</label><input id="gjl_u_password" type="password" placeholder="6-24 位"></div>' +
        '<div class="gjl_form_item"><label>昵称</label><input id="gjl_u_nickname"></div>' +
        '<div class="gjl_form_item"><label>邮箱</label><input id="gjl_u_email"></div>' +
        '<div class="gjl_form_item gjl_full"><label>角色</label><select id="gjl_u_role">' +
        '<option value="user">普通用户</option><option value="admin">管理员</option></select></div></div>';
    }
    gjl_openModal(gjl_isEdit ? '编辑用户' : '新增用户', gjl_html, 'user',
      gjl_isEdit ? gjl_data.gjl_id : 0);
  }

  async function gjl_saveUser(gjl_id) {
    if (gjl_id) {
      var gjl_payload = {
        nickname: gjl_val('gjl_u_nickname'),
        email: gjl_val('gjl_u_email'),
        role: gjl_val('gjl_u_role'),
        status: Number(gjl_val('gjl_u_status'))
      };
      if (!gjl_payload.nickname) {
        window.gjl_toast('昵称不能为空', 'error');
        return;
      }
      await window.gjl_request('/admin/users/' + gjl_id, { method: 'PUT', body: gjl_payload });
      window.gjl_toast('用户已更新');
    } else {
      var gjl_create = {
        username: gjl_val('gjl_u_username'),
        password: gjl_val('gjl_u_password'),
        nickname: gjl_val('gjl_u_nickname'),
        email: gjl_val('gjl_u_email'),
        role: gjl_val('gjl_u_role')
      };
      if (!gjl_create.username || !gjl_create.password || !gjl_create.nickname) {
        window.gjl_toast('用户名、密码与昵称不能为空', 'error');
        return;
      }
      await window.gjl_request('/admin/users', { method: 'POST', body: gjl_create });
      window.gjl_toast('用户已新增');
    }
    gjl_closeModal();
    gjl_loadUsers();
  }

  async function gjl_deleteUser(gjl_id) {
    var gjl_user = gjl_admin.users.rows.find(function (gjl_row) {
      return gjl_row.gjl_id === gjl_id;
    });
    if (!window.confirm('确定删除用户「' + (gjl_user ? gjl_user.gjl_nickname : '') + '」吗？')) {
      return;
    }
    try {
      await window.gjl_request('/admin/users/' + gjl_id, { method: 'DELETE' });
      window.gjl_toast('用户已删除');
      gjl_loadUsers();
    } catch (gjl_err) {
      window.gjl_toast(gjl_err.message, 'error');
    }
  }

  /* ---------------- 表格事件 ---------------- */
  function gjl_bindTableEvents() {
    document.getElementById('gjl_song_tbody').addEventListener('click', function (gjl_event) {
      var gjl_edit = gjl_event.target.closest('[data-gjl_edit]');
      var gjl_del = gjl_event.target.closest('[data-gjl_del]');
      if (gjl_edit) {
        var gjl_song = gjl_admin.songs.rows.find(function (gjl_row) {
          return gjl_row.gjl_id === Number(gjl_edit.getAttribute('data-gjl_edit'));
        });
        if (gjl_song) {
          gjl_openSongModal(gjl_song).catch(function (gjl_err) {
            window.gjl_toast(gjl_err.message, 'error');
          });
        }
      }
      if (gjl_del) {
        gjl_deleteSong(Number(gjl_del.getAttribute('data-gjl_del')));
      }
    });

    document.getElementById('gjl_playlist_tbody').addEventListener('click', function (gjl_event) {
      var gjl_edit = gjl_event.target.closest('[data-gjl_edit]');
      var gjl_del = gjl_event.target.closest('[data-gjl_del]');
      if (gjl_edit) {
        var gjl_item = gjl_admin.playlists.rows.find(function (gjl_row) {
          return gjl_row.gjl_id === Number(gjl_edit.getAttribute('data-gjl_edit'));
        });
        if (gjl_item) {
          gjl_openPlaylistModal(gjl_item).catch(function (gjl_err) {
            window.gjl_toast(gjl_err.message, 'error');
          });
        }
      }
      if (gjl_del) {
        gjl_deletePlaylist(Number(gjl_del.getAttribute('data-gjl_del')));
      }
    });

    document.getElementById('gjl_user_tbody').addEventListener('click', function (gjl_event) {
      var gjl_edit = gjl_event.target.closest('[data-gjl_edit]');
      var gjl_del = gjl_event.target.closest('[data-gjl_del]');
      if (gjl_edit) {
        var gjl_user = gjl_admin.users.rows.find(function (gjl_row) {
          return gjl_row.gjl_id === Number(gjl_edit.getAttribute('data-gjl_edit'));
        });
        if (gjl_user) {
          gjl_openUserModal(gjl_user);
        }
      }
      if (gjl_del) {
        gjl_deleteUser(Number(gjl_del.getAttribute('data-gjl_del')));
      }
    });
  }

  /* ---------------- 弹窗 ---------------- */
  function gjl_openModal(gjl_title, gjl_bodyHtml, gjl_type, gjl_id) {
    gjl_admin.modal.type = gjl_type;
    gjl_admin.modal.id = gjl_id || 0;
    document.getElementById('gjl_modal_title').textContent = gjl_title;
    document.getElementById('gjl_modal_body').innerHTML = gjl_bodyHtml;
    document.getElementById('gjl_modal').classList.add('gjl_show');
    document.getElementById('gjl_modal').setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function gjl_closeModal() {
    document.getElementById('gjl_modal').classList.remove('gjl_show');
    document.getElementById('gjl_modal').setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    gjl_admin.modal = { type: '', id: 0 };
  }

  async function gjl_submitModal() {
    var gjl_type = gjl_admin.modal.type;
    var gjl_id = gjl_admin.modal.id;
    if (!gjl_type) {
      return;
    }
    var gjl_btn = document.getElementById('gjl_modal_save');
    gjl_btn.disabled = true;
    gjl_btn.textContent = '保存中…';
    try {
      if (gjl_type === 'song') {
        await gjl_saveSong(gjl_id);
      } else if (gjl_type === 'playlist') {
        await gjl_savePlaylist(gjl_id);
      } else if (gjl_type === 'user') {
        await gjl_saveUser(gjl_id);
      }
    } catch (gjl_err) {
      console.error('[gjl][后台] 保存失败：', gjl_err);
      window.gjl_toast(gjl_err.message, 'error');
    } finally {
      gjl_btn.disabled = false;
      gjl_btn.textContent = '保存';
    }
  }

  /* ---------------- 初始化 ---------------- */
  function gjl_bindEvents() {
    document.getElementById('gjl_sidebar_nav').addEventListener('click', function (gjl_event) {
      var gjl_btn = gjl_event.target.closest('[data-gjl_view]');
      if (gjl_btn) {
        gjl_switchView(gjl_btn.getAttribute('data-gjl_view'));
      }
    });

    document.getElementById('gjl_admin_refresh').addEventListener('click', function () {
      gjl_loadCurrent();
      if (gjl_admin.view === 'dashboard') {
        window.gjl_toast('数据已刷新');
      }
    });

    document.getElementById('gjl_admin_logout').addEventListener('click', async function () {
      if (!window.confirm('确定退出后台登录吗？')) {
        return;
      }
      try {
        await window.gjl_request('/user/logout', { method: 'POST' });
      } catch (gjl_err) {
        console.warn('[gjl][后台] 退出接口异常：', gjl_err.message);
      }
      window.gjl_clearAuth();
      location.href = 'login.html?redirect=admin.html';
    });

    document.getElementById('gjl_song_search_form').addEventListener('submit', function (gjl_event) {
      gjl_event.preventDefault();
      gjl_admin.songs.kw = gjl_val('gjl_song_kw');
      gjl_admin.songs.page = 1;
      gjl_loadSongs();
    });
    document.getElementById('gjl_playlist_search_form').addEventListener('submit', function (gjl_event) {
      gjl_event.preventDefault();
      gjl_admin.playlists.kw = gjl_val('gjl_playlist_kw');
      gjl_admin.playlists.page = 1;
      gjl_loadPlaylists();
    });
    document.getElementById('gjl_user_search_form').addEventListener('submit', function (gjl_event) {
      gjl_event.preventDefault();
      gjl_admin.users.kw = gjl_val('gjl_user_kw');
      gjl_admin.users.page = 1;
      gjl_loadUsers();
    });

    document.getElementById('gjl_song_add').addEventListener('click', function () {
      gjl_openSongModal(null).catch(function (gjl_err) {
        window.gjl_toast(gjl_err.message, 'error');
      });
    });
    document.getElementById('gjl_playlist_add').addEventListener('click', function () {
      gjl_openPlaylistModal(null).catch(function (gjl_err) {
        window.gjl_toast(gjl_err.message, 'error');
      });
    });
    document.getElementById('gjl_user_add').addEventListener('click', function () {
      gjl_openUserModal(null);
    });

    document.getElementById('gjl_modal_form').addEventListener('submit', function (gjl_event) {
      gjl_event.preventDefault();
      gjl_submitModal();
    });
    document.getElementById('gjl_modal_close').addEventListener('click', gjl_closeModal);
    document.getElementById('gjl_modal_cancel').addEventListener('click', gjl_closeModal);
    document.getElementById('gjl_modal').addEventListener('click', function (gjl_event) {
      if (gjl_event.target.id === 'gjl_modal') {
        gjl_closeModal();
      }
    });
    document.addEventListener('keydown', function (gjl_event) {
      if (gjl_event.key === 'Escape' && document.getElementById('gjl_modal').classList.contains('gjl_show')) {
        gjl_closeModal();
      }
    });

    window.addEventListener('resize', function () {
      if (gjl_admin.charts.category) {
        gjl_admin.charts.category.resize();
      }
      if (gjl_admin.charts.trend) {
        gjl_admin.charts.trend.resize();
      }
    });

    gjl_bindTableEvents();
  }

  async function gjl_init() {
    var gjl_token = window.gjl_getToken();
    if (!gjl_token) {
      location.replace('login.html?redirect=admin.html');
      return;
    }
    try {
      var gjl_data = await window.gjl_request('/user/profile');
      console.log('[gjl][后台] 当前用户：', gjl_data.user);
      if (!gjl_data.user || gjl_data.user.gjl_role !== 'admin') {
        gjl_showGate('当前账号「' + (gjl_data.user ? gjl_data.user.gjl_nickname : '') +
          '」不是管理员，无法访问后台管理。');
        return;
      }
      gjl_admin.user = gjl_data.user;
      document.getElementById('gjl_sidebar_name').textContent = gjl_data.user.gjl_nickname;
      document.getElementById('gjl_sidebar_avatar').textContent = gjl_initial(gjl_data.user.gjl_nickname);
      document.getElementById('gjl_sidebar_role').textContent =
        'ADMIN · ' + gjl_data.user.gjl_username;
      gjl_bindEvents();
      gjl_switchView('dashboard');
      window.gjl_toast('欢迎回来，' + gjl_data.user.gjl_nickname);
    } catch (gjl_err) {
      console.error('[gjl][后台] 鉴权失败：', gjl_err);
      gjl_showGate('后台鉴权失败：' + gjl_err.message);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', gjl_init);
  } else {
    gjl_init();
  }
})();
