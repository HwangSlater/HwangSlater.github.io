# 문찬희 자기소개 사이트

AX 개발자 문찬희의 한 페이지 자기소개입니다. https://hwangslater.github.io

빌드 없는 정적 HTML·CSS·JS 이고, GitHub Pages 가 저장소 맨 위를 그대로 보여 줍니다.

| 파일 | 내용 |
|---|---|
| `index.html`, `404.html` | 글과 구조 |
| `tokens.css` | 색·글자·간격·움직임 값 |
| `components.css`, `detail.css` | 헤더·버튼·쪽지·카드, 상세 창 |
| `pictures.css`, `stories.css` | 카드 속 그림의 마지막 모습, 움직이는 순서 |
| `site.js` | 움직임 켜기, 상세 창 |
| `tools/stamp.py` | CSS·JS 주소 뒤의 `?v=` 를 새로 적기 |

CSS 나 JS 를 고친 뒤에는 커밋하기 전에 `python tools/stamp.py` 를 돌립니다. 주소가 바뀌어야 다시 들어온 사람의 브라우저가 옛 파일과 새 HTML 을 섞어 쓰지 않습니다.

디자인은 직접 만든 [ui-design-director](https://github.com/HwangSlater/ui-design-director) 스킬로 정했습니다. 규칙과 용어는 [DESIGN.md](DESIGN.md), 페이지 계획은 [SITE-PLAN.md](SITE-PLAN.md)에 있습니다.
