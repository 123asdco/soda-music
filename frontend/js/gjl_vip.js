/**
 * 姓名：葛佳磊 | 学号：24001010612 |
 * 时间：2026-12-10 | 大模型：DeepSeek-V4.1-Flash
 *
 * 会员页：VIP/SVIP 切换、套餐选择、支付方式、限时倒计时、开通按钮
 */
(function () {
  'use strict';

  var gjl_state = {
    plan: 'svip',
    price: '1元开通',
    pay: 'douyin'
  };

  function gjl_bindTabs() {
    var gjl_box = document.getElementById('gjl_vip_tabs');
    if (!gjl_box) {
      return;
    }
    gjl_box.addEventListener('click', function (gjl_event) {
      var gjl_btn = gjl_event.target.closest('.gjl_vip_tab');
      if (!gjl_btn || gjl_btn.classList.contains('gjl_active')) {
        return;
      }
      gjl_box.querySelectorAll('.gjl_vip_tab').forEach(function (gjl_tab) {
        gjl_tab.classList.remove('gjl_active');
      });
      gjl_btn.classList.add('gjl_active');
      gjl_state.plan = gjl_btn.getAttribute('data-gjl_plan');
      console.log('[gjl][会员] 切换套餐：', gjl_state.plan);
    });
  }

  function gjl_bindCards() {
    var gjl_box = document.getElementById('gjl_vip_cards');
    var gjl_buy = document.getElementById('gjl_vip_buy');
    if (!gjl_box || !gjl_buy) {
      return;
    }
    gjl_box.addEventListener('click', function (gjl_event) {
      var gjl_card = gjl_event.target.closest('.gjl_vip_card');
      if (!gjl_card || gjl_card.classList.contains('gjl_active')) {
        return;
      }
      gjl_box.querySelectorAll('.gjl_vip_card').forEach(function (gjl_item) {
        gjl_item.classList.remove('gjl_active');
      });
      gjl_card.classList.add('gjl_active');
      gjl_state.price = gjl_card.getAttribute('data-gjl_price') || '1元开通';
      gjl_buy.textContent = gjl_state.price;
      console.log('[gjl][会员] 选择套餐：', gjl_state.price);
    });
  }

  function gjl_bindPay() {
    var gjl_box = document.getElementById('gjl_vip_pay');
    if (!gjl_box) {
      return;
    }
    gjl_box.addEventListener('click', function (gjl_event) {
      var gjl_row = gjl_event.target.closest('.gjl_vip_pay_row');
      if (!gjl_row) {
        return;
      }
      gjl_box.querySelectorAll('.gjl_vip_pay_row').forEach(function (gjl_item) {
        gjl_item.classList.remove('gjl_active');
      });
      gjl_row.classList.add('gjl_active');
      gjl_state.pay = gjl_row.getAttribute('data-gjl_pay');
    });
  }

  function gjl_bindBuy() {
    var gjl_buy = document.getElementById('gjl_vip_buy');
    if (!gjl_buy) {
      return;
    }
    gjl_buy.addEventListener('click', function () {
      if (!gjl_getToken()) {
        gjl_toast('登录后即可开通会员');
        return;
      }
      gjl_toast('开通成功：' + gjl_state.price.replace('开通', '') + '（演示）');
      console.log('[gjl][会员] 点击开通：', gjl_state.plan, gjl_state.price, gjl_state.pay);
    });
  }

  function gjl_startTimer() {
    var gjl_el = document.getElementById('gjl_vip_timer');
    if (!gjl_el) {
      return;
    }
    var gjl_left = 9 * 60 + 56;
    setInterval(function () {
      if (gjl_left <= 0) {
        gjl_el.textContent = '限时 已结束';
        return;
      }
      gjl_left -= 1;
      var gjl_m = String(Math.floor(gjl_left / 60)).padStart(2, '0');
      var gjl_s = String(gjl_left % 60).padStart(2, '0');
      gjl_el.textContent = '限时 ' + gjl_m + ':' + gjl_s;
    }, 1000);
  }

  function gjl_init() {
    gjl_bindTabs();
    gjl_bindCards();
    gjl_bindPay();
    gjl_bindBuy();
    gjl_startTimer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', gjl_init);
  } else {
    gjl_init();
  }
})();
