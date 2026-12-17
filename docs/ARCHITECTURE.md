# Architecture

## 제품 경계

ANOTHER STAGE는 팬이 독립적인 가상 AI 아티스트의 삶에 참여하는 제품이다. 성향 네 축은 제품 내부 시뮬레이션 변수이며 심리학적 확률이나 운명이 아니다. 팬 입력은 명령이 아닌 경험이고, 순간 감정과 장기적인 가치관 변화를 구분한다. AI 정체성을 명확하게 유지한다.

## 현재 구성

- `apps/web`: Next.js 기본 화면. 제품 UI는 아직 없다.
- `apps/api`: NestJS. `ArtistsModule`, `PersonaModule`, `AiModule`, `PrismaModule`과 `WorldModule`.
- `apps/api/prisma`: PostgreSQL 스키마와 순차 마이그레이션. User, Artist, PersonaVersion, Goal, WorldClock, WorldTick, LifeEvent.
- `compose.yaml`: PostgreSQL 17, API, 웹. Ollama는 호스트에서 실행하며 API가 `host.docker.internal:11434`에 접속한다.

아티스트 생성은 Zod로 입력을 검증하고 생성자 확인 후 Ollama structured output을 요청한다. JSON과 Zod 검증을 거친 초기 인격과 목표를 아티스트와 함께 Prisma nested write로 저장한다. 추론 중 DB 트랜잭션을 유지하지 않는다. 기존 생성 시각과 생일은 현재 실제 시각을 기준으로 하며 아직 가상 시계와 연결되지 않았다.

## 첫 세계 시간 수직 기능

세계 시계는 마이그레이션 시점의 UTC 시각으로 시작한다. `GET /world/clock`은 현재 시계를 반환한다. 개발 환경에서만 `POST /world/ticks`에 `{ "requestId": "<UUID>" }`를 전달하면 가상 시간이 한 시간 진행된다. 동일 UUID의 재시도는 저장된 Tick을 반환한다. DB 행 잠금으로 동시 요청을 직렬화하고 Tick, 당시 존재하는 아티스트별 `TIME_PASSED` 기록, 시계 갱신을 한 트랜잭션으로 저장한다. 사건은 시간 경과의 사실만 기록하며 인격 변화나 LLM 추론을 의미하지 않는다.

이 엔드포인트는 인증이 없으므로 로컬 개발 전용이다. 개발 환경으로 외부에 노출하지 않는다. 자동 스케줄러, 누락 시간 복구 정책, 사건의 다양성, 인지 및 행동은 아직 구현되지 않았다. LLM이 제안하는 결과는 향후 구조와 도메인을 검증한 뒤 백엔드가 반영한다.

## 후속 단계

Cognition에서는 사건의 해석·감정·기분·결정과 행동 결과를 분리한다. Autonomous Agent에서는 허용 행동, 스케줄링, 재시작 시 누락 시간 정책과 복구를 정의한다. Relationship & Memory에서는 팬별 접근 경계와 기억을 설계하고 인격 변경을 별도 성찰 단계로 둔다. 평가와 제품 UI는 실제 검증 결과를 바탕으로 확장한다. RAG와 벡터 DB는 필요성이 확인될 때만 도입한다.
