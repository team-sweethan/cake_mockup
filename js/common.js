(function () {
  "use strict";

  // 현재 URL과 일치하는 링크를 찾아 접근성 속성과 활성 메뉴 클래스를 적용한다.
  function markNavigation() {
    const current = location.pathname.replace(/\\/g, "/");
    document.querySelectorAll("a[href]").forEach(function (link) {
      const target = new URL(link.href, location.href).pathname;
      if (target === current) link.setAttribute("aria-current", "page");
    });
    document.querySelectorAll(".admin-sidebar__link").forEach(function (link) {
      if (new URL(link.href, location.href).pathname === current) link.classList.add("is-current");
    });
    const title = document.body.dataset.pageTitle;
    const titleNode = document.querySelector("[data-current-title]");
    if (title && titleNode) titleNode.textContent = title + " 관리";
  }

  // 같은 data-select-group 안에서 하나의 버튼만 선택 상태로 만든다.
  function selectButton(button) {
    const group = button.closest("[data-select-group]");
    if (!group) return;
    group.querySelectorAll("button").forEach(function (item) { item.classList.remove("is-active"); item.setAttribute("aria-pressed", "false"); });
    button.classList.add("is-active");
    button.setAttribute("aria-pressed", "true");
  }

  // data-min과 data-max 범위 안에서 화면의 수량 값을 변경한다.
  function changeQuantity(button) {
    const wrap = button.closest("[data-quantity]");
    const output = wrap && wrap.querySelector("[data-quantity-value]");
    if (!output) return;
    const min = Number(wrap.dataset.min || 1);
    const max = Number(wrap.dataset.max || 99);
    const next = Math.min(max, Math.max(min, Number(output.textContent) + Number(button.dataset.quantityChange)));
    output.textContent = String(next);
  }

  // 선택한 탭 버튼과 연결된 패널만 화면에 표시한다.
  function activateTab(button) {
    const tabs = button.closest("[data-tabs]");
    if (!tabs) return;
    const id = button.dataset.tab;
    tabs.querySelectorAll("[data-tab]").forEach(function (tab) { tab.classList.toggle("is-active", tab === button); tab.setAttribute("aria-selected", String(tab === button)); });
    tabs.querySelectorAll("[data-tab-panel]").forEach(function (panel) { panel.hidden = panel.dataset.tabPanel !== id; });
  }

  // data-modal-open 값과 같은 id를 가진 모달을 열고 첫 입력 가능 요소에 포커스한다.
  function openModal(id) { const modal = document.getElementById(id); if (modal) { modal.hidden = false; const focusable = modal.querySelector("button,input,a"); if (focusable) focusable.focus(); } }

  // 닫기 버튼이 포함된 가장 가까운 모달을 숨긴다.
  function closeModal(button) { const modal = button.closest(".modal"); if (modal) modal.hidden = true; }

  // required 필드를 검사하고 유효하지 않은 입력 아래에 오류 메시지를 생성한다.
  function validateForm(form) {
    let valid = true;
    form.querySelectorAll("[required]").forEach(function (field) {
      const group = field.closest(".form-group") || field.parentElement;
      let error = group.querySelector(".form-error[data-generated]");
      if (!field.checkValidity()) {
        valid = false;
        if (!error) { error = document.createElement("div"); error.className = "form-error"; error.dataset.generated = "true"; group.appendChild(error); }
        error.textContent = "필수 입력값을 확인해 주세요.";
      } else if (error) error.remove();
    });
    return valid;
  }

  // document에서 클릭을 한 번 감지해 data 속성에 맞는 공통 동작으로 전달한다.
  document.addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.matches("[data-select]")) selectButton(button);
    if (button.matches("[data-quantity-change]")) changeQuantity(button);
    if (button.matches("[data-tab]")) activateTab(button);
    if (button.dataset.modalOpen) openModal(button.dataset.modalOpen);
    if (button.matches("[data-modal-close]")) closeModal(button);
    if (button.dataset.confirm && !window.confirm(button.dataset.confirm)) event.preventDefault();
  });

  // data-mock-form 폼은 서버 전송 대신 검증 후 지정된 목업 화면으로 이동한다.
  document.addEventListener("submit", function (event) {
    const form = event.target;
    if (!form.matches("[data-mock-form]")) return;
    event.preventDefault();
    if (validateForm(form)) {
      const destination = form.dataset.successUrl;
      if (destination) location.href = destination; else window.alert(form.dataset.successMessage || "목업 상태로 처리되었습니다.");
    }
  });

  // 기본 HTML과 비동기로 불러온 공통 컴포넌트 양쪽에 현재 메뉴 표시를 적용한다.
  document.addEventListener("includes:loaded", markNavigation);
  document.addEventListener("DOMContentLoaded", markNavigation);
})();
