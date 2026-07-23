(function () {
  "use strict";

  // data-set-status 버튼으로 같은 행이나 패널의 관리자 상태 배지를 갱신한다.
  document.addEventListener("click", function (event) {
    const status = event.target.closest("[data-set-status]");
    if (!status) return;
    const scope = status.closest("tr") || status.closest(".panel");
    const badge = scope && scope.querySelector("[data-status-badge]");
    if (badge) { badge.textContent = status.dataset.setStatus; badge.className = "badge badge--info"; }
    window.alert("목업 상태가 ‘" + status.dataset.setStatus + "’(으)로 변경되었습니다.");
  });
})();
