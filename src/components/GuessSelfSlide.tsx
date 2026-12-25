import React, { useRef, useState } from 'react';
import { clamp, SelfGuess } from '../engine/scoring';
import { sound } from '../utils/sound';

type GuessSelfSlideProps = {
  onComplete: (guess: SelfGuess) => void;
};

export const GuessSelfSlide: React.FC<GuessSelfSlideProps> = ({ onComplete }) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const [point, setPoint] = useState<{ a: number; l: number } | null>(null);

  const updatePointFromEvent = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = clamp((clientX - rect.left) / rect.width, 0, 1);
    const relY = clamp((clientY - rect.top) / rect.height, 0, 1);
    const a = Math.round(relX * 100);
    const l = Math.round((1 - relY) * 100);
    setPoint({ a, l });
  };

  return (
    <div className="slide-body reveal-slide">
      <div className="slide-tag-row">
        <span className="act-pill is-science">결과 공개 직전 · 1초 예상</span>
        <span className="tag-mono">
          {point ? `예상 L ${point.l} · A ${point.a}` : '좌표를 탭하세요'}
        </span>
      </div>

      <h2 className="slide-title">결과 전에, 스스로 어느 쪽 같나요?</h2>
      <p className="slide-context">
        아래 2차원 좌표 위에서 <strong>내가 생각하는 내 위치</strong>를 한 곳만 콕 찍어 보세요.
        방금 5번의 손동작이 기록한 진짜 좌표와 바로 비교해 드립니다.
      </p>

      <div className="guess-pad-wrap">
        <div className="guess-axis-top">↑ 추진 높음 (일단 밀어붙임)</div>
        <div
          ref={padRef}
          className="guess-pad"
          role="slider"
          aria-label="내가 생각하는 추진-평가 위치 찍기"
          aria-valuetext={point ? `추진 ${point.l}, 평가 ${point.a}` : '선택 안 됨'}
          tabIndex={0}
          onPointerDown={(e) => {
            sound.click();
            updatePointFromEvent(e.clientX, e.clientY);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              sound.click();
              setPoint((prev) => prev ?? { a: 50, l: 50 });
            }
          }}
        >
          <div className="guess-crosshair-x" />
          <div className="guess-crosshair-y" />

          <span className="guess-quad q-tl">불도저 개척</span>
          <span className="guess-quad q-tr">과열 쌍엔진</span>
          <span className="guess-quad q-bl">절전 관망</span>
          <span className="guess-quad q-br">설계도 수집</span>

          {point ? (
            <div
              className="guess-pin"
              style={{ left: `${point.a}%`, top: `${100 - point.l}%` }}
            >
              <span className="guess-pin-tag">내 예상</span>
            </div>
          ) : (
            <div className="guess-empty-hint">여기를 탭해서 위치 찍기</div>
          )}
        </div>
        <div className="guess-axis-bottom">
          <span>← 평가 낮음</span>
          <span>평가 높음 (꼼꼼히 따짐) →</span>
        </div>
      </div>

      <button
        type="button"
        className="btn-primary"
        disabled={!point}
        onClick={() => {
          if (!point) return;
          sound.click();
          onComplete({ guessedL: point.l, guessedA: point.a });
        }}
      >
        {point ? '실제 손동작 좌표와 비교하기 →' : '좌표 위 한 곳을 먼저 찍어 주세요'}
      </button>
    </div>
  );
};
