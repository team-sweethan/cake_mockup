(function () {
  "use strict";
  document.addEventListener("click", function (event) {
    const readAll = event.target.closest("[data-read-all]");
    if (readAll) {
      document.querySelectorAll(".notification-item").forEach(function (item) { item.classList.remove("is-unread"); const dot = item.querySelector(".notification-dot"); if (dot) dot.remove(); });
      readAll.textContent = "모두 읽음";
      readAll.disabled = true;
    }
    const coupon = event.target.closest("[data-coupon-select]");
    if (coupon) {
      document.querySelectorAll("[data-coupon-select]").forEach(function (item) { item.classList.remove("is-active"); item.textContent = "사용"; });
      coupon.classList.add("is-active"); coupon.textContent = "선택됨";
      const discount = document.querySelector("[data-discount]"); if (discount) discount.textContent = "-5,000원";
      const total = document.querySelector("[data-total]"); if (total) total.textContent = "30,000원";
    }
  });
  document.addEventListener("change", function (event) {
    if (!event.target.matches("[data-check-all]")) return;
    const form = event.target.closest("form");
    if (form) form.querySelectorAll('input[type="checkbox"]:not([data-check-all])').forEach(function (box) { box.checked = event.target.checked; });
  });
})();
