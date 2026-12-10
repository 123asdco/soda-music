/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 首页：模式探索发现流、活动中心轮播、Canvas 粒子、分类 tab、热歌榜
 */
(function () {
  'use strict';

  var gjl_state = {
    categoryId: 0,
    categories: [],
    heroIndex: 0,
    activityReady: false
  };

  /* ---------------- 轮播 ---------------- */
  function gjl_initHero() {
    var gjl_track = document.getElementById('gjl_hero_track');
    var gjl_dots = document.getElementById('gjl_hero_dots');
    if (!gjl_track || !gjl_dots) {
      return;
    }
    var gjl_slides = gjl_track.children.length;
    var gjl_dotList = Array.prototype.slice.call(gjl_dots.children);
    var gjl_timer = null;

    function gjl_go(gjl_index) {
      gjl_state.heroIndex = (gjl_index + gjl_slides) % gjl_slides;
      gjl_track.style.transform = 'translateX(-' + (gjl_state.heroIndex * 100) + '%)';
      gjl_dotList.forEach(function (gjl_dot, gjl_i) {
        gjl_dot.classList.toggle('gjl_active', gjl_i === gjl_state.heroIndex);
      });
    }

    function gjl_start() {
      gjl_stop();
      gjl_timer = setInterval(function () {
        gjl_go(gjl_state.heroIndex + 1);
      }, 4200);
    }

    function gjl_stop() {
      if (gjl_timer) {
        clearInterval(gjl_timer);
        gjl_timer = null;
      }
    }

    gjl_dotList.forEach(function (gjl_dot, gjl_i) {
      gjl_dot.addEventListener('click', function () {
        gjl_go(gjl_i);
        gjl_start();
      });
    });

    var gjl_startX = 0;
    gjl_track.addEventListener('pointerdown', function (gjl_event) {
      gjl_startX = gjl_event.clientX;
      gjl_stop();
    });
    gjl_track.addEventListener('pointerup', function (gjl_event) {
      var gjl_diff = gjl_event.clientX - gjl_startX;
      if (Math.abs(gjl_diff) > 42) {
        gjl_go(gjl_state.heroIndex + (gjl_diff < 0 ? 1 : -1));
      }
      gjl_start();
    });
    gjl_track.addEventListener('mouseenter', gjl_stop);
    gjl_track.addEventListener('mouseleave', gjl_start);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        gjl_stop();
      } else {
        gjl_start();
      }
    });

    gjl_go(0);
    gjl_start();
  }

  /* ---------------- Canvas 粒子 ---------------- */
  function gjl_initCanvas() {
    var gjl_canvas = document.getElementById('gjl_canvas');
    if (!gjl_canvas) {
      return;
    }
    var gjl_ctx = gjl_canvas.getContext('2d');
    var gjl_hero = document.getElementById('gjl_hero');
    var gjl_dpr = Math.min(window.devicePixelRatio || 1, 2);
    var gjl_particles = [];
    var gjl_width = 0;
    var gjl_height = 0;
    var gjl_raf = null;

    function gjl_resize() {
      gjl_width = gjl_hero.clientWidth;
      gjl_height = gjl_hero.clientHeight;
      gjl_canvas.width = Math.floor(gjl_width * gjl_dpr);
      gjl_canvas.height = Math.floor(gjl_height * gjl_dpr);
      gjl_ctx.setTransform(gjl_dpr, 0, 0, gjl_dpr, 0, 0);
    }

    function gjl_createParticles() {
      gjl_particles = [];
      var gjl_total = Math.round(gjl_width / 16);
      for (var gjl_i = 0; gjl_i < gjl_total; gjl_i++) {
        gjl_particles.push({
          x: Math.random() * gjl_width,
          y: Math.random() * gjl_height,
          r: 1 + Math.random() * 2.6,
          vx: (Math.random() - 0.5) * 0.26,
          vy: -0.12 - Math.random() * 0.32,
          alpha: 0.16 + Math.random() * 0.5,
          color: Math.random() > 0.55 ? '204,255,0' : '94,234,212'
        });
      }
    }

    function gjl_draw() {
      gjl_ctx.clearRect(0, 0, gjl_width, gjl_height);
      gjl_particles.forEach(function (gjl_p) {
        gjl_p.x += gjl_p.vx;
        gjl_p.y += gjl_p.vy;
        if (gjl_p.y < -10) {
          gjl_p.y = gjl_height + 10;
          gjl_p.x = Math.random() * gjl_width;
        }
        if (gjl_p.x < -10) {
          gjl_p.x = gjl_width + 10;
        }
        if (gjl_p.x > gjl_width + 10) {
          gjl_p.x = -10;
        }
        gjl_ctx.beginPath();
        gjl_ctx.arc(gjl_p.x, gjl_p.y, gjl_p.r, 0, Math.PI * 2);
        gjl_ctx.fillStyle = 'rgba(' + gjl_p.color + ',' + gjl_p.alpha + ')';
        gjl_ctx.fill();
      });
      gjl_raf = requestAnimationFrame(gjl_draw);
    }

    function gjl_startCanvas() {
      gjl_resize();
      gjl_createParticles();
      if (gjl_raf) {
        cancelAnimationFrame(gjl_raf);
      }
      gjl_draw();
    }

    gjl_startCanvas();
    window.addEventListener('resize', function () {
      gjl_startCanvas();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (gjl_raf) {
          cancelAnimationFrame(gjl_raf);
          gjl_raf = null;
        }
      } else if (!gjl_raf) {
        gjl_draw();
      }
    });
  }

  /* ---------------- 分类 ---------------- */
  async function gjl_loadCategories() {
    var gjl_box = document.getElementById('gjl_category_tabs');
    try {
      var gjl_rows = await gjl_request('/categories');
      gjl_state.categories = gjl_rows.filter(function (gjl_item) {
        return gjl_item.gjl_name !== '推荐';
      });
      console.log('[gjl][首页] 分类数据：', gjl_rows);
      var gjl_html = '<button type="button" class="gjl_chip gjl_active" data-gjl_cid="0">全部</button>';
      gjl_state.categories.forEach(function (gjl_item) {
        gjl_html += '<button type="button" class="gjl_chip" data-gjl_cid="' +
          gjl_item.gjl_id + '">' + gjl_escape(gjl_item.gjl_name) + '</button>';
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
        gjl_loadHot();
      });
    } catch (gjl_err) {
      console.error('[gjl][首页] 分类加载失败：', gjl_err);
      gjl_box.innerHTML = '<button type="button" class="gjl_chip gjl_active">全部</button>';
    }
  }

  function gjl_songRowHtml(gjl_song, gjl_index) {
    return '<a class="gjl_song_row" href="detail.html?id=' + gjl_song.gjl_id + '">' +
      '<span class="gjl_song_rank ' + (gjl_index < 3 ? 'gjl_top' : '') + '">' +
      String(gjl_index + 1).padStart(2, '0') + '</span>' +
      '<img class="gjl_song_cover" src="' + gjl_escape(gjl_song.gjl_cover) + '" alt="' +
      gjl_escape(gjl_song.gjl_title) + ' 封面" loading="lazy">' +
      '<span class="gjl_song_info">' +
      '<span class="gjl_song_title">' + gjl_escape(gjl_song.gjl_title) + '</span>' +
      '<span class="gjl_song_meta">' + gjl_escape(gjl_song.gjl_artist) +
      ' · ' + gjl_escape(gjl_song.gjl_category_name || '音乐') +
      ' · ' + gjl_formatPlays(gjl_song.gjl_plays) + ' 次播放</span>' +
      '</span>' +
      '<span class="gjl_song_side">' +
      '<span class="gjl_song_duration">' + gjl_formatDuration(gjl_song.gjl_duration) + '</span>' +
      '</span></a>';
  }

  async function gjl_loadHot() {
    var gjl_box = document.getElementById('gjl_hot_list');
    try {
      var gjl_data;
      if (gjl_state.categoryId) {
        gjl_data = await gjl_request('/songs?categoryId=' + gjl_state.categoryId + '&size=6');
        gjl_data = gjl_data.list;
      } else {
        gjl_data = await gjl_request('/songs/hot?limit=6');
      }
      console.log('[gjl][首页] 热歌数据：', gjl_data);
      if (!gjl_data || gjl_data.length === 0) {
        gjl_box.innerHTML = '<div class="gjl_empty"><div class="gjl_empty_title">这个分类还没有歌曲</div>' +
          '<div class="gjl_empty_desc">换个分类看看吧</div></div>';
        return;
      }
      gjl_box.innerHTML = gjl_data.map(gjl_songRowHtml).join('');
    } catch (gjl_err) {
      console.error('[gjl][首页] 热歌加载失败：', gjl_err);
      gjl_box.innerHTML = '<div class="gjl_empty"><div class="gjl_empty_title">歌曲加载失败</div>' +
        '<div class="gjl_empty_desc">' + gjl_escape(gjl_err.message) + '</div></div>';
    }
  }

  /* ---------------- 发现流（模式探索） ---------------- */
  function gjl_feedCardHtml(gjl_item, gjl_index) {
    var gjl_tag = String(gjl_item.gjl_tags || '').split(',')[0];
    var gjl_chip = (gjl_index === 2 || gjl_index === 6) && gjl_tag
      ? '<span class="gjl_feed_chip">' + gjl_escape(gjl_tag) + '</span>'
      : '';
    var gjl_head;
    if (gjl_index % 2 === 0) {
      gjl_head = '<span class="gjl_feed_title">' + gjl_escape(gjl_item.gjl_title) + '</span>';
    } else {
      gjl_head = '<span class="gjl_feed_user">' +
        '<img class="gjl_feed_avatar" src="' + gjl_escape(gjl_item.gjl_cover) + '" alt="" loading="lazy">' +
        '<em class="gjl_feed_name">' + gjl_escape(gjl_item.gjl_title) + '</em></span>';
    }
    return '<a class="gjl_feed_card" href="list.html?playlist=' + gjl_item.gjl_id + '">' +
      '<img class="gjl_feed_img" src="' + gjl_escape(gjl_item.gjl_cover) + '" alt="' +
      gjl_escape(gjl_item.gjl_title) + '" loading="lazy">' +
      '<span class="gjl_feed_shade"></span>' +
      gjl_chip +
      '<span class="gjl_feed_info">' +
      gjl_head +
      '<span class="gjl_feed_sub">' + gjl_escape(gjl_item.gjl_subtitle || '为你精选的歌单') + '</span>' +
      '</span></a>';
  }

  async function gjl_loadFeed() {
    var gjl_box = document.getElementById('gjl_feed');
    if (!gjl_box) {
      return;
    }
    try {
      var gjl_data = await gjl_request('/playlists?size=10');
      console.log('[gjl][首页] 发现流数据：', gjl_data);
      if (!gjl_data.list || gjl_data.list.length === 0) {
        gjl_box.innerHTML = '<div class="gjl_empty"><div class="gjl_empty_title">暂无推荐内容</div></div>';
        return;
      }
      gjl_box.innerHTML = gjl_data.list.map(gjl_feedCardHtml).join('');
    } catch (gjl_err) {
      console.error('[gjl][首页] 发现流加载失败：', gjl_err);
      gjl_box.innerHTML = '<div class="gjl_empty"><div class="gjl_empty_title">内容加载失败</div>' +
        '<div class="gjl_empty_desc">' + gjl_escape(gjl_err.message) + '</div></div>';
    }
  }

  /* ---------------- 顶部 tab（模式探索 / 活动中心） ---------------- */
  function gjl_bindTabs() {
    var gjl_tabs = Array.prototype.slice.call(document.querySelectorAll('.gjl_disc_tab'));
    var gjl_explore = document.getElementById('gjl_panel_explore');
    var gjl_activity = document.getElementById('gjl_panel_activity');
    if (!gjl_tabs.length || !gjl_explore || !gjl_activity) {
      return;
    }
    gjl_tabs.forEach(function (gjl_btn) {
      gjl_btn.addEventListener('click', function () {
        if (gjl_btn.classList.contains('gjl_active')) {
          return;
        }
        var gjl_name = gjl_btn.getAttribute('data-gjl_panel');
        gjl_tabs.forEach(function (gjl_t) {
          gjl_t.classList.toggle('gjl_active', gjl_t === gjl_btn);
        });
        gjl_explore.hidden = gjl_name !== 'explore';
        gjl_activity.hidden = gjl_name !== 'activity';
        if (gjl_name === 'activity' && !gjl_state.activityReady) {
          gjl_state.activityReady = true;
          gjl_loadCategories();
          gjl_loadHot();
          window.requestAnimationFrame(function () {
            gjl_initHero();
            gjl_initCanvas();
          });
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  function gjl_init() {
    gjl_loadFeed();
    gjl_bindTabs();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', gjl_init);
  } else {
    gjl_init();
  }
})();
