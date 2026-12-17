# 기질과 성격 탐색 · 55문항

[웹사이트](https://jaeyeongyang.github.io/temperament-and-character-55/) · [참고 자료와 이용 조건](THIRD_PARTY_NOTICES.md)

TCI-55 연구를 참고해 독립적으로 만든 한국어 자기 탐색 질문지입니다. 공식 검사나 번역판이 아니며 신뢰도와 타당도는 검증되지 않았습니다.

**[MIT 라이선스](LICENSE)는 웹 코드에만 적용됩니다.** 문항·채점 기준·해석 문구와 이미지는 제외됩니다. [자료별 이용 조건](THIRD_PARTY_NOTICES.md)을 확인해 주세요.

## 개발 및 배포

- `questions.js`에 문항·채점 방향·해석 문구를, `app.js`에 결과 계산과 공유 로직을 정의합니다.
- 결과 링크의 `#result=v1`에는 일곱 점수만 담깁니다. 채점 방식을 변경할 때는 기존 링크와의 호환성을 확인하세요.
- 로컬에서는 Jekyll을 설치한 뒤 `jekyll serve`로 실행합니다. `main`에 푸시하면 GitHub Pages에 배포됩니다.
