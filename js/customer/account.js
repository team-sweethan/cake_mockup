(function () {
  "use strict";

  // 회원가입 약관의 전체 동의 체크박스를 개별 체크박스에 반영한다.
  document.addEventListener("change", function (event) {
    if (!event.target.matches("[data-check-all]")) return;
    const form = event.target.closest("form");
    if (form) form.querySelectorAll('input[type="checkbox"]:not([data-check-all])').forEach(function (box) { box.checked = event.target.checked; });
  });
})();
