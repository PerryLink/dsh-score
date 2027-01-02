# dsh-score

**임의의 GitHub 저장소나 npm 패키지에 근거 링크가 포함된 5차원 품질 스코어카드를 발급합니다 — 설치, 유지보수, 문서, 보안, 규정 준수 모든 점수를 추적 가능.**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> 툴체인 통합 안내: 본 기능은 통합 개발 CLI `dsh-dev`에 포함되었습니다(신규 워크플로는 `npx dsh-dev score` 권장). 이 저장소는 하위 호환 진입점으로 유지됩니다.

![DeepSeek Harness Web UI의 dsh-score 실제 도구 결과 카드](docs/assets/dsh-score-tool-card-2026-12-13.png)

*실제 캡처(2026-12-13, DSH `dsh-v0.3.0-rc.1`): `score` 도구가 반환한 5차원 스코어카드(총점 88/100, 등급 B, verdict healthy, `install`은 `no-evidence`로 가중치에서 제외).*

## 개요

`dsh-score`는 DeepSeek Harness용 로컬 5차원 품질 평가기입니다. GitHub 저장소 또는 npm 패키지를 입력하면 읽기 전용 `gh api`, `npm view` 및 선택적 `test_drive` 스토리지 기록만 수집해 타임스탬프와 출처 링크가 포함된 구조화 스코어카드(`schema: "dsh-score/v1"`) 또는 JSON + Markdown 리더보드를 출력합니다. 근거가 없는 차원은 추정하지 않고 `no-evidence`(0점, 가중 분모 제외)로 기록합니다.

## 빠른 시작

1. DeepSeek Harness 프로필에 `dsh-score`를 설치합니다:

```sh
dsh plugin --profile web add dsh-score
```

2. 프로필을 다시 불러와 마운트를 확인합니다:

```sh
# macOS / Linux
dsh --profile web --dump-config | grep -A2 'id: score'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: score' -Context 0,2
```

3. 대화에서 단일 평가 또는 일괄 리더보드 명령을 실행합니다:

```text
/score owner/repo
```

## 핵심 기능

- **추적 가능한 5차원 채점**: 기본 가중치는 설치 성공률 `25`, 유지보수 `20`, 문서 `20`, 보안 `20`, 규정 준수 `15`(합계 `100`, 사용자 지정 가능).
- **엄격한 근거 규율**: 각 차원에 `source`, 마스킹된 `detail`, `observedAt`을 기록하며, 근거가 없는 차원은 `no-evidence`로 표시하고 유효 가중치로 재정규화합니다.
- **일괄 리더보드 작업**: `/score <targets...>`는 `ctx.jobs`에서 `score-batch` 직렬 작업을 실행해 JSON + Markdown 리더보드(`lb_...`)를 생성합니다.
- **임베드 배지 및 5차원 JSON**: `score_badge`로 shields.io 엔드포인트, 오프라인 SVG, Markdown 스니펫, `dsh-score/badge/v1` JSON을 생성합니다.

## 작동 방식

![dsh-score 근거 수집 및 5차원 가중 채점 흐름도](docs/assets/dsh-score-flow-v5-light.svg)

대상 유형에 따라 읽기 전용 `gh api`, `npm view --json` 및 선택적 `test_drive` 스토리지를 조회한 뒤 5차원 채점기에서 가중 총점과 등급(`A`≥90, `B`≥75, `C`≥60, `D`≥40, 나머지 `F`, 근거 전무 시 `N/A`)을 계산합니다. `storageDomain`이 있으면 스코어카드(`sc_...`)와 리더보드(`lb_...`)를 저장합니다.

## 명령, 도구 및 UI

| 진입점 | 유형 | 설명 |
| :--- | :--- | :--- |
| `score` | 모델 도구 | 단일 GitHub 저장소 또는 npm 패키지 5차원 평가(`refresh: true`, `background: true` 지원) |
| `/score <targets...>` | 슬래시 명령 | 여러 대상을 일괄 평가하고 리더보드 ID(`lb_...`) 반환 |
| `score_report` | 모델 도구 | 저장된 스코어카드(`sc_...`) 또는 리더보드(`lb_...`) 조회(생략 시 최신 리더보드) |
| `score_badge` | 모델 도구 | 대상 또는 저장된 스코어카드용 shields.io 배지 및 5차원 JSON 생성 |
| `score-batch` | 백그라운드 작업 | `ctx.jobs`에서 일괄 평가를 직렬 실행하고 리더보드 저장 |

## 설정

전체 10개 설정 키와 검증 규칙은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

| 키 | 기본값 | 설명 |
| :--- | :--- | :--- |
| `probeTimeoutMs` | `60000` | 단일 `gh` / `npm` 프로브 제한 시간(ms) |
| `outputTailBytes` | `8000` | 프로브별 마스킹 출력 꼬리 상한(바이트) |
| `cacheMaxAgeMs` | `86400000` | 스코어카드 캐시 유지 시간(ms, `0`이면 비활성화) |
| `staleCommitWarnDays` | `90` | 마지막 커밋/배포 경과일 초과 시 유지보수 `warn` |
| `staleCommitFailDays` | `365` | 마지막 커밋/배포 경과일 초과 시 유지보수 `fail` |
| `maxBatchTargets` | `20` | `/score` 배치당 최대 대상 수 |
| `batchConcurrency` | `1` | 배치 동시성(API 제한 방지를 위해 기본 직렬 `1`) |
| `weights` | `{install:25, maintenance:20, documentation:20, security:20, compliance:15}` | 5차원 가중치 객체(각 `0`–`100`) |

## 보안 경계, 권한 및 알려진 제한 사항

- **읽기 전용 수집, 대상 코드 미실행**: 읽기 전용 `gh api`와 `npm view`만 실행하며 대상 패키지를 설치·빌드·실행하지 않습니다.
- **선언된 권한**: `fs:read`, `subprocess:spawn`, `network:inherit`, `native-code:none`.
- **선택적 영구 저장**: 호스트에 `storageDomain`이 없어도 평가는 메모리에서 정상 수행되며 저장만 사유와 함께 비활성화됩니다.

## 호환성

| 대상 | 지원 범위 |
| :--- | :--- |
| DeepSeek Harness | `>=0.3.0-rc.4 <0.4.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |

## 확장 및 고급 활용

- 같은 프로필에서 `dsh-test-drive`와 함께 사용하면 `install` 차원이 실제 격리 시운전 기록을 자동 반영해 `no-evidence`를 해소합니다.
- 공개 근거 인덱스로 `PerryLink/dsh-attention-index`와 연계할 수 있습니다.

## FAQ

- **`storageDomain`이 없으면 실패하나요?** 아니요. `score`는 정상적으로 결과를 반환하며 이력 저장과 `score_report` 조회만 비활성화됩니다.
- **근거가 없으면 기본 점수를 주나요?** 아니요. 측정되지 않은 차원은 항상 `no-evidence`(0점, 분모 제외)로 남습니다.
- **24시간 캐시를 건너뛰려면?** `score({ target, refresh: true })`를 호출하거나 `cacheMaxAgeMs`를 `0`으로 설정하세요.

## 생태계 및 상호운용성

`dsh-score`는 PerryLink DSH 플러그인 패밀리의 일부이며 `dsh-test-drive`, `dsh-clinic`과 함께 품질 검증 루프를 구성합니다. 전체 목록은 [docs/family.md](docs/family.md)를 확인하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check
```

라이선스: [Apache-2.0](LICENSE).
