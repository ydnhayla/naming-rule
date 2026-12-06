# 파일명 규칙소 (Naming Rule Lab)

직장인·프리랜서·PM을 위한 **실무 파일명 규칙 생성기**입니다.
프로젝트명과 문서 종류를 고르면 표준 파일명, 예시 5개, 폴더 트리(00_공통~90_보관),
팀 공유용 규칙표(Markdown/HTML)를 바로 복사할 수 있습니다.

- 사이트: https://ydnhayla.github.io/naming-rule/
- 가이드: [파일명 규칙 5원칙](guide/rules.html) · [직군별 프리셋](guide/presets.html) · [폴더 정리](guide/folders.html)

## 특징

- **서버 없음**: 모든 계산은 브라우저에서만 이루어지고, 입력값은 전송·저장되지 않습니다.
- **설치 없음**: 정적 HTML/CSS/JS. 빌드 도구나 외부 라이브러리를 쓰지 않습니다.
- **실무 검사**: Windows 금지 문자·예약어, 255자 제한, 경로 260자, 구분자 충돌을 확인합니다.
- **복사 3종**: 파일명, 예시 5개, 폴더 트리, 규칙표.
- **가이드**: 5원칙, 직군별 추천 프리셋, 폴더 구조, FAQ 10문항.
- **다크 모드**: 운영체제 설정을 따릅니다.

## 파일 구성

| 경로 | 설명 |
| --- | --- |
| `index.html` | 생성기·폴더 트리·규칙표·FAQ |
| `guide/rules.html` | 실무 파일명 규칙 5원칙 |
| `guide/presets.html` | 부서·직군별 추천 프리셋 |
| `guide/folders.html` | 폴더 정리 가이드 |
| `about.html` / `privacy.html` | 소개 / 개인정보처리방침 |
| `assets/css/style.css` | 전체 스타일 (직접 작성) |
| `assets/js/app.js` | 생성기 로직 (직접 작성) |
| `sitemap.xml` / `robots.txt` | 검색엔진 안내 |

## 로컬에서 보기

정적 파일이므로 아무 정적 서버로 열면 됩니다.

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## 저작권

코드·문구·SVG 아이콘·공유 이미지를 모두 이 사이트를 위해 직접 작성했습니다.
외부 글·이미지·스크린샷·오픈소스 코드를 복사하지 않았습니다.
