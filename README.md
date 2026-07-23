# 케이크 예약·주문 쇼핑몰 정적 목업

기존 React + TypeScript + Tailwind CSS 와이어프레임을 HTML5, CSS3, Vanilla JavaScript만으로 변환한 정적 프론트엔드 목업입니다. 원본 프로젝트는 수정하거나 삭제하지 않았으며 결과물은 모두 `html-mockup/` 안에 있습니다.

## 폴더 구조

```text
html-mockup/
├─ index.html                 # 전체 30개 화면 목록
├─ README.md
├─ customer/                  # 고객 화면 17개
├─ admin/                     # 관리자 화면 13개
├─ components/                # fetch include 공통 HTML
├─ css/                       # 역할별 일반 CSS
├─ js/                        # Vanilla JavaScript
├─ images/
│  ├─ common/
│  ├─ products/
│  └─ uploads/
└─ scripts/
   ├─ generate-pages.ps1      # 화면 재생성 스크립트
   ├─ check-links.js          # Node.js 링크 검사기
   ├─ check-links.ps1         # PowerShell 링크 검사기
   └─ serve.ps1               # 의존성 없는 PowerShell 로컬 서버
```

## 실행 방법

공통 영역은 `fetch()`로 불러오므로 `file://`로 직접 열지 말고 로컬 HTTP 서버를 사용합니다.

### VS Code Live Server

1. VS Code에서 `html-mockup` 폴더를 엽니다.
2. `index.html`을 우클릭하고 **Open with Live Server**를 선택합니다.
3. Live Server 루트가 반드시 `html-mockup`이 되도록 합니다.

### Python 로컬 서버

```bash
cd html-mockup
python -m http.server 5500
```

접속 주소: `http://localhost:5500`

Windows에서 Python Launcher를 쓴다면 `py -m http.server 5500`도 사용할 수 있습니다.

Python이 없는 Windows 환경에서는 다음 대안도 사용할 수 있습니다.

```powershell
powershell -ExecutionPolicy Bypass -File scripts/serve.ps1
```

## 전체 화면 목록

고객 화면: C1 메인, C2 로그인, C3 회원가입, C4 상품 목록, C5 상품 상세, C6 일반 주문 설정, C7 주문 제작 옵션, C8 제작 승인 대기, C9 주문서·쿠폰, C10 결제, C11 주문 완료, C12 마이페이지, C13 주문 내역·상세, C14 알림, C15 후기 작성, C16 쿠폰함, C17 회원정보 수정.

관리자 화면: A1 대시보드, A2 매장 관리, A3 상품 관리, A4 상품 등록·수정, A5 주문 관리, A6 주문 상세, A7 제작·픽업 관리, A8 결제·환불 관리, A9 쿠폰 관리, A10 회원 관리, A11 후기 관리, A12 알림 관리, A13 통계.

## 공통 컴포넌트 구조

- `components/customer-header.html`: 고객 브랜드, 상품 메뉴, 로그인·마이페이지 링크
- `components/customer-footer.html`: 매장 주소, 연락처, 영업시간
- `components/admin-header.html`: 현재 관리자 화면명, 고객 화면 이동, 로그아웃
- `components/admin-sidebar.html`: 관리자 전체 메뉴

고객 페이지의 공통 영역:

```html
<div data-include="/components/customer-header.html"></div>
<main class="page-container">페이지별 콘텐츠</main>
<div data-include="/components/customer-footer.html"></div>
```

관리자 페이지는 `admin-layout` 안에서 사이드바와 헤더를 불러옵니다. `js/include.js`는 모든 `[data-include]`를 병렬로 요청하며, 실패하면 콘솔 오류와 화면용 오류 메시지를 함께 표시합니다.

## CSS 파일 역할

- `reset.css`: 기본 여백, 박스 모델, 접근성 보조 클래스
- `variables.css`: 색상, 여백, 글자 크기, 콘텐츠 폭 변수
- `common.css`: 버튼, 배지, 입력 폼, 표, 카드, 상태 단계, 모달
- `customer.css`: 고객 헤더·푸터, 상품·쿠폰·알림·주문 요약
- `admin.css`: 관리자 레이아웃, 사이드바, 헤더, 도구 모음
- `responsive.css`: 1200px 이상, 768~1199px, 767px 이하 대응

CSS 디자인에는 ID 선택자를 쓰지 않았습니다. ID는 label 연결, 모달, JavaScript 고유 제어에만 사용합니다.

## JavaScript 파일 역할

- `include.js`: 공통 HTML fetch include와 실패 예외 처리
- `common.js`: 수량 증감, 탭·필터 선택, 모달, 확인창, 필수 입력 오류, 관리자 현재 메뉴
- `customer/cart-store.js`: 장바구니와 픽업 편집 상태 저장
- `customer/product.js`: 상품 상세의 주문 시작과 장바구니 추가
- `customer/pickup.js`: 일반 상품 픽업 설정
- `customer/custom-order.js`: 주문 제작 옵션과 장바구니 저장
- `customer/order-form.js`: 주문 상품과 쿠폰 금액 처리
- `customer/chat.js`: 고객 채팅 메시지와 주문 카드 이동
- `customer/notification.js`: 고객 알림 읽음과 토스트
- `customer/account.js`: 회원가입 약관 전체 동의
- `customer/cart.js`: 장바구니 상품 렌더링, 선택, 수량 변경, 주문 이동
- `admin/status.js`: 주문·제작 상태 목업 변경
- `admin/chat.js`: 관리자 채팅과 제작 승인·거절
- `admin/notification.js`: 관리자 토스트 알림
- `admin/community.js`: 커뮤니티 게시글 제재·해제 상태 변경

JavaScript가 꺼져 있어도 기본 콘텐츠, 실제 링크, 폼, 표와 레이아웃은 표시됩니다.

## 주요 화면 흐름

- 일반 주문: 메인 → 상품 목록 → 상품 상세 → 일반 주문 설정 → 주문서·쿠폰 → 결제 → 주문 완료 → 주문 상세 → 후기 작성
- 주문 제작: 메인/상품 목록 → 상품 상세 → 주문 제작 옵션 → 제작 승인 대기 → 주문서 → 결제 → 주문 완료
- 제작 거절: 제작 승인 대기 → 주문 제작 옵션(재요청)
- 관리자: 대시보드 → 주문 관리 → 주문 상세 → 제작·픽업 관리 → 결제·환불 관리

## 링크 검사

Node.js가 있으면:

```bash
node scripts/check-links.js
```

PowerShell에서는:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/check-links.ps1
```

## Spring Boot로 옮길 때의 경로

```text
src/main/resources/
├─ static/
│  ├─ css/
│  ├─ js/
│  └─ images/
└─ templates/
   ├─ customer/
   ├─ admin/
   └─ fragments/
```

`css`, `js`, `images`는 `static/`으로 이동하고, 고객·관리자 HTML은 `templates/customer`, `templates/admin`으로 이동합니다. `components`는 `templates/fragments`로 옮겨 Thymeleaf Fragment로 선언합니다.

정적 include:

```html
<div data-include="/components/customer-header.html"></div>
```

Thymeleaf Fragment:

```html
<header th:replace="~{fragments/customer-header :: header}"></header>
```

정적 링크:

```html
<a href="/customer/product-list.html">상품 목록</a>
```

Thymeleaf 링크:

```html
<a th:href="@{/products}">상품 목록</a>
```

정적 텍스트는 서버 데이터로 바꿉니다.

```html
<h3 class="product-card__name" th:text="${product.name}">딸기 생크림 케이크</h3>
```

반복되는 상품 카드:

```html
<article class="product-card" th:each="product : ${products}">
```

상태별 영역에는 `th:if`, 선택값에는 `th:field`, 폼 전송 경로에는 `th:action`을 붙일 수 있습니다. Fragment 전환 후 정적 `fetch()` include와 `include.js`는 제거합니다.
