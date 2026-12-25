import React, { useEffect, useRef, useState } from 'react';
import {
  ExperimentBResult,
  HOLD_MAX_MS,
  QUALITY_MIN,
  qualityAtElapsedMs,
} from '../engine/scoring';
import { sound } from '../utils/sound';
import { BanterBar } from './Characters';

type ExperimentBProps = {
  onComplete: (result: ExperimentBResult) => void;
};

/**
 * Morphing cat sculpture SVG that refines visually as quality climbs 70% -> 99.5%
 */
const CatSculpture: React.FC<{ quality: number; holding: boolean }> = ({ quality, holding }) => {
  const stage = quality < 80 ? 1 : quality < 90 ? 2 : quality < 96 ? 3 : 4;
  return (
    <svg
      viewBox="0 0 180 124"
      className={`sculpt-svg ${holding ? 'is-chiseling' : ''} stage-${stage}`}
      aria-label={`고양이 조각상 완성도 ${quality.toFixed(1)}%`}
    >
      {/* Pedestal */}
      <rect x="34" y="104" width="112" height="14" rx="4" fill="#DDD5C5" stroke="#1A1917" strokeWidth="2" />

      {stage === 1 ? (
        /* Rough marble block */
        <g>
          <polygon
            points="54,104 58,34 86,24 118,30 126,104"
            fill="#EAE4D6"
            stroke="#1A1917"
            strokeWidth="2.8"
          />
          <line x1="68" y1="48" x2="108" y2="54" stroke="#B6AE9E" strokeWidth="2" />
          <line x1="64" y1="74" x2="112" y2="68" stroke="#B6AE9E" strokeWidth="2" />
        </g>
      ) : (
        /* Sculpted Cat */
        <g>
          {/* Ears */}
          <polygon
            points="64,46 58,20 82,36"
            fill={stage >= 4 ? '#F6C453' : stage >= 3 ? '#F4DFA6' : '#EFE8D8'}
            stroke="#1A1917"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <polygon
            points="116,46 122,20 98,36"
            fill={stage >= 4 ? '#F6C453' : stage >= 3 ? '#F4DFA6' : '#EFE8D8'}
            stroke="#1A1917"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Body/Head */}
          <path
            d="M60 104 C58 72, 60 40, 90 36 C120 40, 122 72, 120 104 Z"
            fill={stage >= 4 ? '#F6C453' : stage >= 3 ? '#F4DFA6' : '#EFE8D8'}
            stroke="#1A1917"
            strokeWidth="2.8"
          />
          {/* Eyes */}
          <circle cx="78" cy="60" r="3.4" fill="#1A1917" />
          <circle cx="102" cy="60" r="3.4" fill="#1A1917" />
          {stage >= 3 && (
            <>
              <circle cx="79.2" cy="58.8" r="1.2" fill="#FFFFFF" />
              <circle cx="103.2" cy="58.8" r="1.2" fill="#FFFFFF" />
              {/* Whiskers & cute nose */}
              <polygon points="87,66 93,66 90,70" fill="#D94E28" />
              <path d="M84 73 Q90 78 96 73" fill="none" stroke="#1A1917" strokeWidth="2" strokeLinecap="round" />
              <line x1="56" y1="66" x2="70" y2="68" stroke="#1A1917" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="124" y1="66" x2="110" y2="68" stroke="#1A1917" strokeWidth="1.8" strokeLinecap="round" />
            </>
          )}
          {stage >= 4 && (
            /* Golden Sparkles */
            <g fill="#D94E28">
              <text x="38" y="42" fontSize="16">✦</text>
              <text x="130" y="34" fontSize="14">✦</text>
              <text x="134" y="74" fontSize="12">✦</text>
            </g>
          )}
        </g>
      )}

      {/* Chisel dust particles while holding */}
      {holding && (
        <g fill="#C98A1C">
          <circle cx="46" cy="66" r="3" />
          <circle cx="136" cy="58" r="2.5" />
          <circle cx="52" cy="84" r="2" />
        </g>
      )}
    </svg>
  );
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
    sound.reveal();
    window.setTimeout(() => {
      onComplete({
        quality: finalQuality,
        holdMs: Math.round(ms),
        timedOut,
      });
    }, 450);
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
      if (ms - lastTickRef.current >= 360) {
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
      setHolding(false);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      setElapsedMs(0);
      setQuality(QUALITY_MIN);
      setHint('버튼을 꾹 누르고 있다가, 고양이 조각상이 마음에 들 때 손을 떼세요!');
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

  const banter = finished
    ? elapsedMs >= HOLD_MAX_MS
      ? { speaker: 'accel' as const, mood: 'shock' as const, line: '시간 끝날 때까지 한 번도 손을 안 떼다니...!' }
      : { speaker: 'accel' as const, mood: 'happy' as const, line: `${quality.toFixed(1)}% 고양이 조각상 출하 완료!` }
    : !holding
      ? { speaker: 'brake' as const, mood: 'idle' as const, line: '버튼을 꾹 눌러 돌덩이를 고양이로 깎아 봐. 손을 떼면 그대로 전시돼.' }
      : quality < 85
        ? { speaker: 'accel' as const, mood: 'hyped' as const, line: '오오! 형태가 금방 나온다! 85%만 넘으면 충분하지 않아?' }
        : quality < 95
          ? { speaker: 'accel' as const, mood: 'sweat' as const, line: '이미 귀여운데 아직도 깎는 거야?! 시간 줄어든다!' }
          : { speaker: 'brake' as const, mood: 'sweat' as const, line: '잠깐... 왼쪽 귀 0.1mm만 더 다듬자... 거의 완벽해...' };

  return (
    <div className="slide-body exp-slide">
      <div className="slide-tag-row">
        <span className="act-pill is-exp">퍼즐 03 · 고양이 조각상 깎기</span>
        <span className="tag-mono">마감 {remainingSec.toFixed(1)}s</span>
      </div>

      <BanterBar speaker={banter.speaker} mood={banter.mood} line={banter.line} />

      <div className="gauge-panel sculpt-panel">
        <CatSculpture quality={quality} holding={holding} />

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
          <span>70% 돌덩이</span>
          <span>85% 귀여움</span>
          <span>95% 광택</span>
          <span>99.5%</span>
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
            ? `${quality.toFixed(1)}% 전시 완료!`
            : holding
              ? '깎는 중... 손을 떼면 여기서 출하!'
              : '🔨 꾹 눌러서 고양이 조각하기'}
        </button>
        {hint && <p className="hold-hint">{hint}</p>}
      </div>
    </div>
  );
};
