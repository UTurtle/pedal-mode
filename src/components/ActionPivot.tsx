import React, { useEffect, useRef, useState } from 'react';
import { ActionPivotResult, PIVOT_MAX_MS } from '../engine/scoring';
import { sound } from '../utils/sound';
import { BanterBar } from './Characters';

type ActionPivotProps = {
  onComplete: (result: ActionPivotResult) => void;
};

export const ActionPivot: React.FC<ActionPivotProps> = ({ onComplete }) => {
  const startRef = useRef<number>(performance.now());
  const finishedRef = useRef<boolean>(false);
  const fixClicksRef = useRef<number>(0);

  const [progress, setProgress] = useState<number>(8);
  const [stalled, setStalled] = useState<boolean>(false);
  const [remainingSec, setRemainingSec] = useState<number>(PIVOT_MAX_MS / 1000);
  const [fixClicks, setFixClicks] = useState<number>(0);
  const [gearAngle, setGearAngle] = useState<number>(0);
  const [doneBanner, setDoneBanner] = useState<string | null>(null);

  const finish = (switched: boolean, timedOut: boolean, banner: string) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const elapsedMs = Math.round(performance.now() - startRef.current);
    setDoneBanner(banner);
    sound.reveal();
    window.setTimeout(() => {
      onComplete({
        switched,
        fixClicks: fixClicksRef.current,
        elapsedMs,
        timedOut,
      });
    }, 450);
  };

  useEffect(() => {
    startRef.current = performance.now();
    const interval = window.setInterval(() => {
      if (finishedRef.current) return;
      const elapsed = performance.now() - startRef.current;
      const rem = Math.max(0, (PIVOT_MAX_MS - elapsed) / 1000);
      setRemainingSec(rem);

      if (elapsed < 1500) {
        const pct = Math.min(44, 8 + (elapsed / 1500) * 36);
        setProgress((prev) => Math.max(prev, pct));
        setGearAngle((a) => a + 18);
      } else {
        setStalled(true);
        setProgress((prev) => Math.min(99, prev + 0.12));
      }

      if (elapsed >= PIVOT_MAX_MS) {
        finish(false, true, '시간 종료 — 고장 난 기계를 끝까지 붙잡고 있었습니다.');
      }
    }, 80);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFixClick = () => {
    if (finishedRef.current) return;
    sound.tick(progress / 100);
    fixClicksRef.current += 1;
    setFixClicks(fixClicksRef.current);
    setGearAngle((a) => a + 45);
    setProgress((prev) => {
      const next = Math.min(100, prev + 7.5);
      if (next >= 100) {
        finish(false, false, '톱니바퀴 기계를 끝까지 고쳐 완수했습니다!');
      }
      return next;
    });
  };

  const handleSwitch = () => {
    if (finishedRef.current) return;
    finish(true, false, '고장 난 기계를 버리고 새 집라인으로 갈아탔습니다!');
  };

  const banter = doneBanner
    ? { speaker: 'accel' as const, mood: 'happy' as const, line: doneBanner }
    : !stalled
      ? { speaker: 'accel' as const, mood: 'happy' as const, line: '기계가 아주 잘 돌아가는데? 금방 끝나겠다!' }
      : fixClicks >= 3
        ? { speaker: 'brake' as const, mood: 'sweat' as const, line: `조금만 더! 이미 ${Math.round(progress)}%야, 아까워서 못 버려!` }
        : { speaker: 'accel' as const, mood: 'hyped' as const, line: '연기 난다!! 저거 고칠 시간에 옆에 집라인 타고 넘어가자!' };

  return (
    <div className="slide-body exp-slide">
      <div className="slide-tag-row">
        <span className="act-pill is-exp">퍼즐 04 · 고장 난 톱니 기계</span>
        <span className="tag-mono">남은 시간 {remainingSec.toFixed(1)}s</span>
      </div>

      <BanterBar speaker={banter.speaker} mood={banter.mood} line={banter.line} />

      <div className={`pivot-panel ${stalled ? 'is-stalled' : ''}`}>
        <div className="gear-stage">
          <svg viewBox="0 0 260 96" className="gear-svg" aria-label="톱니바퀴 기계 상태">
            {/* Smoke puffs when stalled */}
            {stalled && !doneBanner && (
              <g className="smoke-puffs" fill="#A59E90" opacity="0.65">
                <circle cx="96" cy="22" r="9" />
                <circle cx="110" cy="14" r="12" />
                <circle cx="126" cy="20" r="8" />
                <text x="150" y="28" fontSize="16">⚡</text>
              </g>
            )}
            {/* Big Gear */}
            <g transform={`translate(95 56) rotate(${gearAngle})`}>
              <circle cx="0" cy="0" r="24" fill={stalled ? '#C98A1C' : '#2B6E63'} stroke="#1A1917" strokeWidth="2.8" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <rect
                  key={deg}
                  x="-4"
                  y="-30"
                  width="8"
                  height="8"
                  rx="2"
                  fill="#1A1917"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx="0" cy="0" r="8" fill="#FDFBF6" stroke="#1A1917" strokeWidth="2.4" />
            </g>
            {/* Small Gear */}
            <g transform={`translate(143 60) rotate(${-gearAngle * 1.4})`}>
              <circle cx="0" cy="0" r="16" fill="#26547C" stroke="#1A1917" strokeWidth="2.4" />
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <rect
                  key={deg}
                  x="-3"
                  y="-21"
                  width="6"
                  height="6"
                  rx="1.5"
                  fill="#1A1917"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx="0" cy="0" r="5" fill="#FDFBF6" stroke="#1A1917" strokeWidth="2" />
            </g>
            {/* Percentage readout on SVG */}
            <text x="242" y="66" textAnchor="end" fontFamily="monospace" fontWeight="800" fontSize="34" fill="#1A1917">
              {Math.round(progress)}%
            </text>
          </svg>
        </div>

        <div className="pivot-track">
          <div
            className={`pivot-fill ${stalled ? 'is-warn' : ''}`}
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="pivot-meta">
          <span>스패너 수리: {fixClicks}회</span>
          <span>{stalled ? '⚠ 톱니 헛도는 중' : '정상 가동 중'}</span>
        </div>
      </div>

      {!doneBanner && (
        <div className="binary-actions">
          <button type="button" className="btn-secondary-card" onClick={handleFixClick}>
            <span className="binary-label">🔧 스패너로 고치기</span>
            <span className="binary-sub">연타해서 100%까지 기어이 살린다</span>
          </button>
          <button
            type="button"
            className={`btn-secondary-card ${stalled ? 'is-accent' : ''}`}
            onClick={handleSwitch}
          >
            <span className="binary-label">🪂 버리고 집라인 전환</span>
            <span className="binary-sub">미련 없이 접고 새 길로 넘어간다</span>
          </button>
        </div>
      )}
    </div>
  );
};
