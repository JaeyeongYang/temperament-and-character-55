# 기질과 성격 탐색 · 55문항

[웹사이트](https://jaeyeongyang.github.io/temperament-and-character-55/) · [참고 자료와 이용 조건](THIRD_PARTY_NOTICES.md)

TCI-55 연구를 참고해 독립적으로 만든 한국어 자기 탐색 질문지입니다. 공식 검사나 번역판이 아니며 신뢰도와 타당도는 검증되지 않았습니다.

**[MIT 라이선스](LICENSE)는 웹 코드에만 적용됩니다.** 문항·채점 기준·해석 문구와 이미지는 제외됩니다. [자료별 이용 조건](THIRD_PARTY_NOTICES.md)을 확인해 주세요.

## 결과 저장과 공유

- 최근 결과 한 건과 검사 일시를 브라우저의 `localStorage`에 저장합니다. 개별 답변은 저장하지 않습니다.
- `result.html#result=v1.…`에는 일곱 점수만 담깁니다. 같은 브라우저에 저장된 내 결과와 비교할 수 있습니다. 기존 `/#result=v1.…` 링크도 지원합니다.

## 개발 및 배포

- `questions.js`는 문항·채점 방향·해석 문구를, `app.js`는 채점·저장·비교·공유를 담당합니다.
- `index.html`과 `result.html`은 `_layouts/questionnaire.html`을 공유합니다. 페이지 제목은 `_data/titles.yml`에서 관리합니다.
- Node.js 24와 Python 3 환경에서 아래 명령으로 검사합니다. 테스트는 가상 응답만 사용합니다.

```sh
npm ci
npx playwright install chromium
npm run check
npm test
```

GitHub Actions는 PR과 `main`에서 Jekyll 빌드 결과를 테스트합니다. `main`에서 통과한 사이트 파일만 GitHub Pages에 배포합니다.

Dependabot은 매주 npm과 GitHub Actions 업데이트를 확인합니다. 허용된 파일만 수정한 Dependabot PR은 메이저 업데이트를 포함해 `npm audit`과 테스트를 통과하면 자동 병합됩니다.
