import React from 'react';
import { sound } from '../utils/sound';

type OpeningSlideProps = {
  onStart: () => void;
};

export const OpeningSlide: React.FC<OpeningSlideProps> = ({ onStart }) => {
  return (
    <div className="slide-body opening-slide">
      <div className="eyebrow">KRUGLANSKI ET AL. (2000) · 조절 모드 이론 2분 체험</div>

      <div className="pedal-hero" aria-hidden="true">
        <div className="pedal-unit pedal-accel">
          <div className="pedal-cap">
            <span className="pedal-code">LOCOMOTION</span>
            <span className="pedal-name">엑셀 · 추진</span>
          </div>
          <span className="pedal-desc">일단 움직이고 앞으로 미는 힘</span>
        </div>
        <div className="pedal-plus">×</div>
        <div className="pedal-unit pedal-brake">
          <div className="pedal-cap">
            <span className="pedal-code">ASSESSMENT</span>
            <span className="pedal-name">브레이크 · 평가</span>
          </div>
          <span className="pedal-desc">비교·검증하고 최선을 찾는 힘</span>
        </div>
      </div>

      <h1 className="hero-title">
        머릿속에는
        <br />
        두 개의 페달이 있다.
      </h1>

      <p className="hero-subtitle">
        우리는 흔히 사람을 ‘실행형’과 ‘신중형’으로 나눕니다.
        <br />
        하지만 심리학 연구는 이 둘이 반대가 아니라 <strong>서로 독립된 두 엔진</strong>이라고 말합니다.
      </p>

      <div className="meta-strip">
        <span>15장 슬라이드</span>
        <span>·</span>
        <span>약 2분</span>
        <span>·</span>
        <span>100% 브라우저 로컬 계산</span>
      </div>

      <button
        type="button"
        className="btn-primary btn-large"
        onClick={() => {
          sound.click();
          onStart();
        }}
      >
        테스트 시작하기
        <span className="btn-arrow" aria-hidden="true">
          →
        </span>
      </button>

      <p className="footnote">
        * 선택지 응답 8장과 짧은 행동 실험 3장을 합산합니다. 별도 로그인이나 서버 전송은 없습니다.
      </p>
    </div>
  );
};
