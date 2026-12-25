import React from 'react';
import { sound } from '../utils/sound';

type OpeningSlideProps = {
  onStart: () => void;
};

export const OpeningSlide: React.FC<OpeningSlideProps> = ({ onStart }) => {
  return (
    <div className="slide-body opening-slide">
      <div className="eyebrow">KRUGLANSKI ET AL. (2000) · 무설문 행동 실측 테스트</div>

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
        설문지는 없습니다.
        <br />
        손동작 5번만 봅니다.
      </h1>

      <p className="hero-subtitle">
        A/B/C/D 문항을 고르는 대신 5개의 짧은 장면을 직접 조작해 보세요.
        <br />
        <strong>당신의 손이 움직인 기록</strong>으로 추진(엑셀)과 평가(브레이크) 좌표를 찍어 드립니다.
      </p>

      <div className="meta-strip">
        <span>설문 0문항</span>
        <span>·</span>
        <span>행동 5장</span>
        <span>·</span>
        <span>약 90초</span>
        <span>·</span>
        <span>100% 브라우저 로컬</span>
      </div>

      <button
        type="button"
        className="btn-primary btn-large"
        onClick={() => {
          sound.click();
          onStart();
        }}
      >
        바로 시작하기
        <span className="btn-arrow" aria-hidden="true">
          →
        </span>
      </button>

      <p className="footnote">
        * Kruglanski(2000) · Pierro(2008, 2011) 조절 모드 이론 기반 90초 체험. 서버 전송·로그인 없음.
      </p>
    </div>
  );
};
