(function () {
  "use strict";

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>'"]/g, function (char) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]; });
  }

  // 장바구니에서 넘어온 선택 상품과 합계 금액을 주문서 화면에 채운다.
  function initializeOrderForm() {
    const container = document.querySelector("[data-order-items]");
    if (!container || new URLSearchParams(location.search).get("source") !== "cart") return;
    let items;
    try { items = JSON.parse(localStorage.getItem("cakeShopCheckoutItems") || "[]"); } catch (error) { items = []; }
    if (!Array.isArray(items) || !items.length) return;
    container.innerHTML = items.map(function (item) {
      const itemTotal = (Number(item.basePrice || 0) + Number(item.optionPrice || 0)) * Number(item.quantity || 1);
      return '<div class="panel cluster"><div class="placeholder-image placeholder-image--sm">상품 이미지</div><div><strong>' + escapeHtml(item.name) + '</strong><p class="text-muted">' + escapeHtml(item.type) + " | " + Number(item.quantity || 1) + "개 | " + itemTotal.toLocaleString("ko-KR") + '원</p><div class="data-row"><span class="data-row__label">픽업 일시</span><span>' + escapeHtml([item.pickupDate, item.pickupTime].filter(Boolean).join(" ")) + "</span></div></div></div>";
    }).join("");
    const base = items.reduce(function (sum, item) { return sum + Number(item.basePrice || 0) * Number(item.quantity || 1); }, 0);
    const options = items.reduce(function (sum, item) { return sum + Number(item.optionPrice || 0) * Number(item.quantity || 1); }, 0);
    const baseNode = document.querySelector("[data-order-base]");
    const optionNode = document.querySelector("[data-order-options]");
    const totalNode = document.querySelector("[data-total]");
    if (baseNode) baseNode.textContent = base.toLocaleString("ko-KR") + "원";
    if (optionNode) optionNode.textContent = options ? "+" + options.toLocaleString("ko-KR") + "원" : "0원";
    if (totalNode) { totalNode.dataset.orderTotal = String(base + options); totalNode.textContent = (base + options).toLocaleString("ko-KR") + "원"; }
  }

  // 쿠폰 선택 상태와 결제 예정 금액을 목업 화면에 반영한다.
  document.addEventListener("click", function (event) {
    const coupon = event.target.closest("[data-coupon-select]");
    if (!coupon) return;
    document.querySelectorAll("[data-coupon-select]").forEach(function (item) { item.classList.remove("is-active"); item.textContent = "사용"; });
    coupon.classList.add("is-active");
    coupon.textContent = "선택됨";
    const discount = document.querySelector("[data-discount]");
    if (discount) discount.textContent = "-5,000원";
    const total = document.querySelector("[data-total]");
    if (total) total.textContent = Math.max(0, Number(total.dataset.orderTotal || 35000) - 5000).toLocaleString("ko-KR") + "원";
  });

  document.addEventListener("includes:loaded", initializeOrderForm);
  document.addEventListener("DOMContentLoaded", initializeOrderForm);
})();
