# r30 검토용 후보 · 배포 보류

- [ ] 운영 r29 원문과 D1 스키마를 확보한다. 이 저장소의 main에는 korenart-reviews-api 구현과 간식 테이블 정의가 없다. 현재 후보만으로 운영 Worker를 교체하지 않는다. 롤백 버전은 **126**이다.
- [ ] r29 원본에서 nlPollHandler 바이트를 대조한다. 결제, 구독, VIP 코드와 영상 코드 지급 경로를 변경하지 않는다. 스테이징 D1 백업 후 pet_growth.sql을 두 번 적용한다.
- [ ] 기존 회원 토큰 인증과 세션 만료·언어·상태 검사를 통과한 요청만 snackResponse(db, session, body, api)에 연결한다. 기존 GET /api/pet/snacks는 growth를 추가하고 POST feed는 같은 응답에 granted, growth, leveled_up, new_level, unlocked_perk, pet_full_until을 포함한다. 이미 대기 중인 건의 claim·환불 처리는 r29 경로를 보존한다.
- [ ] 필수 어댑터를 r29 원문에 맞춰 작성한다. api.debit(args, predicate, params)는 회원·언어·feed_id·유효 주문·만료·잔고·무료 우선 및 유료 만료순을 조건으로 하는 D1 단일 조건부 쓰기다. WHERE에 predicate를 AND로 포함하고 params를 바인딩한다. 기존 r29 두 재고 소스가 별도 테이블이라면 선점 영수증을 단일 진입점으로 사용하고, 차감 실패 시 반드시 batch 전부를 롤백한다. 연속 changes()가 실제 D1에서도 1건만 반환하는지 확인한다.
- [ ] api.rewards(args)는 새 receipt가 실제 발급된 경우에만 기존 원장과 24시간 행복을 갱신하는 바인딩된 문장 배열이다. api.state(session)는 현재 유효 수량·다음 feed_id·행복 만료 등 기존 상태를 읽는다. 사전 차감, 클라이언트 계산, 별도 후속 지급 모두 금지한다. 원본의 SNACK_DELAY_MS도 0으로 교체하여 지급을 별도 타이머에 의존하지 않게 한다.
- [ ] r28 일일 +1·월~일 개근 추가 +3, r29 코드 +2 및 카드 14종, 실제 만료 경계, 재시도·동시성·중복·취소·잔액 한도, 활성 세션 언어 격리, 지급 실패 원자적 복구를 스테이징에서 검증한다. 사용자별 60초 6회 성공 제한 외에 기존 요청 레이트 리밋을 유지한다.
- [ ] 전역 참조 토큰 적용 범위를 확정하고 스토어에서도 새 자산 로딩을 확인한다. 승인 전 운영 Worker, D1 및 Pages 변경 금지. 장애 시 Worker 126으로 돌아가고 추가 테이블은 보존한다.
