(function () {
  "use strict";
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
  function selectButton(button) {
    const group = button.closest("[data-select-group]");
    if (!group) return;
    group.querySelectorAll("button").forEach(function (item) { item.classList.remove("is-active"); item.setAttribute("aria-pressed", "false"); });
    button.classList.add("is-active");
    button.setAttribute("aria-pressed", "true");
  }
  function changeQuantity(button) {
    const wrap = button.closest("[data-quantity]");
    const output = wrap && wrap.querySelector("[data-quantity-value]");
    if (!output) return;
    const min = Number(wrap.dataset.min || 1);
    const max = Number(wrap.dataset.max || 99);
    const next = Math.min(max, Math.max(min, Number(output.textContent) + Number(button.dataset.quantityChange)));
    output.textContent = String(next);
  }
  function activateTab(button) {
    const tabs = button.closest("[data-tabs]");
    if (!tabs) return;
    const id = button.dataset.tab;
    tabs.querySelectorAll("[data-tab]").forEach(function (tab) { tab.classList.toggle("is-active", tab === button); tab.setAttribute("aria-selected", String(tab === button)); });
    tabs.querySelectorAll("[data-tab-panel]").forEach(function (panel) { panel.hidden = panel.dataset.tabPanel !== id; });
  }
  function openModal(id) { const modal = document.getElementById(id); if (modal) { modal.hidden = false; const focusable = modal.querySelector("button,input,a"); if (focusable) focusable.focus(); } }
  function closeModal(button) { const modal = button.closest(".modal"); if (modal) modal.hidden = true; }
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
  document.addEventListener("submit", function (event) {
    const form = event.target;
    if (!form.matches("[data-mock-form]")) return;
    event.preventDefault();
    if (validateForm(form)) {
      const destination = form.dataset.successUrl;
      if (destination) location.href = destination; else window.alert(form.dataset.successMessage || "목업 상태로 처리되었습니다.");
    }
  });
  document.addEventListener("includes:loaded", markNavigation);
  document.addEventListener("DOMContentLoaded", markNavigation);
})();
