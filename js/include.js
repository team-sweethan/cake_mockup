(function () {
  "use strict";

  // data-include 속성에 지정된 공통 HTML을 현재 요소 안에 삽입한다.
  async function loadInclude(element) {
    const url = element.getAttribute("data-include");

    try {
      // 항상 최신 공통 컴포넌트를 가져오도록 브라우저 캐시를 사용하지 않는다.
      const response = await fetch(url, { cache: "no-cache" });
      if (!response.ok) throw new Error("HTTP " + response.status);

      element.innerHTML = await response.text();

      // 같은 요소가 다시 처리되지 않도록 로딩이 끝난 속성을 제거한다.
      element.removeAttribute("data-include");
    } catch (error) {
      // 공통 영역 로딩에 실패하면 콘솔과 실제 화면에 오류를 표시한다.
      console.error("공통 HTML include 실패:", url, error);
      element.innerHTML = '<div class="include-error" role="alert">공통 영역을 불러오지 못했습니다: ' + url + "</div>";
    }
  }

  // 초기 HTML 구조가 준비되면 모든 공통 컴포넌트를 동시에 불러온다.
  document.addEventListener("DOMContentLoaded", async function () {
    const targets = Array.from(document.querySelectorAll("[data-include]"));
    await Promise.all(targets.map(loadInclude));

    // 헤더와 사이드바가 필요한 다른 스크립트에 로딩 완료를 알린다.
    document.dispatchEvent(new CustomEvent("includes:loaded"));
  });
})();
