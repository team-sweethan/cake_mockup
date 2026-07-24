(function () {
  "use strict";

  // 알림 화면의 읽지 않은 표시를 모두 제거한다.
  document.addEventListener("click", function (event) {
    const readAll = event.target.closest("[data-read-all]");
    if (!readAll) return;
    document.querySelectorAll(".notification-item").forEach(function (item) {
      item.classList.remove("is-unread");
      const dot = item.querySelector(".notification-dot");
      if (dot) dot.remove();
    });
    readAll.textContent = "모두 읽음";
    readAll.disabled = true;
  });

  document.addEventListener("DOMContentLoaded", function () {
    // 고객용 실시간 토스트 알림 팝업 기능
    function showCustomerToast(message, linkUrl) {
      let container = document.querySelector(".toast-container");
      if (!container) {
        container = document.createElement("div");
        container.className = "toast-container";
        document.body.appendChild(container);
      }

      const toast = document.createElement("div");
      toast.className = "toast-item";
      toast.innerHTML = '<span>' + message + '</span><span style="font-size:11px; opacity:0.8;">[이동 ➔]</span>';

      if (linkUrl) {
        toast.addEventListener("click", function () {
          location.href = linkUrl;
        });
      }

      container.appendChild(toast);
      setTimeout(function () { toast.classList.add("is-show"); }, 50);

      setTimeout(function () {
        toast.classList.remove("is-show");
        setTimeout(function () { toast.remove(); }, 400);
      }, 4000);
    }

    // 고객 페이지 접속 1.2초 후 토스트 알림 목업을 자동 시연한다.
    setTimeout(function () {
      showCustomerToast("✅ [주문 접수] 레터링 케이크 주문이 정상적으로 접수되었습니다.", "/customer/order-detail.html");
    }, 1200);
  });
})();
