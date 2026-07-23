(function () {
  "use strict";

  const cart = window.CakeCart;
  if (!cart) return;

  // 픽업 설정 화면에 임시 상품 또는 수정 대상 상품의 기존 값을 채운다.
  function initializePickup() {
    if (!document.querySelector("[data-add-normal-cart]")) return;
    const targetId = cart.getPickupTarget();
    const targetItem = targetId ? cart.read().find(function (item) { return item.id === targetId; }) : null;
    const pending = targetItem || cart.readPending();
    if (!pending) return;
    const output = document.querySelector("[data-quantity-value]");
    if (output) output.textContent = String(pending.quantity || 1);
    if (targetItem) {
      cart.writePending(targetItem);
      const addButton = document.querySelector("[data-add-normal-cart]");
      const orderLink = document.querySelector("[data-pickup-order-link]");
      if (addButton) addButton.textContent = "픽업 일시 저장";
      if (orderLink) orderLink.hidden = true;
      const date = document.getElementById("pickup-date");
      if (date && targetItem.pickupDate) date.value = targetItem.pickupDate;
      if (targetItem.pickupTime) {
        document.querySelectorAll("[data-select-group] [data-select]").forEach(function (button) {
          const active = button.textContent.trim() === targetItem.pickupTime;
          button.classList.toggle("is-active", active);
          button.setAttribute("aria-pressed", String(active));
        });
      }
    }
    updatePickupPrice();
  }

  // 선택한 수량을 기준으로 픽업 설정 화면의 상품 금액을 다시 계산한다.
  function updatePickupPrice() {
    const output = document.querySelector("[data-quantity-value]");
    const quantity = Number(output && output.textContent) || 1;
    const pending = cart.readPending() || { basePrice: 35000 };
    const formatted = Number(pending.basePrice || 35000).toLocaleString("ko-KR") + "원";
    const total = (Number(pending.basePrice || 35000) * quantity).toLocaleString("ko-KR") + "원";
    const priceNode = document.querySelector("[data-pickup-price]");
    const totalNode = document.querySelector("[data-pickup-total]");
    if (priceNode) priceNode.textContent = formatted + " × " + quantity + "개";
    if (totalNode) totalNode.textContent = total;
  }

  function showPickupError(message) {
    const node = document.querySelector("[data-pickup-error]");
    if (!node) return;
    node.textContent = message;
    node.hidden = !message;
  }

  // 일반 상품의 픽업 정보를 검증하고 신규 추가 또는 기존 상품 수정을 처리한다.
  function addNormalProduct() {
    const date = document.getElementById("pickup-date");
    const time = document.querySelector("[data-select-group] [data-select].is-active");
    if (!date || !date.value || !time) {
      showPickupError("픽업 날짜와 시간을 모두 선택해 주세요.");
      return;
    }
    const pending = cart.readPending() || { productId: "cake-strawberry-cream", name: "딸기 생크림 케이크", type: "일반 케이크", basePrice: 35000, optionPrice: 0, quantity: 1, stock: 12 };
    const output = document.querySelector("[data-quantity-value]");
    const pickup = date.value + " " + time.textContent.trim();
    const item = Object.assign({}, pending, {
      id: pending.productId + "|" + pickup,
      quantity: Number(output && output.textContent) || pending.quantity || 1,
      pickupDate: date.value,
      pickupTime: time.textContent.trim(),
      available: true
    });
    const targetId = cart.getPickupTarget();
    if (targetId) {
      const items = cart.read();
      const targetIndex = items.findIndex(function (current) { return current.id === targetId; });
      const sameIndex = items.findIndex(function (current) { return current.id === item.id && current.id !== targetId; });
      if (targetIndex !== -1 && sameIndex !== -1) {
        items[sameIndex].quantity = Math.min(Number(items[sameIndex].stock || 99), Number(items[sameIndex].quantity || 0) + Number(item.quantity || 1));
        items.splice(targetIndex, 1);
      } else if (targetIndex !== -1) {
        items[targetIndex] = item;
      } else {
        items.push(item);
      }
      cart.write(items);
      cart.clearPickupTarget();
    } else {
      cart.add(item);
    }
    showPickupError("");
    location.href = "/customer/cart.html";
  }

  document.addEventListener("click", function (event) {
    const addNormal = event.target.closest("[data-add-normal-cart]");
    if (addNormal) addNormalProduct();
    if (event.target.closest("[data-quantity-change]")) updatePickupPrice();
  });

  document.addEventListener("includes:loaded", initializePickup);
  document.addEventListener("DOMContentLoaded", initializePickup);
})();
