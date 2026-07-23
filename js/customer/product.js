(function () {
  "use strict";

  const cart = window.CakeCart;
  if (!cart) return;

  // 일반 상품 주문을 시작할 때 현재 수량과 기본 상품 정보를 세션에 저장한다.
  function prepareProduct() {
    const output = document.querySelector("[data-quantity-value]");
    cart.clearPickupTarget();
    cart.writePending({ productId: "cake-strawberry-cream", name: "딸기 생크림 케이크", type: "일반 케이크", basePrice: 35000, optionPrice: 0, quantity: Number(output && output.textContent) || 1, stock: 12 });
  }

  // 픽업 일시를 나중에 선택할 수 있는 상태로 일반 상품을 장바구니에 바로 추가한다.
  function addProductFromDetail() {
    const output = document.querySelector("[data-quantity-value]");
    cart.add({
      id: "cake-strawberry-cream|pickup-pending",
      productId: "cake-strawberry-cream",
      name: "딸기 생크림 케이크",
      type: "일반 케이크",
      basePrice: 35000,
      optionPrice: 0,
      quantity: Number(output && output.textContent) || 1,
      stock: 12,
      pickupDate: "",
      pickupTime: "",
      available: true
    });
    location.href = "/customer/cart.html";
  }

  document.addEventListener("click", function (event) {
    const prepare = event.target.closest("[data-prepare-product]");
    if (prepare) prepareProduct();

    const addProduct = event.target.closest("[data-add-product-cart]");
    if (addProduct) addProductFromDetail();
  });
})();
