(function () {
  "use strict";

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>'"]/g, function (char) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]; });
  }

  document.addEventListener("DOMContentLoaded", function () {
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

    // 상품 상세에서 문의를 시작하면 상품 카드와 기본 문의 문구를 자동으로 채운다.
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

    // 연동 주문 카드 클릭 시 해당 대화 위치로 스크롤 이동한다.
    document.querySelectorAll("[data-scroll-to]").forEach(function (item) {
      item.addEventListener("click", function (e) {
        if (e.target.closest("a")) return;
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
          targetElem.style.backgroundColor = "#fef08a";
          setTimeout(function () { targetElem.style.backgroundColor = ""; }, 1500);
        }
      });
    });
  });
})();
