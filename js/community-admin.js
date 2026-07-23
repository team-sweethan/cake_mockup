(function () {
  "use strict";

  // 제재·해제 버튼 클릭 시 같은 행이나 패널에 있는 상태 배지를 변경한다.
  document.addEventListener("click", function (event) {
    const statusButton = event.target.closest("[data-set-status]");
    if (!statusButton || event.defaultPrevented) return;

    const scope = statusButton.closest("tr") || statusButton.closest(".admin-action-panel");
    const badge = scope && scope.querySelector("[data-status-badge]");
    if (badge) {
      badge.textContent = statusButton.dataset.setStatus;
      badge.className = statusButton.dataset.statusClass || "badge badge--info";
    }

    window.alert("목업 상태가 ‘" + statusButton.dataset.setStatus + "’(으)로 변경되었습니다.");
    toggleButton(statusButton);
  });

  // 현재 버튼과 대체 상태의 문구·속성을 서로 바꿔 다음 동작을 준비한다.
  function toggleButton(button) {
    if (button.dataset.altLabel === undefined) return;

    const currentLabel = button.textContent;
    button.textContent = button.dataset.altLabel;
    button.dataset.altLabel = currentLabel;
    swapAttribute(button, "data-set-status", "data-alt-set-status");
    swapAttribute(button, "data-status-class", "data-alt-status-class");
    swapAttribute(button, "data-confirm", "data-alt-confirm");
    swapAttribute(button, "class", "data-alt-class");
  }

  // 현재 속성값과 data-alt-* 속성값을 맞바꾼다.
  function swapAttribute(element, currentName, alternateName) {
    const currentValue = element.getAttribute(currentName) || "";
    const alternateValue = element.getAttribute(alternateName) || "";
    element.setAttribute(currentName, alternateValue);
    element.setAttribute(alternateName, currentValue);
  }
})();
