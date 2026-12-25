import React, { useRef, useState } from 'react';
import { ExperimentAResult, ExperimentCResult } from '../engine/scoring';
import { sound } from '../utils/sound';
import { AccelChar, BrakeChar } from './Characters';

type ExperimentCProps = {
  expA: ExperimentAResult;
  onComplete: (result: ExperimentCResult) => void;
};

export const ExperimentC: React.FC<ExperimentCProps> = ({ expA, onComplete }) => {
  const startRef = useRef<number>(performance.now());
  const [peekedReveal, setPeekedReveal] = useState<boolean>(false);
  const isUnopenedMode = expA.bestUnopenedScore !== null;

  const handlePeek = () => {
    sound.flip();
    setPeekedReveal(true);
    const hesitationMs = Math.round(performance.now() - startRef.current);
    window.setTimeout(() => {
      onComplete({
        peeked: true,
        hesitationMs,
        mode: isUnopenedMode ? 'unopened-card' : 'alternate-path',
      });
    }, 1500);
  };

  const handleSkip = () => {
    sound.click();
    const hesitationMs = Math.round(performance.now() - startRef.current);
    onComplete({
      peeked: false,
      hesitationMs,
      mode: isUnopenedMode ? 'unopened-card' : 'alternate-path',
    });
  };

  return (
    <div className="slide-body exp-slide">
      <div className="slide-tag-row">
        <span className="act-pill is-exp">퍼즐 05 · 잠긴 비밀 금고</span>
        <span className="tag-mono">PIERRO ET AL. (2008)</span>
      </div>

      {/* Dual temptation stage */}
      <div className="vault-stage">
        <div className="vault-whisper is-brake">
          <BrakeChar mood={peekedReveal ? 'smug' : 'sweat'} size={52} />
          <div className="whisper-text">
            {peekedReveal
              ? '역시 못 참고 열어 봤구나!'
              : isUnopenedMode
                ? `아까 안 연 ${12 - expA.openedCount}개 중에 95점 있었으면 어떡해?`
                : '다른 선택을 했으면 점수가 더 높았을까?'}
          </div>
        </div>

        <button
          type="button"
          className={`vault-box ${peekedReveal ? 'is-opened' : ''}`}
          onClick={!peekedReveal ? handlePeek : undefined}
          disabled={peekedReveal}
          aria-label="잠긴 비밀 금고 열어 보기"
        >
          {peekedReveal ? (
            isUnopenedMode ? (
              <div className="vault-open-content">
                <span className="vault-crown">👑</span>
                <span className="vault-num">{expA.bestUnopenedScore}점</span>
                <span className="vault-sub">
                  {expA.bestUnopenedScore! > expA.pickedScore
                    ? `고른 ${expA.pickedScore}점보다 +${expA.bestUnopenedScore! - expA.pickedScore}점 높았음!`
                    : `다행히 고른 ${expA.pickedScore}점이 최고였음!`}
                </span>
              </div>
            ) : (
              <div className="vault-open-content">
                <span className="vault-crown">🔍</span>
                <span className="vault-sub">지나간 대안을 다시 확인한 기록이 남았습니다</span>
              </div>
            )
          ) : (
            <div className="vault-locked-content">
              <span className="vault-lock">🔐</span>
              <span className="vault-prompt">
                {isUnopenedMode ? '안 연 상자 최고점 엿보기' : '다른 선택지 결과 엿보기'}
              </span>
            </div>
          )}
        </button>

        <div className="vault-whisper is-accel">
          <div className="whisper-text">
            {peekedReveal
              ? '에이, 이미 지나간 건데 왜 봤어!'
              : '야, 보지 마! 봤자 속만 쓰려. 바로 출구로 나가자!'}
          </div>
          <AccelChar mood={peekedReveal ? 'shock' : 'hyped'} size={52} />
        </div>
      </div>

      {!peekedReveal && (
        <div className="binary-actions">
          <button type="button" className="btn-secondary-card" onClick={handlePeek}>
            <span className="binary-label">🔑 금고 열어 본다</span>
            <span className="binary-sub">1초만 확인해야 직성이 풀린다</span>
          </button>
          <button type="button" className="btn-secondary-card is-accent" onClick={handleSkip}>
            <span className="binary-label">🚪 안 보고 출구로</span>
            <span className="binary-sub">이미 끝난 선택, 바로 결과 보기</span>
          </button>
        </div>
      )}
    </div>
  );
};
