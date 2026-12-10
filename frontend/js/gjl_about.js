/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 *
 * 关于页：真实数据统计、FAQ 手风琴、返回顶部
 */
(function () {
  'use strict';

  function gjl_countUp(gjl_el, gjl_target) {
    var gjl_start = performance.now();
    var gjl_duration = 900;
    function gjl_step(gjl_now) {
      var gjl_ratio = Math.min(1, (gjl_now - gjl_start) / gjl_duration);
      var gjl_eased = 1 - Math.pow(1 - gjl_ratio, 3);
      gjl_el.textContent = Math.round(gjl_target * gjl_eased);
      if (gjl_ratio < 1) {
        requestAnimationFrame(gjl_step);
      }
    }
    requestAnimationFrame(gjl_step);
  }

  async function gjl_loadStats() {
    try {
      var gjl_results = await Promise.all([
        gjl_request('/songs?page=1&size=1'),
        gjl_request('/playlists?page=1&size=1'),
        gjl_request('/categories')
      ]);
      console.log('[gjl][关于页] 统计数据：', gjl_results);
      gjl_countUp(document.getElementById('gjl_about_songs'), gjl_results[0].total);
      gjl_countUp(document.getElementById('gjl_about_playlists'), gjl_results[1].total);
      gjl_countUp(document.getElementById('gjl_about_categories'), gjl_results[2].length);
    } catch (gjl_err) {
      console.error('[gjl][关于页] 统计加载失败：', gjl_err);
      document.getElementById('gjl_about_songs').textContent = '--';
      document.getElementById('gjl_about_playlists').textContent = '--';
      document.getElementById('gjl_about_categories').textContent = '--';
    }
  }

  function gjl_initAccordion() {
    var gjl_items = Array.prototype.slice.call(document.querySelectorAll('.gjl_accordion_item'));
    gjl_items.forEach(function (gjl_item) {
      var gjl_head = gjl_item.querySelector('.gjl_accordion_head');
      gjl_head.addEventListener('click', function () {
        var gjl_wasOpen = gjl_item.classList.contains('gjl_open');
        gjl_items.forEach(function (gjl_other) {
          gjl_other.classList.remove('gjl_open');
        });
        if (!gjl_wasOpen) {
          gjl_item.classList.add('gjl_open');
        }
      });
    });
  }

  function gjl_initBackTop() {
    var gjl_btn = document.getElementById('gjl_backtop');
    var gjl_onScroll = function () {
      gjl_btn.classList.toggle('gjl_show', window.scrollY > 320);
    };
    window.addEventListener('scroll', gjl_onScroll, { passive: true });
    gjl_btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    gjl_onScroll();
  }

  function gjl_init() {
    gjl_loadStats();
    gjl_initAccordion();
    gjl_initBackTop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', gjl_init);
  } else {
    gjl_init();
  }
})();
