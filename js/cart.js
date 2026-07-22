(function () {
  "use strict";
  const root = document.querySelector("[data-cart-root]");
  if (!root || !window.CakeCart) return;
  let selected = new Set();

  function money(value) { return Number(value || 0).toLocaleString("ko-KR") + "원"; }
  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>'"]/g, function (char) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]; });
  }
  function available(item) { return item.available !== false && item.status !== "soldout" && item.status !== "stopped"; }
  function unitPrice(item) { return Number(item.basePrice || 0) + Number(item.optionPrice || 0); }
  function itemPickup(item) { return item.pickupDate && item.pickupTime ? item.pickupDate + " " + item.pickupTime : ""; }
  function optionsMarkup(item) {
    if (!Array.isArray(item.options) || !item.options.length) return "";
    const rows = item.options.map(function (option) {
      return "<div>" + escapeHtml(option.label) + (option.price ? " +" + money(option.price) : "") + "</div>";
    }).join("");
    const lettering = item.lettering ? "<div>레터링: " + escapeHtml(item.lettering) + "</div>" : "";
    return '<div class="cart-options"><strong>선택 옵션 요약</strong>' + rows + lettering + '<div class="cart-options__price">옵션 추가 금액: +' + money(item.optionPrice) + "</div></div>";
  }
  function stateMarkup(item) {
    const messages = [];
    if (item.status === "soldout") messages.push("품절된 상품입니다. 주문이 불가합니다.");
    if (item.status === "stopped") messages.push("판매가 중지된 상품입니다.");
    if (Number(item.quantity) > Number(item.stock || 99)) messages.push("수량이 재고보다 많습니다. (재고: " + Number(item.stock) + "개)");
    if (item.pickupClosed) messages.push("선택한 픽업 일시가 마감되었습니다.");
    if (item.priceChanged) messages.push("가격 또는 옵션 금액이 변경되어 최신 금액으로 업데이트되었습니다.");
    const notices = messages.map(function (message) { return '<p class="form-error cart-item__error">⚠ ' + escapeHtml(message) + "</p>"; }).join("");
    const missingPickup = !itemPickup(item);
    const pickupAction = item.pickupClosed || missingPickup;
    const pickupLabel = item.pickupClosed ? "픽업 일시 변경" : "픽업 일시 선택";
    const pickupButton = pickupAction ? '<button class="btn cart-item__state-action" type="button" ' + (item.type === "주문 제작" ? "data-cart-custom-edit" : "data-cart-pickup") + ">" + pickupLabel + "</button>" : "";
    const missingNotice = missingPickup ? '<p class="form-error cart-item__error">⚠ 픽업 일시를 선택해 주세요.</p>' : "";
    return notices + missingNotice + pickupButton;
  }
  function itemMarkup(item) {
    const disabled = !available(item);
    const checked = selected.has(item.id) && !disabled;
    const typeClass = item.type === "주문 제작" ? "" : " badge--info";
    const status = disabled ? (item.status === "stopped" ? "판매 중지" : "품절") : (item.type === "주문 제작" ? "주문 가능" : "재고 있음");
    const statusClass = disabled ? "badge--danger" : "badge--success";
    const controls = item.type === "주문 제작"
      ? '<button class="btn" type="button" data-cart-custom-edit aria-label="' + escapeHtml(item.name) + ' 옵션 수정">옵션 수정</button>'
      : '<div class="quantity-control"><button class="btn" type="button" data-cart-quantity="-1" aria-label="' + escapeHtml(item.name) + ' 수량 감소">−</button><output class="panel quantity-control__value">' + Number(item.quantity) + '</output><button class="btn" type="button" data-cart-quantity="1" aria-label="' + escapeHtml(item.name) + ' 수량 증가">+</button></div>';
    return '<article class="panel cart-item' + (disabled ? " is-disabled" : "") + '" data-cart-id="' + escapeHtml(item.id) + '">' +
      '<label class="cart-item__check"><input type="checkbox" data-cart-check' + (checked ? " checked" : "") + (disabled ? " disabled" : "") + '><span class="visually-hidden">' + escapeHtml(item.name) + " 선택</span></label>" +
      '<a class="placeholder-image placeholder-image--sm cart-item__image" href="/customer/product-detail.html" aria-label="' + escapeHtml(item.name) + ' 상세 보기">상품 이미지</a>' +
      '<div class="cart-item__body"><div class="cluster cluster--between"><div><a class="cart-item__name" href="/customer/product-detail.html">' + escapeHtml(item.name) + '</a><div class="cluster cart-item__badges"><span class="badge' + typeClass + '">' + escapeHtml(item.type) + '</span><span class="badge ' + statusClass + '">' + status + '</span></div></div><button class="btn btn--danger" type="button" data-cart-delete aria-label="' + escapeHtml(item.name) + ' 삭제">삭제</button></div>' +
      '<p class="text-muted">기본 가격: ' + money(item.basePrice) + '</p>' + optionsMarkup(item) + '<p class="text-muted">픽업 일시: ' + (itemPickup(item) ? escapeHtml(itemPickup(item)) : '<span class="badge badge--warning">미선택</span>') + '</p>' + stateMarkup(item) +
      '<div class="cluster cart-item__bottom">' + controls + '<strong class="cart-item__price">' + money(unitPrice(item) * Number(item.quantity)) + "</strong></div></div></article>";
  }

  function currentItems() { return window.CakeCart.read(); }
  function selectableItems(items) { return items.filter(available); }
  function selectedItems(items) { return items.filter(function (item) { return selected.has(item.id) && available(item); }); }
  function updateSummary(items) {
    const chosen = selectedItems(items);
    const quantity = chosen.reduce(function (sum, item) { return sum + Number(item.quantity); }, 0);
    const base = chosen.reduce(function (sum, item) { return sum + Number(item.basePrice) * Number(item.quantity); }, 0);
    const options = chosen.reduce(function (sum, item) { return sum + Number(item.optionPrice || 0) * Number(item.quantity); }, 0);
    root.querySelector("[data-cart-selected-count]").textContent = quantity + "개";
    root.querySelector("[data-cart-base-total]").textContent = money(base);
    root.querySelector("[data-cart-option-total]").textContent = options ? "+" + money(options) : "0원";
    root.querySelector("[data-cart-total]").textContent = money(base + options);
    root.querySelector("[data-cart-order]").textContent = "선택 상품 주문하기 (" + quantity + "개)";
    root.querySelector("[data-cart-selection-label]").textContent = "전체 선택 (" + selectableItems(items).length + "개)";
    const all = root.querySelector("[data-cart-check-all]");
    const selectable = selectableItems(items);
    all.checked = selectable.length > 0 && selectable.every(function (item) { return selected.has(item.id); });
    all.indeterminate = selected.size > 0 && !all.checked;
    const pickups = new Set(chosen.map(itemPickup).filter(Boolean));
    root.querySelector("[data-cart-pickup-warning]").hidden = pickups.size < 2;
  }
  function render() {
    const items = currentItems();
    const validIds = new Set(items.map(function (item) { return item.id; }));
    selected.forEach(function (id) { if (!validIds.has(id)) selected.delete(id); });
    root.querySelector("[data-cart-items]").innerHTML = items.map(itemMarkup).join("");
    root.querySelector("[data-cart-empty]").hidden = items.length !== 0;
    root.querySelector("[data-cart-items]").hidden = items.length === 0;
    root.querySelector(".cart-toolbar").hidden = items.length === 0;
    updateSummary(items);
  }
  function save(items) { window.CakeCart.write(items); render(); }
  function showError(message) {
    const error = root.querySelector("[data-cart-error]");
    error.textContent = message;
    error.hidden = !message;
  }

  document.addEventListener("change", function (event) {
    if (event.target.matches("[data-cart-check-all]")) {
      selected = event.target.checked ? new Set(selectableItems(currentItems()).map(function (item) { return item.id; })) : new Set();
      showError(""); render();
    }
    if (event.target.matches("[data-cart-check]")) {
      const id = event.target.closest("[data-cart-id]").dataset.cartId;
      if (event.target.checked) selected.add(id); else selected.delete(id);
      showError(""); updateSummary(currentItems());
    }
  });
  document.addEventListener("click", function (event) {
    const row = event.target.closest("[data-cart-id]");
    if (event.target.closest("[data-cart-delete]") && row) {
      save(currentItems().filter(function (item) { return item.id !== row.dataset.cartId; }));
    }
    const quantity = event.target.closest("[data-cart-quantity]");
    if (quantity && row) {
      const items = currentItems();
      const item = items.find(function (current) { return current.id === row.dataset.cartId; });
      if (item) item.quantity = Math.max(1, Math.min(Number(item.stock || 99), Number(item.quantity) + Number(quantity.dataset.cartQuantity)));
      save(items);
    }
    const pickup = event.target.closest("[data-cart-pickup]");
    if (pickup && row) {
      try { sessionStorage.setItem("cakeShopCartPickupTarget", row.dataset.cartId); } catch (error) { /* 세션 저장소 미지원 */ }
      location.href = "/customer/pickup-setting.html?intent=cart-edit";
    }
    const customEdit = event.target.closest("[data-cart-custom-edit]");
    if (customEdit && row) {
      try { sessionStorage.setItem("cakeShopCartPickupTarget", row.dataset.cartId); } catch (error) { /* 세션 저장소 미지원 */ }
      location.href = "/customer/custom-option.html?intent=cart-edit";
    }
    if (event.target.closest("[data-cart-delete-selected]")) {
      if (!selected.size) { showError("삭제할 상품을 선택해 주세요."); return; }
      save(currentItems().filter(function (item) { return !selected.has(item.id); }));
      selected.clear();
    }
    if (event.target.closest("[data-cart-delete-all]")) {
      window.CakeCart.write([]); selected.clear(); render();
    }
    if (event.target.closest("[data-cart-order]")) {
      const chosen = selectedItems(currentItems());
      if (!chosen.length) { showError("주문할 상품을 선택해주세요."); return; }
      if (chosen.some(function (item) { return !itemPickup(item); })) { showError("픽업 일시를 선택하지 않은 상품이 있습니다."); return; }
      if (new Set(chosen.map(itemPickup)).size > 1) { showError("픽업 일시가 같은 상품끼리 선택해 주문해 주세요."); return; }
      try { localStorage.setItem("cakeShopCheckoutItems", JSON.stringify(chosen)); } catch (error) { /* 저장소 미지원 */ }
      location.href = "/customer/order-form.html?source=cart";
    }
  });
  document.addEventListener("cart:updated", render);
  currentItems().filter(available).forEach(function (item) { selected.add(item.id); });
  render();
})();
