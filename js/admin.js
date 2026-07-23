(function () {
  "use strict";

  // data-set-status 버튼으로 같은 행이나 패널의 관리자 상태 배지를 갱신한다.
  document.addEventListener("click", function (event) {
    const status = event.target.closest("[data-set-status]");
    if (!status) return;
    const scope = status.closest("tr") || status.closest(".panel");
    const badge = scope && scope.querySelector("[data-status-badge]");
    if (badge) { badge.textContent = status.dataset.setStatus; badge.className = "badge badge--info"; }
    window.alert("목업 상태가 ‘" + status.dataset.setStatus + "’(으)로 변경되었습니다.");
  });

  // DOM이 준비되면 현재 화면에 존재하는 관리자 전용 기능만 초기화한다.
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

    // 제작 승인 / 거절 처리 목업 버튼
    const btnApprove = document.getElementById("btnApproveOrder");
    const btnReject = document.getElementById("btnRejectOrder");
    const badge001 = document.getElementById("orderStatusBadge001");
    const actionBtns001 = document.getElementById("orderActionBtns001");

    if (btnApprove && chatMessages) {
      btnApprove.addEventListener("click", function () {
        if (badge001) {
          badge001.textContent = "결제 대기";
          badge001.className = "badge badge--info";
        }
        const sysMsg = document.createElement("div");
        sysMsg.className = "chat-msg chat-msg--system";
        sysMsg.innerHTML = '<div class="chat-msg__content"><strong>[시스템] 주문(ORD-001) 제작 승인이 완료되었습니다.</strong><br>고객 대화방에 주문서 작성 및 결제 안내 버튼 메시지가 전송되었습니다.</div>';
        chatMessages.appendChild(sysMsg);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        alert("ORD-001 주문 제작이 승인되었습니다!");
      });
    }

    if (btnReject && chatMessages) {
      btnReject.addEventListener("click", function () {
        if (badge001) {
          badge001.textContent = "제작 거절됨";
          badge001.className = "badge badge--danger";
        }
        const sysMsg = document.createElement("div");
        sysMsg.className = "chat-msg chat-msg--system";
        sysMsg.innerHTML = '<div class="chat-msg__content"><strong>[시스템] 주문(ORD-001) 제작이 거절되었습니다.</strong><br>사유: 일정 마감 또는 제작 불가 옵션</div>';
        chatMessages.appendChild(sysMsg);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        alert("ORD-001 주문 제작이 거절 처리되었습니다.");
      });
    }

    // 우측 연동 주문 카드 클릭 시 중앙 대화창 내부 해당 위치로 스크롤 이동
    document.querySelectorAll(".admin-order-item[data-scroll-to]").forEach(function (item) {
      item.addEventListener("click", function (e) {
        if (e.target.closest("button") || e.target.closest("a")) return; // 버튼/링크 클릭 시 스크롤 이동 예외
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

    // 실시간 토스트 알림 팝업 기능
    function showAdminToast(message, linkUrl) {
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

    // 관리자 페이지 접속 1.2초 후 토스트 알림 목업 자동 시연
    setTimeout(function () {
      showAdminToast("💬 [신규 채팅 문의] 김철수: 파란색 레터링 가능한가요?", "/admin/chats.html");
    }, 1200);
  });
})();
