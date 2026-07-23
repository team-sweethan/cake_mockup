# 커뮤니티 화면 작업 전달사항

## 작업 원칙

- `main`에서 받은 기존 공용 파일은 수정하지 않았습니다.
- 기존 CSS와 공용 컴포넌트를 재사용했습니다.
- 관리자 커뮤니티 동작은 기존 `js/admin/admin.js`를 변경하지 않고 `js/admin/community-admin.js`로 분리했습니다.

## 추가된 파일

### 고객 화면

- `customer/community-list.html`: 커뮤니티 목록
- `customer/community-detail.html`: 게시글 상세 및 댓글
- `customer/community-form.html`: 게시글 작성·수정 폼

### 관리자 화면

- `admin/community.html`: 커뮤니티 게시글 관리 목록
- `admin/community-detail.html`: 게시글 상세, 댓글, 신고 및 제재 관리

### JavaScript

- `js/admin/community-admin.js`: 관리자 게시글 제재·해제 상태를 표현하는 커뮤니티 전용 목업 동작

## 프론트엔드 연결 요청

기존 고객 헤더, 관리자 사이드바 및 메인 화면 목록은 수정하지 않았습니다. 프론트엔드 최신 코드 기준으로 다음 경로를 메뉴와 라우팅에 연결해 주세요.

- 고객 커뮤니티: `/customer/community-list.html`
- 관리자 커뮤니티: `/admin/community.html`

## 현재 구현 범위

현재 화면은 정적 목업입니다.

- 목록, 상세, 작성·수정 화면 UI
- 게시글 분류 UI
- 댓글 작성 영역
- 관리자 게시글 상태 및 제재·해제 UI
- 삭제 확인창 및 목업 화면 이동

## API 연동 시 필요한 작업

- 게시글 목록 조회, 검색, 분류 필터 및 페이지네이션
- 게시글 등록, 조회, 수정 및 삭제
- 이미지 업로드와 최대 5장 제한 검증
- 좋아요 등록 및 취소
- 댓글 등록 및 삭제
- 작성자 권한에 따른 수정·삭제 버튼 노출
- 관리자 게시글 제재·해제 및 신고 내역 조회
- 로그인·권한 상태 연동
