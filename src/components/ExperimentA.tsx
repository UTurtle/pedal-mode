import React, { useMemo, useRef, useState } from 'react';
import { CARD_POOL_SCORES } from '../data/slides';
import { ExperimentAResult } from '../engine/scoring';
import { sound } from '../utils/sound';
import { BanterBar } from './Characters';

type ExperimentAProps = {
  onComplete: (result: ExperimentAResult) => void;
};

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getTreasureMeta(score: number): { icon: string; tier: string } {
  if (score >= 90) return { icon: '👑', tier: '전설' };
  if (score >= 81) return { icon: '💎', tier: '희귀' };
  if (score >= 70) return { icon: '🪙', tier: '쓸만함' };
  return { icon: '🪨', tier: '돌멩이' };
}

export const ExperimentA: React.FC<ExperimentAProps> = ({ onComplete }) => {
  const deck = useMemo(() => shuffle(CARD_POOL_SCORES), []);
  const startTimeRef = useRef<number>(performance.now());
  const [opened, setOpened] = useState<number[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const handleCardClick = (idx: number) => {
    if (!opened.includes(idx)) {
      sound.flip();
      setOpened((prev) => [...prev, idx]);
      setSelectedIdx(idx);
    } else {
      sound.click();
      setSelectedIdx(idx);
    }
  };

  const handleConfirm = () => {
    if (selectedIdx === null) return;
    sound.click();
    const openedScores = opened.map((i) => deck[i]);
    const unopenedScores = deck.filter((_, i) => !opened.includes(i));
    onComplete({
      openedCount: opened.length,
      pickedScore: deck[selectedIdx],
      maxSeenScore: Math.max(...openedScores),
      bestUnopenedScore: unopenedScores.length > 0 ? Math.max(...unopenedScores) : null,
      elapsedMs: Math.round(performance.now() - startTimeRef.current),
    });
  };

  const pickedScore = selectedIdx !== null ? deck[selectedIdx] : null;
  const maxSeen = opened.length > 0 ? Math.max(...opened.map((i) => deck[i])) : 0;

  const banter =
    opened.length === 0
      ? {
          speaker: 'brake' as const,
          mood: 'idle' as const,
          line: '상자 12개 중 딱 하나만 챙겨 갈 수 있어. 몇 개 열어 보고 결정할래?',
        }
      : opened.length <= 3 && maxSeen >= 81
        ? {
            speaker: 'accel' as const,
            mood: 'hyped' as const,
            line: `오! 벌써 ${maxSeen}점 나왔잖아! 이 정도면 충분해, 빨리 들고 튀자!`,
          }
        : opened.length >= 10
          ? {
              speaker: 'accel' as const,
              mood: 'sweat' as const,
              line: `벌써 ${opened.length}개째 따고 있어... 이러다 12개 다 열겠다!`,
            }
          : opened.length >= 6
            ? {
                speaker: 'brake' as const,
                mood: 'smug' as const,
                line: `현재 최고 ${maxSeen}점. 아직 안 연 상자에 95점 왕관이 숨어 있을 수도?`,
              }
            : {
                speaker: 'brake' as const,
                mood: 'idle' as const,
                line: `${opened.length}개 확인 완료. 더 열어 볼지, 여기서 확정할지 선택해.`,
              };

  return (
    <div className="slide-body exp-slide">
      <div className="slide-tag-row">
        <span className="act-pill is-exp">퍼즐 02 · 보물 상자 12개</span>
        <span className="tag-mono">열어본 상자 {opened.length} / 12</span>
      </div>

      <BanterBar speaker={banter.speaker} mood={banter.mood} line={banter.line} />

      <div className="card-grid" role="group" aria-label="12개 보물 상자">
        {deck.map((score, idx) => {
          const isOpen = opened.includes(idx);
          const isSelected = selectedIdx === idx;
          const meta = getTreasureMeta(score);
          return (
            <button
              key={idx}
              type="button"
              className={`blind-card treasure-card ${isOpen ? 'is-open' : ''} ${isSelected ? 'is-picked' : ''}`}
              onClick={() => handleCardClick(idx)}
              aria-label={isOpen ? `${idx + 1}번 상자 ${score}점` : `${idx + 1}번 닫힌 상자 열기`}
            >
              {isOpen ? (
                <>
                  <span className="treasure-icon" aria-hidden="true">
                    {meta.icon}
                  </span>
                  <span className="card-score">{score}</span>
                  <span className="card-unit">{meta.tier}</span>
                </>
              ) : (
                <>
                  <span className="chest-lid" aria-hidden="true">
                    📦
                  </span>
                  <span className="card-back-num">#{String(idx + 1).padStart(2, '0')}</span>
                </>
              )}
            </button>
          );
        })}
      </div>

      <div className="exp-footer">
        <button
          type="button"
          className="btn-primary"
          disabled={pickedScore === null}
          onClick={handleConfirm}
        >
          {pickedScore !== null
            ? `선택한 ${pickedScore}점 보물 들고 나가기 →`
            : '먼저 보물 상자 1개를 열어 보세요'}
        </button>
      </div>
    </div>
  );
};
