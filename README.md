# WorkOS — 업무 종합 현황 대시보드

기업용 SaaS 스타일 업무 운영 대시보드. 순수 HTML/CSS/JS, 빌드 불필요.

## 실행 방법

```
index.html 브라우저에서 열기  (또는 VS Code Live Server)
```

## GitHub Pages 배포

1. 저장소에 4개 파일 업로드
2. Settings → Pages → Source: main / root
3. `https://<user>.github.io/<repo>/` 접속

## 기술 스택

| 라이브러리 | 버전 | 용도 |
|---|---|---|
| Chart.js | 4.4.1 | 차트 |
| Font Awesome | 6.5.0 | 아이콘 |
| Google Fonts (DM Sans, DM Mono) | — | 폰트 |

## 주요 기능

- KPI 카드 6종 (카운트업 애니메이션)
- 데일리 브리핑 (shimmer → AI 결과)
- To-do 목록 (추가·완료·삭제·필터·LocalStorage)
- 프로젝트 진행률 바 + 차트
- 월간 캘린더 (월 이동, 일정 도트)
- 생산성 분석 차트 3종 (탭 전환)
- 협업 현황 + 회의 수락/거절
- AI 어시스턴트 패널 (빠른 액션 + 채팅)
- 다크/라이트 모드 토글 (LocalStorage)
- 사이드바 접기/펼치기
- 반응형 (1400/1100/900/600px)
