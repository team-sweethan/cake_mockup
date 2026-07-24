(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    function showAdminToast(message, linkUrl) {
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

    // 관리자 페이지 접속 1.2초 후 토스트 알림 목업을 자동 시연한다.
    setTimeout(function () {
      showAdminToast("💳 [결제 완료] ORD-001 주문의 결제가 완료되었습니다.", "/admin/chats.html");
    }, 1200);
  });
})();
