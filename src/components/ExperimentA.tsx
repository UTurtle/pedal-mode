import React, { useMemo, useRef, useState } from 'react';
import { CARD_POOL_SCORES } from '../data/slides';
import { ExperimentAResult } from '../engine/scoring';
import { sound } from '../utils/sound';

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
    const result: ExperimentAResult = {
      openedCount: opened.length,
      pickedScore: deck[selectedIdx],
      maxSeenScore: Math.max(...openedScores),
      bestUnopenedScore: unopenedScores.length > 0 ? Math.max(...unopenedScores) : null,
      elapsedMs: Math.round(performance.now() - startTimeRef.current),
    };
    onComplete(result);
  };

  const pickedScore = selectedIdx !== null ? deck[selectedIdx] : null;

  return (
    <div className="slide-body exp-slide">
      <div className="slide-tag-row">
        <span className="act-pill is-exp">장면 02 · 탐색과 결정</span>
        <span className="tag-mono">열어본 카드 {opened.length} / 12</span>
      </div>

      <h2 className="slide-title">보너스 카드 12장 중 하나를 고르세요</h2>
      <p className="slide-context">
        카드는 원하는 만큼 열어 볼 수 있습니다. 마음에 드는 숫자가 나오면 언제든 확정하고 다음으로 넘어가세요.
      </p>

      <div className="card-grid" role="group" aria-label="12장 블라인드 카드">
        {deck.map((score, idx) => {
          const isOpen = opened.includes(idx);
          const isSelected = selectedIdx === idx;
          return (
            <button
              key={idx}
              type="button"
              className={`blind-card ${isOpen ? 'is-open' : ''} ${isSelected ? 'is-picked' : ''}`}
              onClick={() => handleCardClick(idx)}
              aria-label={isOpen ? `${idx + 1}번 카드 ${score}점` : `${idx + 1}번 뒷면 카드 열기`}
            >
              {isOpen ? (
                <>
                  <span className="card-score">{score}</span>
                  <span className="card-unit">점</span>
                </>
              ) : (
                <span className="card-back-num">#{String(idx + 1).padStart(2, '0')}</span>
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
          {pickedScore !== null ? `선택한 ${pickedScore}점 카드로 확정 →` : '먼저 카드 1장을 열어 주세요'}
        </button>
      </div>
    </div>
  );
};
