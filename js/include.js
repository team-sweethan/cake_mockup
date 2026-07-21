(function () {
  "use strict";
  async function loadInclude(element) {
    const url = element.getAttribute("data-include");
    try {
      const response = await fetch(url, { cache: "no-cache" });
      if (!response.ok) throw new Error("HTTP " + response.status);
      element.innerHTML = await response.text();
      element.removeAttribute("data-include");
    } catch (error) {
      console.error("공통 HTML include 실패:", url, error);
      element.innerHTML = '<div class="include-error" role="alert">공통 영역을 불러오지 못했습니다: ' + url + "</div>";
    }
  }
  document.addEventListener("DOMContentLoaded", async function () {
    const targets = Array.from(document.querySelectorAll("[data-include]"));
    await Promise.all(targets.map(loadInclude));
    document.dispatchEvent(new CustomEvent("includes:loaded"));
  });
})();
