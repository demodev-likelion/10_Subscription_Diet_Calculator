# 10_Subscription_Diet_Calculator

Claude Code 강의 Chapter 10 결과물입니다. Supabase를 데이터베이스로 사용해 개인 구독 서비스를 등록하고 월간 지출과 결제 일정을 관리하는 웹앱입니다.

## 프로젝트 개요

- 목적: 구독 서비스 지출을 한눈에 보고 정리하는 개인 지출 관리 도구 제작
- 학습 포인트: Supabase Auth, DB CRUD, Server Actions, 캘린더 UI, 리포트 화면, Vercel 환경 변수 설정
- 데모: https://demodev-likelion-subscription-diet.vercel.app
- 원본 레포: https://github.com/swan-crypto/gudok

## 주요 기능

- 회원가입/로그인
- 구독 서비스 등록, 수정, 삭제
- 서비스 프리셋과 직접 입력
- 월간 예상 지출과 연간 환산 금액 계산
- 다음 결제 예정 목록
- 결제 캘린더
- 월간 지출 리포트

## 기술 스택

- Next.js
- React
- TypeScript
- Tailwind CSS
- Supabase
- React Icons

## 환경 변수

```bash
NEXT_PUBLIC_SUPABASE_URL=Supabase_프로젝트_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=Supabase_Anon_Key
```

## 실행 방법

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`을 열어 확인합니다.

## 주요 명령어

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## 강의 활용 포인트

이 프로젝트는 Supabase를 붙인 DB 기반 앱의 기본 구조를 보여줍니다. 인증, 테이블 설계, CRUD, 시각화, 배포 환경 변수 설정을 함께 확인할 수 있는 Chapter 10 참고 결과물입니다.
