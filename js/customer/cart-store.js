(function () {
  "use strict";

  // 브라우저 저장소에서 사용하는 장바구니와 편집 대상 키를 한곳에 정의한다.
  const CART_KEY = "cakeShopCart";
  const PENDING_KEY = "cakeShopPendingProduct";
  const PICKUP_TARGET_KEY = "cakeShopCartPickupTarget";

  // localStorage의 장바구니를 읽고 유효한 상품 배열만 반환한다.
  function readCart() {
    try {
      const value = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      return Array.isArray(value) ? value.filter(function (item) { return item && item.id && item.name; }) : [];
    } catch (error) {
      return [];
    }
  }

  // 장바구니를 저장하고 다른 UI가 갱신할 수 있도록 cart:updated 이벤트를 발생시킨다.
  function writeCart(items) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch (error) { /* 저장소를 사용할 수 없는 환경에서는 화면만 유지 */ }
    document.dispatchEvent(new CustomEvent("cart:updated", { detail: items }));
  }

  // 같은 id의 상품은 수량을 합치고, 새로운 상품은 배열 끝에 추가한다.
  function addCartItem(item) {
    const items = readCart();
    const same = items.find(function (current) { return current.id === item.id; });
    if (same) same.quantity = Math.min(Number(same.stock || 99), Number(same.quantity || 0) + Number(item.quantity || 1));
    else items.push(item);
    writeCart(items);
  }

  function cartQuantity(items) {
    return items.reduce(function (sum, item) { return sum + Math.max(0, Number(item.quantity) || 0); }, 0);
  }

  // 장바구니 전체 수량을 계산해 공통 헤더의 표시를 갱신한다.
  function updateCartCount(items) {
    const count = cartQuantity(items || readCart());
    document.querySelectorAll("[data-cart-count]").forEach(function (link) { link.textContent = "장바구니 (" + count + ")"; });
  }

  function readPendingProduct() {
    try { return JSON.parse(sessionStorage.getItem(PENDING_KEY) || "null"); } catch (error) { return null; }
  }

  function writePendingProduct(product) {
    try { sessionStorage.setItem(PENDING_KEY, JSON.stringify(product)); } catch (error) { /* 세션 저장소 미지원 */ }
  }

  function getPickupTarget() {
    try { return sessionStorage.getItem(PICKUP_TARGET_KEY) || ""; } catch (error) { return ""; }
  }

  function setPickupTarget(id) {
    try { sessionStorage.setItem(PICKUP_TARGET_KEY, id); } catch (error) { /* 세션 저장소 미지원 */ }
  }

  function clearPickupTarget() {
    try { sessionStorage.removeItem(PICKUP_TARGET_KEY); } catch (error) { /* 세션 저장소 미지원 */ }
  }

  // 고객 기능 파일들이 같은 저장소 로직을 재사용할 수 있도록 최소 API만 공개한다.
  window.CakeCart = {
    read: readCart,
    write: writeCart,
    add: addCartItem,
    updateCount: updateCartCount,
    readPending: readPendingProduct,
    writePending: writePendingProduct,
    getPickupTarget: getPickupTarget,
    setPickupTarget: setPickupTarget,
    clearPickupTarget: clearPickupTarget
  };

  document.addEventListener("cart:updated", function (event) { updateCartCount(event.detail); });
  document.addEventListener("includes:loaded", function () { updateCartCount(); });
  document.addEventListener("DOMContentLoaded", function () { updateCartCount(); });
})();
