(function () {
  "use strict";

  const cart = window.CakeCart;
  if (!cart) return;

  function optionFrom(form, name) {
    const input = form.querySelector('input[name="' + name + '"]:checked');
    return input ? { name: name, label: input.value, price: Number(input.dataset.optionPrice || 0) } : null;
  }

  // 장바구니에서 주문 제작 상품을 수정할 때 기존 옵션을 폼에 복원한다.
  function initializeCustomOption() {
    const form = document.querySelector("[data-add-custom-cart]") && document.querySelector("[data-add-custom-cart]").closest("form");
    const targetId = cart.getPickupTarget();
    const targetItem = targetId ? cart.read().find(function (item) { return item.id === targetId && item.type === "주문 제작"; }) : null;
    if (!form || !targetItem) return;
    (targetItem.options || []).forEach(function (option) {
      form.querySelectorAll('input[name="' + option.name + '"]').forEach(function (input) { input.checked = input.value === option.label; });
    });
    form.querySelector("#lettering").value = targetItem.lettering || "";
    form.querySelector("#custom-note").value = targetItem.request || "";
    form.querySelector("#custom-date").value = targetItem.pickupDate || "";
    form.querySelector("#custom-time").value = targetItem.pickupTime || "";
    const addButton = form.querySelector("[data-add-custom-cart]");
    const requestButton = form.querySelector("[data-custom-request-button]");
    if (addButton) addButton.textContent = "장바구니 정보 저장";
    if (requestButton) requestButton.hidden = true;
  }

  // 주문 제작 옵션을 검증하고 상품 객체를 만들어 장바구니에 추가하거나 교체한다.
  function addCustomProduct(button) {
    const form = button.closest("form");
    if (!form) return;
    const size = optionFrom(form, "size");
    const flavor = optionFrom(form, "flavor");
    const color = optionFrom(form, "color");
    if (!size || !flavor || !color) {
      const missing = !size ? "size" : (!flavor ? "flavor" : "color");
      const field = form.querySelector('input[name="' + missing + '"]');
      if (field) field.reportValidity();
      return;
    }
    const lettering = form.querySelector("#lettering").value.trim();
    const request = form.querySelector("#custom-note").value.trim();
    const date = form.querySelector("#custom-date").value;
    const time = form.querySelector("#custom-time").value;
    if (Boolean(date) !== Boolean(time)) {
      const missingPickup = date ? form.querySelector("#custom-time") : form.querySelector("#custom-date");
      if (missingPickup) missingPickup.reportValidity();
      return;
    }
    const options = [size, flavor, color];
    const optionPrice = options.reduce(function (sum, option) { return sum + Number(option.price || 0); }, 0);
    const identity = [size.label, flavor.label, color.label, lettering, request].join("|");
    const requestedTargetId = cart.getPickupTarget();
    const target = requestedTargetId ? cart.read().find(function (item) { return item.id === requestedTargetId && item.type === "주문 제작"; }) : null;
    const targetId = target ? requestedTargetId : "";
    const pickupIdentity = date && time ? date + " " + time : "pickup-pending";
    const item = {
      id: "cake-custom-lettering|" + pickupIdentity + "|" + identity,
      productId: "cake-custom-lettering",
      name: "레터링 주문 케이크",
      type: "주문 제작",
      basePrice: 55000,
      optionPrice: optionPrice,
      quantity: Number(target && target.quantity) || 1,
      stock: 99,
      pickupDate: date,
      pickupTime: time,
      available: true,
      options: options,
      lettering: lettering,
      request: request
    };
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
    location.href = "/customer/cart.html";
  }

  document.addEventListener("click", function (event) {
    const addCustom = event.target.closest("[data-add-custom-cart]");
    if (addCustom) addCustomProduct(addCustom);
  });

  document.addEventListener("includes:loaded", initializeCustomOption);
  document.addEventListener("DOMContentLoaded", initializeCustomOption);
})();
