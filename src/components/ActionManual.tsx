import React, { useRef, useState } from 'react';
import { ActionManualResult } from '../engine/scoring';
import { sound } from '../utils/sound';
import { BanterBar } from './Characters';

type ActionManualProps = {
  onComplete: (result: ActionManualResult) => void;
};

const CHECKS = [
  { id: 1, label: '연료 탱크 압력', okText: '정상 (98%)', icon: '⛽' },
  { id: 2, label: '발사 각도 보정', okText: '90.0° 정렬', icon: '📐' },
  { id: 3, label: '기상 풍속 확인', okText: '맑음 · 안전', icon: '🌤' },
] as const;

export const ActionManual: React.FC<ActionManualProps> = ({ onComplete }) => {
  const startRef = useRef<number>(performance.now());
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [launched, setLaunched] = useState<boolean>(false);

  const toggleCheck = (id: number) => {
    if (launched) return;
    sound.flip();
    setChecked((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const handleLaunch = () => {
    if (launched) return;
    setLaunched(true);
    sound.reveal();
    const pagesRead = checked.size;
    const elapsedMs = Math.round(performance.now() - startRef.current);
    window.setTimeout(() => {
      onComplete({ pagesRead, elapsedMs });
    }, 620);
  };

  const count = checked.size;
  const banter = launched
    ? count === 0
      ? { speaker: 'brake' as const, mood: 'shock' as const, line: '점검 0개로 진짜 발사해 버리네요?!' }
      : count === 3
        ? { speaker: 'brake' as const, mood: 'smug' as const, line: '3가지 완벽 점검! 교과서 같은 발사입니다.' }
        : { speaker: 'accel' as const, mood: 'hyped' as const, line: '적당히 봤으면 출발! 완벽한 타이밍!' }
    : count === 0
      ? { speaker: 'accel' as const, mood: 'hyped' as const, line: '점검표는 장식이야! 빨간 버튼 바로 눌러!' }
      : count < 3
        ? { speaker: 'brake' as const, mood: 'sweat' as const, line: `좋아, ${count}/3 확인했어. 나머지 ${3 - count}개도 마저 점검하자!` }
        : { speaker: 'brake' as const, mood: 'happy' as const, line: '모든 램프가 초록불이야. 이제 안심하고 발사해!' };

  return (
    <div className="slide-body exp-slide">
      <div className="slide-tag-row">
        <span className="act-pill is-exp">퍼즐 01 · 로켓 발사대</span>
        <span className="tag-mono">점검 완료 {count} / 3</span>
      </div>

      <BanterBar speaker={banter.speaker} mood={banter.mood} line={banter.line} />

      <div className={`rocket-stage ${launched ? (count === 0 ? 'is-wobble-launch' : 'is-clean-launch') : ''}`}>
        <svg viewBox="0 0 280 120" className="rocket-svg" aria-label="로켓 발사대">
          {/* Ground & pad */}
          <rect x="0" y="98" width="280" height="22" fill="#E9E2D2" />
          <rect x="92" y="90" width="96" height="10" rx="3" fill="#4A463E" />
          {/* Status lights on pad */}
          {[0, 1, 2].map((idx) => {
            const on = checked.has(idx + 1);
            return (
              <circle
                key={idx}
                cx={112 + idx * 28}
                cy="95"
                r="3.2"
                fill={on ? '#2BB673' : '#8A8377'}
              />
            );
          })}

          {/* Rocket */}
          <g className="rocket-body">
            {/* Exhaust flame on launch */}
            {launched && (
              <path
                d="M130 88 Q140 118 150 88 Z"
                fill="#F59E0B"
              />
            )}
            {/* Fins */}
            <path d="M124 72 L113 88 L126 84 Z" fill="#D94E28" stroke="#1A1917" strokeWidth="2" />
            <path d="M156 72 L167 88 L154 84 Z" fill="#D94E28" stroke="#1A1917" strokeWidth="2" />
            {/* Fuselage */}
            <path
              d="M140 18 C154 34, 156 58, 154 84 L126 84 C124 58, 126 34, 140 18 Z"
              fill="#FDFBF6"
              stroke="#1A1917"
              strokeWidth="2.5"
            />
            {/* Nose cone */}
            <path d="M140 18 C147 26, 150 33, 151 38 L129 38 C130 33, 133 26, 140 18 Z" fill="#D94E28" />
            {/* Window */}
            <circle cx="140" cy="54" r="7" fill="#26547C" stroke="#1A1917" strokeWidth="2" />
            <circle cx="138" cy="52" r="2" fill="#FFFFFF" opacity="0.7" />
          </g>
        </svg>
      </div>

      <div className="checklist-grid" role="group" aria-label="발사 전 점검 스위치">
        {CHECKS.map((item) => {
          const isOn = checked.has(item.id);
          return (
            <button
              key={item.id}
              type="button"
              className={`check-switch ${isOn ? 'is-on' : ''}`}
              onClick={() => toggleCheck(item.id)}
              disabled={launched}
            >
              <span className="check-led" aria-hidden="true" />
              <span className="check-main">
                <span className="check-name">{item.label}</span>
                <span className="check-sub">{isOn ? item.okText : '눌러서 점검'}</span>
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        className={`launch-btn ${launched ? 'is-launched' : ''}`}
        onClick={handleLaunch}
        disabled={launched}
      >
        {launched
          ? count === 0
            ? '삐뚤삐뚤 발사 중...!'
            : '발사 성공!'
          : count === 0
            ? 'LAUNCH · 점검 없이 바로 발사!'
            : `LAUNCH · ${count}/3 점검 후 발사!`}
      </button>
    </div>
  );
};
