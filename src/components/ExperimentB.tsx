import React, { useEffect, useRef, useState } from 'react';
import {
  ExperimentBResult,
  HOLD_MAX_MS,
  QUALITY_MIN,
  qualityAtElapsedMs,
} from '../engine/scoring';
import { sound } from '../utils/sound';

type ExperimentBProps = {
  onComplete: (result: ExperimentBResult) => void;
};

export const ExperimentB: React.FC<ExperimentBProps> = ({ onComplete }) => {
  const [holding, setHolding] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [quality, setQuality] = useState(QUALITY_MIN);
  const [hint, setHint] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const startRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);
  const completedRef = useRef<boolean>(false);

  const finishWith = (ms: number, timedOut: boolean) => {
    if (completedRef.current) return;
    completedRef.current = true;
    setFinished(true);
    setHolding(false);
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const finalQuality = qualityAtElapsedMs(ms);
    setQuality(finalQuality);
    setElapsedMs(ms);
    sound.click();
    window.setTimeout(() => {
      onComplete({
        quality: finalQuality,
        holdMs: Math.round(ms),
        timedOut,
      });
    }, 340);
  };

  const startHold = () => {
    if (finished || holding || completedRef.current) return;
    setHint(null);
    setHolding(true);
    startRef.current = performance.now();
    lastTickRef.current = 0;

    const loop = (now: number) => {
      const ms = now - startRef.current;
      if (ms >= HOLD_MAX_MS) {
        finishWith(HOLD_MAX_MS, true);
        return;
      }
      setElapsedMs(ms);
      const q = qualityAtElapsedMs(ms);
      setQuality(q);
      if (ms - lastTickRef.current >= 420) {
        lastTickRef.current = ms;
        sound.tick(ms / HOLD_MAX_MS);
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  };

  const releaseHold = () => {
    if (!holding || finished || completedRef.current) return;
    const ms = performance.now() - startRef.current;
    if (ms < 160) {
      // Accidental tap protection
      setHolding(false);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      setElapsedMs(0);
      setQuality(QUALITY_MIN);
      setHint('버튼을 꾹 누르고 있다가, 원하는 완성도에서 손을 떼세요.');
      return;
    }
    finishWith(ms, false);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const remainingSec = Math.max(0, (HOLD_MAX_MS - elapsedMs) / 1000);
  const progressPct = ((quality - QUALITY_MIN) / (99.5 - QUALITY_MIN)) * 100;
  const speedPhase =
    elapsedMs < 2000
      ? '빠르게 상승 중'
      : elapsedMs < 6000
        ? '디테일 다듬는 중 (속도 저하)'
        : '수확체감 구간 (0.1%씩 미세 조정)';

  return (
    <div className="slide-body exp-slide">
      <div className="slide-tag-row">
        <span className="act-pill is-exp">장면 03 · 출하 타이밍</span>
        <span className="tag-mono">남은 시간 {remainingSec.toFixed(1)}s</span>
      </div>

      <h2 className="slide-title">어느 완성도에서 출하하시겠습니까?</h2>
      <p className="slide-context">
        아래 버튼을 꾹 누르면 완성도가 올라가고 시간도 함께 줄어듭니다.
        <strong> 이만하면 됐다 싶은 순간 손을 떼면 즉시 출하됩니다.</strong>
      </p>

      <div className="gauge-panel">
        <div className="gauge-readout">
          <span className="gauge-number">{quality.toFixed(1)}</span>
          <span className="gauge-percent">%</span>
        </div>
        <div className="gauge-bar-track" aria-hidden="true">
          <div
            className={`gauge-bar-fill ${elapsedMs >= 6000 ? 'is-diminishing' : ''}`}
            style={{ width: `${Math.max(4, progressPct)}%` }}
          />
          <div className="gauge-marker" style={{ left: '50.8%' }} title="85%" />
          <div className="gauge-marker" style={{ left: '84.7%' }} title="95%" />
        </div>
        <div className="gauge-scale-labels">
          <span>70% 초안</span>
          <span>85% 준수</span>
          <span>95% 정밀</span>
          <span>99.5%</span>
        </div>
        <div className="gauge-phase">
          {finished
            ? elapsedMs >= HOLD_MAX_MS
              ? '시간 종료 — 99.5% 강제 출하'
              : `${quality.toFixed(1)}%에서 출하 완료!`
            : holding
              ? speedPhase
              : '버튼을 길게 누르면 계기가 작동합니다'}
        </div>
      </div>

      <div className="hold-wrap">
        <button
          type="button"
          className={`hold-btn ${holding ? 'is-holding' : ''} ${finished ? 'is-done' : ''}`}
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture?.(e.pointerId);
            startHold();
          }}
          onPointerUp={(e) => {
            e.preventDefault();
            releaseHold();
          }}
          onPointerCancel={releaseHold}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault();
              startHold();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              releaseHold();
            }
          }}
          onContextMenu={(e) => e.preventDefault()}
          disabled={finished}
        >
          {finished
            ? '출하 기록 완료'
            : holding
              ? '손을 떼면 여기서 출하'
              : '꾹 눌러서 완성도 올리기'}
        </button>
        {hint && <p className="hold-hint">{hint}</p>}
      </div>
    </div>
  );
};
