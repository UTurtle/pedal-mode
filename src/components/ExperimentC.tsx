import React, { useRef, useState } from 'react';
import { ExperimentAResult, ExperimentCResult } from '../engine/scoring';
import { sound } from '../utils/sound';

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
        <span className="act-pill is-exp">실험 C · 지나간 선택</span>
        <span className="tag-mono">PIERRO ET AL. (2008)</span>
      </div>

      {isUnopenedMode ? (
        <>
          <h2 className="slide-title">아까 열지 않은 카드, 확인해 볼래요?</h2>
          <p className="slide-context">
            앞서 12장 중 <strong>{expA.openedCount}장</strong>만 열어 보고{' '}
            <strong>{expA.pickedScore}점</strong>으로 확정했습니다. 열지 않고 지나친 나머지{' '}
            {12 - expA.openedCount}장 중 최고 점수가 몇 점이었는지 1초 만에 확인할 수 있습니다.
          </p>
        </>
      ) : (
        <>
          <h2 className="slide-title">다른 선택지를 골랐다면 어땠을까요?</h2>
          <p className="slide-context">
            아까 12장의 카드를 전부 열어 보셨습니다. 지금까지 고른 선택지 대신 반대 선택을 했을 때의
            가상 결과를 잠깐 비교해 보고 넘어가시겠어요?
          </p>
        </>
      )}

      {peekedReveal ? (
        <div className="peek-reveal-box">
          {isUnopenedMode ? (
            <>
              <div className="peek-badge">열지 않은 카드 최고점</div>
              <div className="peek-score">{expA.bestUnopenedScore}점</div>
              <p className="peek-note">
                {expA.bestUnopenedScore! > expA.pickedScore
                  ? `고르신 ${expA.pickedScore}점보다 ${expA.bestUnopenedScore! - expA.pickedScore}점 더 높은 카드가 숨어 있었습니다.`
                  : `고르신 ${expA.pickedScore}점이 열지 않은 카드들보다 높거나 같았습니다.`}
              </p>
            </>
          ) : (
            <>
              <div className="peek-badge">가상 비교 기록됨</div>
              <p className="peek-note">
                지나간 선택의 대안을 다시 확인하는 경향 자체가 평가 모드(Assessment)의 핵심 신호입니다.
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="binary-actions">
          <button type="button" className="btn-secondary-card" onClick={handlePeek}>
            <span className="binary-label">확인한다</span>
            <span className="binary-sub">
              {isUnopenedMode ? '안 연 카드 최고점이 궁금하다' : '다른 선택 결과도 확인하고 싶다'}
            </span>
          </button>
          <button type="button" className="btn-secondary-card is-accent" onClick={handleSkip}>
            <span className="binary-label">안 보고 넘어간다</span>
            <span className="binary-sub">이미 끝난 선택, 바로 마지막 문항으로</span>
          </button>
        </div>
      )}
    </div>
  );
};
