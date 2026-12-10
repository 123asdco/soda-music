/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 歌曲详情页：URL 传参、播放进度、歌词滚动、收藏、相关推荐
 */
(function () {
  'use strict';

  var gjl_state = {
    id: Number(gjl_query('id')) || 0,
    song: null,
    isFav: false,
    playing: false,
    elapsed: 0,
    timer: null
  };

  function gjl_showError(gjl_msg) {
    document.getElementById('gjl_detail_main').innerHTML =
      '<div class="gjl_empty" style="padding-top:80px">' + gjl_icon('music') +
      '<div class="gjl_empty_title">歌曲加载失败</div>' +
      '<div class="gjl_empty_desc">' + gjl_escape(gjl_msg) + '</div>' +
      '<a class="gjl_btn gjl_btn_primary" style="margin-top:16px" href="index.html">回到首页</a></div>';
  }

  function gjl_relatedHtml(gjl_item) {
    return '<a class="gjl_song_row" href="detail.html?id=' + gjl_item.gjl_id + '">' +
      '<img class="gjl_song_cover" src="' + gjl_escape(gjl_item.gjl_cover) + '" alt="' +
      gjl_escape(gjl_item.gjl_title) + ' 封面" loading="lazy">' +
      '<span class="gjl_song_info">' +
      '<span class="gjl_song_title">' + gjl_escape(gjl_item.gjl_title) + '</span>' +
      '<span class="gjl_song_meta">' + gjl_escape(gjl_item.gjl_artist) +
      ' · ' + gjl_escape(gjl_item.gjl_category_name || '音乐') + '</span></span>' +
      '<span class="gjl_song_side"><span class="gjl_song_duration">' +
      gjl_formatDuration(gjl_item.gjl_duration) + '</span></span></a>';
  }

  function gjl_render(gjl_song, gjl_related) {
    var gjl_lyricLines = String(gjl_song.gjl_lyric || '').split('\n').filter(function (gjl_line) {
      return gjl_line.trim();
    });
    var gjl_lyricHtml = gjl_lyricLines.length
      ? gjl_lyricLines.map(function (gjl_line, gjl_i) {
        return '<p class="gjl_lyric_line" data-gjl_line="' + gjl_i + '">' + gjl_escape(gjl_line) + '</p>';
      }).join('')
      : '<p class="gjl_lyric_line gjl_active">纯音乐，请欣赏</p>';
    var gjl_firstLine = gjl_lyricLines.length ? gjl_lyricLines[0] : '纯音乐，请欣赏';

    document.getElementById('gjl_detail_main').innerHTML =
      '<section class="gjl_ply_comment">' +
      '<div class="gjl_ply_comment_head">' +
      '<span class="gjl_ply_avatar"><img src="' + gjl_escape(gjl_song.gjl_cover) + '" alt=""></span>' +
      '<span class="gjl_ply_user">' + gjl_escape(gjl_song.gjl_artist) + '</span>' +
      '<span class="gjl_ply_like">' + gjl_icon('heart') + gjl_formatPlays(gjl_song.gjl_plays) + '</span>' +
      '</div>' +
      '<p class="gjl_ply_text">' + gjl_escape(gjl_song.gjl_description || '这首歌还没有热评，来留下第一条吧。') + '</p>' +
      '<div class="gjl_ply_reply">查看 6 条回复 <span class="gjl_ply_arrow">›</span></div>' +
      '<div class="gjl_ply_dots"><i class="gjl_active"></i><i></i></div>' +
      '</section>' +
      '<p class="gjl_ply_album">专辑：' + gjl_escape(gjl_song.gjl_album || '单曲') + '</p>' +
      '<p class="gjl_ply_lyric" id="gjl_now_lyric">' + gjl_escape(gjl_firstLine) + '</p>' +
      '<section class="gjl_ply_song">' +
      '<div class="gjl_ply_title_row">' +
      '<h1 class="gjl_ply_title">' + gjl_escape(gjl_song.gjl_title) + '</h1>' +
      '<span class="gjl_ply_tag">限免</span><span class="gjl_ply_tag">标准</span><span class="gjl_ply_tag">音效</span>' +
      '</div>' +
      '<div class="gjl_ply_artist_row">' +
      '<span class="gjl_ply_artist">' + gjl_escape(gjl_song.gjl_artist) + '</span>' +
      '<button class="gjl_ply_follow" id="gjl_follow_btn" type="button">关注</button>' +
      '</div>' +
      '<div class="gjl_ply_stats">' +
      '<button class="gjl_ply_stat" id="gjl_fav_btn" type="button" aria-label="收藏"></button>' +
      '<button class="gjl_ply_stat" type="button" id="gjl_comment_btn">' + gjl_icon('comment') + '<span>2749</span></button>' +
      '<button class="gjl_ply_stat" type="button" id="gjl_share_btn">' + gjl_icon('send') + '<span>1.2万</span></button>' +
      '<button class="gjl_ply_free" id="gjl_free_btn" type="button">免费听</button>' +
      '<button class="gjl_ply_more" type="button" id="gjl_more_btn" aria-label="更多">' + gjl_icon('menu') + '</button>' +
      '</div>' +
      '</section>' +
      '<section class="gjl_ply_progress">' +
      '<div class="gjl_progress_track" id="gjl_progress_track">' +
      '<div class="gjl_progress_fill" id="gjl_progress_fill"></div>' +
      '<span class="gjl_progress_dot" id="gjl_progress_dot"></span></div>' +
      '<div class="gjl_ply_meta_row"><span id="gjl_time_now">0:00</span>' +
      '<span class="gjl_time_divider">/</span>' +
      '<span id="gjl_time_total">' + gjl_formatDuration(gjl_song.gjl_duration) + '</span>' +
      '<span class="gjl_ply_promo">本次免费听，开会员听整月 <span class="gjl_ply_arrow">›</span></span></div>' +
      '</section>' +
      '<section class="gjl_section gjl_ply_lyric_section">' +
      '<div class="gjl_section_head"><h2 class="gjl_section_title">歌词<small>LYRICS</small></h2>' +
      '<span class="gjl_section_more">' + gjl_icon('music') + '</span></div>' +
      '<div class="gjl_lyric_card" id="gjl_lyric_card">' + gjl_lyricHtml + '</div></section>' +
      '<section class="gjl_section">' +
      '<div class="gjl_section_head"><h2 class="gjl_section_title">相关推荐<small>因为你也喜欢</small></h2>' +
      '<a href="list.html?categoryId=' + (gjl_song.gjl_category_id || '') +
      '" class="gjl_section_more">更多' + gjl_icon('chevron-right') + '</a></div>' +
      '<div class="gjl_song_list" id="gjl_related_list">' +
      (gjl_related.length ? gjl_related.map(gjl_relatedHtml).join('') :
        '<div class="gjl_empty"><div class="gjl_empty_desc">暂无相关推荐</div></div>') +
      '</div></section>';

    document.title = gjl_song.gjl_title + ' - ' + gjl_song.gjl_artist + ' · 汽水音乐';
    gjl_bindActions();
    gjl_updateProgress();
  }

  function gjl_updatePlayUi() {
    var gjl_btn = document.getElementById('gjl_play_btn');
    if (!gjl_btn) {
      return;
    }
    gjl_btn.innerHTML = gjl_icon(gjl_state.playing ? 'pause' : 'play');
    gjl_btn.classList.toggle('gjl_on', gjl_state.playing);
  }

  function gjl_updateProgress() {
    var gjl_song = gjl_state.song;
    var gjl_fill = document.getElementById('gjl_progress_fill');
    var gjl_now = document.getElementById('gjl_time_now');
    if (!gjl_fill || !gjl_song) {
      return;
    }
    var gjl_duration = Math.max(1, gjl_song.gjl_duration || 200);
    var gjl_percent = Math.min(100, (gjl_state.elapsed / gjl_duration) * 100);
    gjl_fill.style.width = gjl_percent + '%';
    if (gjl_now) {
      gjl_now.textContent = gjl_formatDuration(gjl_state.elapsed);
    }
    var gjl_dot = document.getElementById('gjl_progress_dot');
    if (gjl_dot) {
      gjl_dot.style.left = gjl_percent + '%';
    }

    var gjl_lines = document.querySelectorAll('.gjl_lyric_line');
    if (gjl_lines.length) {
      var gjl_index = Math.min(gjl_lines.length - 1, Math.floor(gjl_percent / 100 * gjl_lines.length));
      gjl_lines.forEach(function (gjl_line, gjl_i) {
        gjl_line.classList.toggle('gjl_active', gjl_i === gjl_index);
      });
      var gjl_nowLyric = document.getElementById('gjl_now_lyric');
      if (gjl_nowLyric) {
        gjl_nowLyric.textContent = gjl_lines[gjl_index].textContent;
      }
      var gjl_card = document.getElementById('gjl_lyric_card');
      if (gjl_state.playing && gjl_card) {
        var gjl_target = gjl_lines[gjl_index];
        gjl_card.scrollTop = gjl_target.offsetTop - gjl_card.clientHeight / 2 + gjl_target.offsetHeight / 2;
      }
    }
  }

  function gjl_stopPlay() {
    gjl_state.playing = false;
    if (gjl_state.timer) {
      clearInterval(gjl_state.timer);
      gjl_state.timer = null;
    }
    gjl_updatePlayUi();
  }

  function gjl_togglePlay() {
    if (!gjl_state.song) {
      return;
    }
    var gjl_duration = Math.max(1, gjl_state.song.gjl_duration || 200);
    if (gjl_state.playing) {
      gjl_stopPlay();
      return;
    }
    if (gjl_state.elapsed >= gjl_duration) {
      gjl_state.elapsed = 0;
    }
    gjl_state.playing = true;
    gjl_updatePlayUi();
    gjl_state.timer = setInterval(function () {
      gjl_state.elapsed = Math.min(gjl_duration, gjl_state.elapsed + 4);
      gjl_updateProgress();
      if (gjl_state.elapsed >= gjl_duration) {
        gjl_stopPlay();
      }
    }, 1000);
  }

  function gjl_setFavUi() {
    var gjl_btn = document.getElementById('gjl_fav_btn');
    if (!gjl_btn || !gjl_state.song) {
      return;
    }
    gjl_btn.classList.toggle('gjl_active', gjl_state.isFav);
    gjl_btn.innerHTML = gjl_icon(gjl_state.isFav ? 'heart-fill' : 'heart') +
      '<span id="gjl_fav_text">' + gjl_formatPlays(gjl_state.song.gjl_plays) + '</span>';
  }

  async function gjl_toggleFav() {
    if (!gjl_getToken()) {
      gjl_toast('请先登录再收藏', 'error');
      setTimeout(function () {
        gjl_redirectToLogin();
      }, 600);
      return;
    }
    try {
      if (gjl_state.isFav) {
        await gjl_request('/favorites/' + gjl_state.id, { method: 'DELETE' });
        gjl_state.isFav = false;
        gjl_toast('已取消收藏');
      } else {
        await gjl_request('/favorites', { method: 'POST', body: { songId: gjl_state.id } });
        gjl_state.isFav = true;
        gjl_toast('已加入我的收藏');
      }
      gjl_setFavUi();
    } catch (gjl_err) {
      console.error('[gjl][详情页] 收藏失败：', gjl_err);
      gjl_toast(gjl_err.message, 'error');
    }
  }

  function gjl_bindActions() {
    document.getElementById('gjl_play_btn').addEventListener('click', gjl_togglePlay);
    document.getElementById('gjl_fav_btn').addEventListener('click', gjl_toggleFav);
    gjl_setFavUi();

    var gjl_follow = document.getElementById('gjl_follow_btn');
    if (gjl_follow) {
      gjl_follow.addEventListener('click', function () {
        var gjl_on = gjl_follow.classList.toggle('gjl_on');
        gjl_follow.textContent = gjl_on ? '已关注' : '关注';
        gjl_toast(gjl_on ? '已关注歌手' : '已取消关注');
      });
    }

    var gjl_share = document.getElementById('gjl_share_btn');
    if (gjl_share) {
      gjl_share.addEventListener('click', function () {
        gjl_toast('分享链接已复制');
      });
    }

    var gjl_free = document.getElementById('gjl_free_btn');
    if (gjl_free) {
      gjl_free.addEventListener('click', function () {
        gjl_toast('已开启免费听');
      });
    }

    var gjl_more = document.getElementById('gjl_more_btn');
    if (gjl_more) {
      gjl_more.addEventListener('click', function () {
        gjl_toast('更多功能开发中');
      });
    }

    var gjl_comment = document.getElementById('gjl_comment_btn');
    if (gjl_comment) {
      gjl_comment.addEventListener('click', function () {
        gjl_toast('评论功能开发中');
      });
    }

    var gjl_track = document.getElementById('gjl_progress_track');
    if (gjl_track) {
      gjl_track.addEventListener('click', function (gjl_event) {
        if (!gjl_state.song) {
          return;
        }
        var gjl_rect = gjl_track.getBoundingClientRect();
        var gjl_ratio = Math.min(1, Math.max(0, (gjl_event.clientX - gjl_rect.left) / gjl_rect.width));
        gjl_state.elapsed = Math.round(gjl_ratio * (gjl_state.song.gjl_duration || 200));
        gjl_updateProgress();
      });
    }
  }

  async function gjl_checkFav() {
    if (!gjl_getToken()) {
      return;
    }
    try {
      var gjl_data = await gjl_request('/favorites?size=50');
      gjl_state.isFav = gjl_data.list.some(function (gjl_item) {
        return gjl_item.gjl_id === gjl_state.id;
      });
      gjl_setFavUi();
    } catch (gjl_err) {
      console.warn('[gjl][详情页] 收藏状态检查失败：', gjl_err.message);
    }
  }

  async function gjl_init() {
    document.getElementById('gjl_back_btn').addEventListener('click', function () {
      if (history.length > 1) {
        history.back();
      } else {
        location.href = 'index.html';
      }
    });

    if (!gjl_state.id) {
      gjl_showError('缺少歌曲 id 参数');
      return;
    }

    try {
      var gjl_song = await gjl_request('/songs/' + gjl_state.id);
      gjl_state.song = gjl_song;
      console.log('[gjl][详情页] 歌曲详情：', gjl_song);
      var gjl_related = [];
      try {
        gjl_related = await gjl_request('/songs/' + gjl_state.id + '/related?limit=3');
        console.log('[gjl][详情页] 相关推荐：', gjl_related);
      } catch (gjl_err) {
        console.warn('[gjl][详情页] 相关推荐失败：', gjl_err.message);
      }
      gjl_render(gjl_song, gjl_related || []);
      gjl_checkFav();
    } catch (gjl_err) {
      console.error('[gjl][详情页] 加载失败：', gjl_err);
      gjl_showError(gjl_err.message);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', gjl_init);
  } else {
    gjl_init();
  }
})();
