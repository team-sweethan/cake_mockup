(function () {
  "use strict";
  document.addEventListener("click", function (event) {
    const status = event.target.closest("[data-set-status]");
    if (!status) return;
    const scope = status.closest("tr") || status.closest(".panel");
    const badge = scope && scope.querySelector("[data-status-badge]");
    if (badge) { badge.textContent = status.dataset.setStatus; badge.className = "badge badge--info"; }
    window.alert("목업 상태가 ‘" + status.dataset.setStatus + "’(으)로 변경되었습니다.");
  });
})();
