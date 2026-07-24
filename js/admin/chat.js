(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    const quickSelect = document.getElementById("quickTemplateSelect");
    const chatInput = document.getElementById("adminChatInput");
    const chatForm = document.getElementById("adminChatForm");
    const chatMessages = document.getElementById("adminChatMessages");
    const imageInput = document.getElementById("adminChatImageInput");
    const imageName = document.getElementById("adminImageFileName");

    // 빠른 답변 문구를 선택하면 채팅 입력창에 자동으로 채운다.
    if (quickSelect && chatInput) {
      quickSelect.addEventListener("change", function () {
        if (this.value) {
          chatInput.value = this.value;
          chatInput.focus();
        }
      });
    }

    // 채팅 이미지 선택 시 실제 업로드 대신 선택된 파일명을 표시한다.
    if (imageInput && imageName) {
      imageInput.addEventListener("change", function () {
        imageName.textContent = this.files && this.files[0] ? this.files[0].name : "선택된 파일 없음";
      });
    }

    // 관리자 채팅 폼을 제출하면 메시지 요소를 만들어 대화창에 추가한다.
    if (chatForm && chatInput && chatMessages) {
      chatForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const text = chatInput.value.trim();
        const file = imageInput && imageInput.files ? imageInput.files[0] : null;
        if (!text && !file) return;

        const now = new Date();
        const timeStr = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");

        let imageHtml = "";
        if (file) {
          imageHtml = '<div class="placeholder-image placeholder-image--sm" style="width:140px; height:100px; margin-bottom:4px;">[' + file.name + ']</div>';
        }

        const msgDiv = document.createElement("div");
        msgDiv.className = "chat-msg chat-msg--me";
        msgDiv.innerHTML = '<div class="chat-msg__body">' + imageHtml + '<div class="chat-msg__content">' + text + '</div></div><div class="chat-msg__meta"><span class="chat-msg__read">읽음</span><span class="chat-msg__time">' + timeStr + '</span></div>';

        chatMessages.appendChild(msgDiv);
        chatInput.value = "";
        if (quickSelect) quickSelect.value = "";
        if (imageInput) imageInput.value = "";
        if (imageName) imageName.textContent = "선택된 파일 없음";
        chatMessages.scrollTop = chatMessages.scrollHeight;
      });
    }

    // 관리자 주문 상태 전환 스크립트 (PAID -> ACCEPTED -> PREPARING -> READY -> PICKED_UP)
    const btnAccept = document.getElementById("btnAcceptOrder");
    const btnStartPreparing = document.getElementById("btnStartPreparing");
    const btnReady = document.getElementById("btnReadyOrder");
    const btnPickup = document.getElementById("btnPickupOrder");
    const badge001 = document.getElementById("orderStatusBadge001");

    function appendSystemMessage(title, description) {
      if (!chatMessages) return;

      const message = document.createElement("div");
      message.className = "chat-msg chat-msg--system";

      const content = document.createElement("div");
      content.className = "chat-msg__content";

      const strong = document.createElement("strong");
      strong.textContent = title;

      content.appendChild(strong);

      if (description) {
        content.appendChild(document.createElement("br"));
        content.appendChild(document.createTextNode(description));
      }

      message.appendChild(content);
      chatMessages.appendChild(message);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function updateOrderBadge(text, className) {
      if (!badge001) return;
      badge001.textContent = text;
      badge001.className = "badge " + className;
    }

    if (btnAccept) {
      btnAccept.addEventListener("click", function () {
        updateOrderBadge("주문 접수", "badge--success");
        appendSystemMessage(
          "[시스템] 주문(ORD-001)이 접수되었습니다.",
          "고객에게 주문 접수 안내가 전송되었습니다."
        );
        btnAccept.hidden = true;
        if (btnStartPreparing) btnStartPreparing.hidden = false;
        alert("ORD-001 주문이 정상적으로 접수되었습니다.");
      });
    }

    if (btnStartPreparing) {
      btnStartPreparing.addEventListener("click", function () {
        updateOrderBadge("제작 중", "badge--info");
        appendSystemMessage(
          "[시스템] 주문(ORD-001)의 제작이 시작되었습니다.",
          "상품 제작 및 준비가 진행 중입니다."
        );
        btnStartPreparing.hidden = true;
        if (btnReady) btnReady.hidden = false;
        alert("ORD-001 주문의 제작이 시작되었습니다.");
      });
    }

    if (btnReady) {
      btnReady.addEventListener("click", function () {
        updateOrderBadge("픽업 준비", "badge--warning");
        appendSystemMessage(
          "[시스템] 주문(ORD-001)의 픽업 준비가 완료되었습니다.",
          "고객에게 픽업 준비 완료 알림이 전송되었습니다."
        );
        btnReady.hidden = true;
        if (btnPickup) btnPickup.hidden = false;
        alert("ORD-001 주문의 픽업 준비가 완료되었습니다.");
      });
    }

    if (btnPickup) {
      btnPickup.addEventListener("click", function () {
        updateOrderBadge("픽업 완료", "badge--success");
        appendSystemMessage(
          "[시스템] 주문(ORD-001)의 픽업이 완료되었습니다.",
          "주문이 고객에게 정상적으로 인도되었습니다."
        );
        btnPickup.hidden = true;
        alert("ORD-001 주문의 픽업이 완료되었습니다.");
      });
    }

    // 우측 연동 주문 카드 클릭 시 중앙 대화창 내부 해당 위치로 스크롤 이동
    document.querySelectorAll(".admin-order-item[data-scroll-to]").forEach(function (item) {
      item.addEventListener("click", function (e) {
        if (e.target.closest("button") || e.target.closest("a")) return;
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
