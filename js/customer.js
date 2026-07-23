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

  // 장바구니 전체 수량을 계산해 공통 헤더의 표시를 갱신한다.
  function cartQuantity(items) {
    return items.reduce(function (sum, item) { return sum + Math.max(0, Number(item.quantity) || 0); }, 0);
  }

  function updateCartCount(items) {
    const count = cartQuantity(items || readCart());
    document.querySelectorAll("[data-cart-count]").forEach(function (link) { link.textContent = "장바구니 (" + count + ")"; });
  }

  // 상품 상세에서 픽업 설정 화면으로 전달할 임시 상품을 세션에서 읽고 쓴다.
  function readPendingProduct() {
    try { return JSON.parse(sessionStorage.getItem(PENDING_KEY) || "null"); } catch (error) { return null; }
  }

  function writePendingProduct(product) {
    try { sessionStorage.setItem(PENDING_KEY, JSON.stringify(product)); } catch (error) { /* 세션 저장소 미지원 */ }
  }

  // 일반 상품 주문을 시작할 때 현재 수량과 기본 상품 정보를 세션에 저장한다.
  function prepareProduct() {
    const output = document.querySelector("[data-quantity-value]");
    try { sessionStorage.removeItem(PICKUP_TARGET_KEY); } catch (error) { /* 세션 저장소 미지원 */ }
    writePendingProduct({ productId: "cake-strawberry-cream", name: "딸기 생크림 케이크", type: "일반 케이크", basePrice: 35000, optionPrice: 0, quantity: Number(output && output.textContent) || 1, stock: 12 });
  }

  // 픽업 일시를 나중에 선택할 수 있는 상태로 일반 상품을 장바구니에 바로 추가한다.
  function addProductFromDetail() {
    const output = document.querySelector("[data-quantity-value]");
    addCartItem({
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

  // 장바구니에서 옵션을 수정하기 위해 선택한 상품 id를 세션에서 가져온다.
  function pickupTarget() {
    try { return sessionStorage.getItem(PICKUP_TARGET_KEY) || ""; } catch (error) { return ""; }
  }

  // 픽업 설정 화면에 임시 상품 또는 수정 대상 상품의 기존 값을 채운다.
  function initializePickup() {
    if (!document.querySelector("[data-add-normal-cart]")) return;
    const targetId = pickupTarget();
    const targetItem = targetId ? readCart().find(function (item) { return item.id === targetId; }) : null;
    const pending = targetItem || readPendingProduct();
    if (!pending) return;
    const output = document.querySelector("[data-quantity-value]");
    if (output) output.textContent = String(pending.quantity || 1);
    if (targetItem) {
      writePendingProduct(targetItem);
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
    const pending = readPendingProduct() || { basePrice: 35000 };
    const formatted = Number(pending.basePrice || 35000).toLocaleString("ko-KR") + "원";
    const total = (Number(pending.basePrice || 35000) * quantity).toLocaleString("ko-KR") + "원";
    const priceNode = document.querySelector("[data-pickup-price]");
    const totalNode = document.querySelector("[data-pickup-total]");
    if (priceNode) priceNode.textContent = formatted + " × " + quantity + "개";
    if (totalNode) totalNode.textContent = total;
  }

  // 픽업 날짜·시간 검증 결과를 화면의 오류 영역에 표시한다.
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
    const pending = readPendingProduct() || { productId: "cake-strawberry-cream", name: "딸기 생크림 케이크", type: "일반 케이크", basePrice: 35000, optionPrice: 0, quantity: 1, stock: 12 };
    const output = document.querySelector("[data-quantity-value]");
    const pickup = date.value + " " + time.textContent.trim();
    const item = Object.assign({}, pending, {
      id: pending.productId + "|" + pickup,
      quantity: Number(output && output.textContent) || pending.quantity || 1,
      pickupDate: date.value,
      pickupTime: time.textContent.trim(),
      available: true
    });
    const targetId = pickupTarget();
    if (targetId) {
      const items = readCart();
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
      writeCart(items);
      try { sessionStorage.removeItem(PICKUP_TARGET_KEY); } catch (error) { /* 세션 저장소 미지원 */ }
    } else {
      addCartItem(item);
    }
    showPickupError("");
    location.href = "/customer/cart.html";
  }

  // 주문 제작 폼에서 선택된 옵션의 이름, 표시값, 추가 금액을 읽는다.
  function optionFrom(form, name) {
    const input = form.querySelector('input[name="' + name + '"]:checked');
    return input ? { name: name, label: input.value, price: Number(input.dataset.optionPrice || 0) } : null;
  }

  // 장바구니에서 주문 제작 상품을 수정할 때 기존 옵션을 폼에 복원한다.
  function initializeCustomOption() {
    const form = document.querySelector("[data-add-custom-cart]") && document.querySelector("[data-add-custom-cart]").closest("form");
    const targetId = pickupTarget();
    const targetItem = targetId ? readCart().find(function (item) { return item.id === targetId && item.type === "주문 제작"; }) : null;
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

  // 사용자 입력을 동적 HTML에 넣기 전에 특수 문자를 안전한 엔티티로 변환한다.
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
    const requestedTargetId = pickupTarget();
    const target = requestedTargetId ? readCart().find(function (item) { return item.id === requestedTargetId && item.type === "주문 제작"; }) : null;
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
      const items = readCart();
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
      writeCart(items);
      try { sessionStorage.removeItem(PICKUP_TARGET_KEY); } catch (error) { /* 세션 저장소 미지원 */ }
    } else {
      addCartItem(item);
    }
    location.href = "/customer/cart.html";
  }

  // cart.js가 장바구니 저장 기능을 재사용할 수 있도록 최소 API만 전역에 공개한다.
  window.CakeCart = { read: readCart, write: writeCart, add: addCartItem, updateCount: updateCartCount };

  // 상품 준비, 장바구니 추가, 알림 읽음, 쿠폰 선택을 이벤트 위임으로 처리한다.
  document.addEventListener("click", function (event) {
    const prepare = event.target.closest("[data-prepare-product]");
    if (prepare) prepareProduct();
    const addProduct = event.target.closest("[data-add-product-cart]");
    if (addProduct) addProductFromDetail();
    const addNormal = event.target.closest("[data-add-normal-cart]");
    if (addNormal) addNormalProduct();
    const addCustom = event.target.closest("[data-add-custom-cart]");
    if (addCustom) addCustomProduct(addCustom);
    if (event.target.closest("[data-quantity-change]") && document.querySelector("[data-add-normal-cart]")) updatePickupPrice();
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
      const total = document.querySelector("[data-total]"); if (total) total.textContent = Math.max(0, Number(total.dataset.orderTotal || 35000) - 5000).toLocaleString("ko-KR") + "원";
    }
  });

  // 회원가입 약관의 전체 동의 체크박스를 개별 체크박스에 반영한다.
  document.addEventListener("change", function (event) {
    if (!event.target.matches("[data-check-all]")) return;
    const form = event.target.closest("form");
    if (form) form.querySelectorAll('input[type="checkbox"]:not([data-check-all])').forEach(function (box) { box.checked = event.target.checked; });
  });

  // 장바구니 변경 시 헤더 수량을 갱신한다.
  document.addEventListener("cart:updated", function (event) { updateCartCount(event.detail); });

  // 비동기로 삽입된 헤더까지 준비되면 화면별 장바구니 관련 초기화를 다시 수행한다.
  document.addEventListener("includes:loaded", function () { updateCartCount(); initializePickup(); initializeCustomOption(); initializeOrderForm(); });

  // 기본 DOM이 준비되면 현재 페이지에 존재하는 고객 기능만 초기화한다.
  document.addEventListener("DOMContentLoaded", function () {
    updateCartCount();
    initializePickup();
    initializeCustomOption();
    initializeOrderForm();

    const chatForm = document.getElementById("chatForm");
    const chatInput = document.getElementById("chatInput");
    const chatMessages = document.getElementById("chatMessages");
    const chatImageInput = document.getElementById("chatImageInput");
    const imageFileName = document.getElementById("imageFileName");

    // 고객이 선택한 채팅 이미지의 파일명을 화면에 표시한다.
    if (chatImageInput && imageFileName) {
      chatImageInput.addEventListener("change", function () {
        imageFileName.textContent = this.files && this.files[0] ? this.files[0].name : "선택된 파일 없음";
      });
    }

    // 상품 문의(productId) URL 파라미터가 있을 경우 문의 대상 상품 카드 메시지 및 기본 문구 자동 생성
    const urlParams = new URLSearchParams(location.search);
    const inquiryProductId = urlParams.get("productId") || urlParams.get("product_id");
    if (inquiryProductId && chatMessages && chatInput) {
      let productName = "딸기 생크림 케이크";
      let productPrice = "35,000원";
      if (inquiryProductId === "cake-custom-lettering") {
        productName = "레터링 주문 케이크";
        productPrice = "55,000원";
      }

      const productCardDiv = document.createElement("div");
      productCardDiv.className = "chat-msg chat-msg--system";
      productCardDiv.innerHTML = '<div class="chat-msg__content" style="background:#f0f9ff; border:1px solid #bae6fd;">' +
        '<strong>📌 [상품 문의] 아래 상품에 대한 문의입니다.</strong><br>' +
        '• 상품명: <strong>' + escapeHtml(productName) + '</strong> (' + productPrice + ')<br>' +
        '<a class="btn btn--xs btn--outline" href="/customer/product-detail.html" style="margin-top:6px; display:inline-block;">상품 상세 보기</a>' +
        '</div>';

      chatMessages.appendChild(productCardDiv);
      chatInput.value = "[" + productName + "] 관련 문의드립니다: ";
      chatInput.focus();
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // 채팅 폼 제출 시 실제 전송 대신 대화 메시지 요소를 생성해 화면에 추가한다.
    if (chatForm && chatInput && chatMessages) {
      chatForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const text = chatInput.value.trim();
        const file = chatImageInput && chatImageInput.files ? chatImageInput.files[0] : null;
        if (!text && !file) return;

        const now = new Date();
        const timeStr = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");

        let imageHtml = "";
        if (file) {
          imageHtml = '<div class="placeholder-image placeholder-image--sm" style="width:140px; height:100px; margin-bottom:4px;">[' + escapeHtml(file.name) + ']</div>';
        }

        const msgDiv = document.createElement("div");
        msgDiv.className = "chat-msg chat-msg--me";
        msgDiv.innerHTML = '<div class="chat-msg__body">' + imageHtml + '<div class="chat-msg__content">' + escapeHtml(text) + '</div></div><div class="chat-msg__meta"><span class="chat-msg__read">읽지않음</span><span class="chat-msg__time">' + timeStr + '</span></div>';



        chatMessages.appendChild(msgDiv);
        chatInput.value = "";
        if (chatImageInput) chatImageInput.value = "";
        if (imageFileName) imageFileName.textContent = "선택된 파일 없음";
        chatMessages.scrollTop = chatMessages.scrollHeight;
      });
    }

    // 연동 주문 카드 클릭 시 해당 대화 위치로 스크롤 이동 (채팅 박스 내부만 스크롤)
    document.querySelectorAll("[data-scroll-to]").forEach(function (item) {
      item.addEventListener("click", function (e) {
        if (e.target.closest("a")) return; // 상세 보기 버튼 클릭 시 스크롤 예외 처리
        const targetId = this.dataset.scrollTo;
        const targetElem = document.getElementById(targetId);
        if (targetElem && chatMessages) {
          const containerRect = chatMessages.getBoundingClientRect();
          const targetRect = targetElem.getBoundingClientRect();
          const relativeTop = targetRect.top - containerRect.top + chatMessages.scrollTop;

          chatMessages.scrollTo({
            top: relativeTop,
            behavior: "smooth"
          });
          targetElem.style.transition = "background-color 0.5s";
          targetElem.style.backgroundColor = "#fef08a"; // 노란색 하이라이트 효과
          setTimeout(function () { targetElem.style.backgroundColor = ""; }, 1500);
        }
      });
    });

    // 고객용 실시간 토스트 알림 팝업 기능
    function showCustomerToast(message, linkUrl) {
      let container = document.querySelector(".toast-container");
      if (!container) {
        container = document.createElement("div");
        container.className = "toast-container";
        document.body.appendChild(container);
      }

      const toast = document.createElement("div");
      toast.className = "toast-item";
      toast.innerHTML = '<span>' + message + '</span><span style="font-size:11px; opacity:0.8;">[이동 ➔]</span>';

      if (linkUrl) {
        toast.addEventListener("click", function () {
          location.href = linkUrl;
        });
      }

      container.appendChild(toast);
      setTimeout(function () { toast.classList.add("is-show"); }, 50);

      // 4초 후 부드럽게 사라짐
      setTimeout(function () {
        toast.classList.remove("is-show");
        setTimeout(function () { toast.remove(); }, 400);
      }, 4000);
    }

    // 고객 페이지 접속 1.2초 후 토스트 알림 목업 자동 시연
    setTimeout(function () {
      showCustomerToast("🎉 [주문 승인] 레터링 케이크 제작이 승인되었습니다! 결제를 진행해 주세요.", "/customer/chat.html");
    }, 1200);
  });
})();


