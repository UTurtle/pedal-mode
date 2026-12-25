import React, { useState } from 'react';
import { sound } from '../utils/sound';
import { AccelChar, BrakeChar } from './Characters';

type OpeningSlideProps = {
  onStart: () => void;
};

export const OpeningSlide: React.FC<OpeningSlideProps> = ({ onStart }) => {
  const [tease, setTease] = useState<'none' | 'accel' | 'brake'>('none');

  return (
    <div className="slide-body opening-slide">
      <div className="eyebrow">KRUGLANSKI ET AL. (2000) · 인터랙티브 행동 퍼즐</div>

      {/* Live interactive character stage right on Slide 01 */}
      <div className="opening-stage">
        <button
          type="button"
          className="stage-actor"
          onClick={() => {
            sound.click();
            setTease('accel');
          }}
        >
          <div className={`speech-mini is-accel ${tease === 'accel' ? 'is-pop' : ''}`}>
            {tease === 'accel' ? '그만 눌러! 빨리 시작해!' : '야, 일단 출발해!'}
          </div>
          <AccelChar mood={tease === 'accel' ? 'hyped' : 'happy'} size={78} />
          <span className="actor-tag is-accel">엑셀이 · 추진</span>
        </button>

        <div className="stage-vs">VS</div>

        <button
          type="button"
          className="stage-actor"
          onClick={() => {
            sound.flip();
            setTease('brake');
          }}
        >
          <div className={`speech-mini is-brake ${tease === 'brake' ? 'is-pop' : ''}`}>
            {tease === 'brake' ? '아직 점검 덜 끝났어!' : '잠깐, 확인부터 해!'}
          </div>
          <BrakeChar mood={tease === 'brake' ? 'sweat' : 'idle'} size={78} />
          <span className="actor-tag is-brake">브레이크 · 평가</span>
        </button>
      </div>

      <h1 className="hero-title">
        당신 머릿속의 두 녀석,
        <br />
        누가 운전대를 잡았을까?
      </h1>

      <p className="hero-subtitle">
        설문지는 없습니다. 로켓 발사·보물 상자·조각상 깎기 등 <strong>5개의 짧은 미니 퍼즐</strong>을
        직접 풀면, 두 캐릭터가 당신의 손버릇을 실시간으로 관찰해 좌표를 찍어 줍니다.
      </p>

      <div className="meta-strip">
        <span>설문 0문항</span>
        <span>·</span>
        <span>미니 퍼즐 5장</span>
        <span>·</span>
        <span>약 90초</span>
      </div>

      <button
        type="button"
        className="btn-primary btn-large"
        onClick={() => {
          sound.click();
          onStart();
        }}
      >
        첫 번째 퍼즐 열기
        <span className="btn-arrow" aria-hidden="true">
          →
        </span>
      </button>

      <p className="footnote">
        * 캐릭터를 눌러 볼 수도 있습니다. Kruglanski(2000) · Pierro(2008, 2011) 이론 기반.
      </p>
    </div>
  );
};
