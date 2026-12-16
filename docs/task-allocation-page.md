# 작업 분할 페이지 교체

Leaderboard의 **작업 분할** 탭은 ETRI 제공 HTML을 iframe으로 표시합니다.
사이트 주소는 `/#/leaderboard/task-allocation`입니다.

현재 파일은 `leaderboard_llmtd_board_delivery_20261216.zip`의
`page_now/llmtd_board.html` 원본입니다. 예시 결과는 게시하지 않습니다.

## 새 결과 페이지 반영

1. ETRI에서 결과가 반영된 새 `llmtd_board.html`을 받습니다.
2. `frontend/public/llmtd/llmtd_board.html`을 새 파일로 교체합니다.
3. 기존 사이트 배포 절차로 빌드·배포합니다.
4. Leaderboard의 작업 분할 탭에서 트랙 O와 D를 확인합니다.
   이전 내용이 보이면 페이지의 **새로고침** 버튼을 누릅니다.

현재 제공 파일은 외부 파일과 JavaScript 없이 동작합니다. JSON 파일을 교체해도
HTML은 자동으로 갱신되지 않으므로, 이 연결 방식에서는 HTML을 교체해야 합니다.
추후 제공 형식에 JavaScript나 외부 파일이 추가되면 iframe 설정과 배포 파일 구성을
함께 검토해야 합니다.
