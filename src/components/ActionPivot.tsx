import React, { useEffect, useRef, useState } from 'react';
import { ActionPivotResult, PIVOT_MAX_MS } from '../engine/scoring';
import { sound } from '../utils/sound';

type ActionPivotProps = {
  onComplete: (result: ActionPivotResult) => void;
};

export const ActionPivot: React.FC<ActionPivotProps> = ({ onComplete }) => {
  const startRef = useRef<number>(performance.now());
  const finishedRef = useRef<boolean>(false);

  const [progress, setProgress] = useState<number>(8);
  const [stalled, setStalled] = useState<boolean>(false);
  const [remainingSec, setRemainingSec] = useState<number>(PIVOT_MAX_MS / 1000);
  const [fixClicks, setFixClicks] = useState<number>(0);
  const [doneBanner, setDoneBanner] = useState<string | null>(null);

  const fixClicksRef = useRef<number>(0);

  const finish = (switched: boolean, timedOut: boolean, banner: string) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const elapsedMs = Math.round(performance.now() - startRef.current);
    setDoneBanner(banner);
    sound.click();
    window.setTimeout(() => {
      onComplete({
        switched,
        fixClicks: fixClicksRef.current,
        elapsedMs,
        timedOut,
      });
    }, 360);
  };

  useEffect(() => {
    startRef.current = performance.now();
    const interval = window.setInterval(() => {
      if (finishedRef.current) return;
      const elapsed = performance.now() - startRef.current;
      const rem = Math.max(0, (PIVOT_MAX_MS - elapsed) / 1000);
      setRemainingSec(rem);

      if (elapsed < 1600) {
        // Fast reassuring initial progress up to 44%
        const pct = Math.min(44, 8 + (elapsed / 1600) * 36);
        setProgress((prev) => Math.max(prev, pct));
      } else {
        setStalled(true);
        // Crawl painfully slow on its own
        setProgress((prev) => Math.min(99, prev + 0.14));
      }

      if (elapsed >= PIVOT_MAX_MS) {
        finish(false, true, '제한 시간 종료 — 작업 A 유지 기록됨');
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
    setProgress((prev) => {
      const next = Math.min(100, prev + 7.5);
      if (next >= 100) {
        finish(false, false, '프로젝트 A를 끝까지 수정해 완수했습니다!');
      }
      return next;
    });
  };

  const handleSwitch = () => {
    if (finishedRef.current) return;
    finish(true, false, '프로젝트 A를 접고 새 작업 B로 갈아탔습니다!');
  };

  return (
    <div className="slide-body exp-slide">
      <div className="slide-tag-row">
        <span className="act-pill is-exp">장면 04 · 버리기 vs 살리기</span>
        <span className="tag-mono">남은 시간 {remainingSec.toFixed(1)}s</span>
      </div>

      <h2 className="slide-title">작업 A의 효율이 갑자기 떨어졌습니다</h2>
      <p className="slide-context">
        40% 넘게 진행한 작업이 갑자기 느려졌습니다. 끝까지 눌러 고쳐 살릴지, 미련 없이 접고 새
        작업으로 갈아탈지 선택하세요.
      </p>

      <div className={`pivot-panel ${stalled ? 'is-stalled' : ''}`}>
        <div className="pivot-head">
          <span className="pivot-name">PROJECT A</span>
          <span className={`pivot-badge ${stalled ? 'is-warn' : ''}`}>
            {doneBanner
              ? '기록 완료'
              : stalled
                ? '효율 급락 · 속도 저하'
                : '순조롭게 진행 중'}
          </span>
        </div>

        <div className="pivot-meter">
          <div className="pivot-pct">{Math.round(progress)}%</div>
          <div className="pivot-track">
            <div
              className={`pivot-fill ${stalled ? 'is-warn' : ''}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="pivot-meta">
          <span>수동 수정 횟수: {fixClicks}회</span>
          <span>{stalled ? '자동 진행 거의 정지' : '자동 진행 중...'}</span>
        </div>
      </div>

      {doneBanner ? (
        <div className="peek-reveal-box">
          <div className="peek-badge">ACTION LOGGED</div>
          <p className="peek-note">{doneBanner}</p>
        </div>
      ) : (
        <div className="binary-actions">
          <button
            type="button"
            className="btn-secondary-card"
            onClick={handleFixClick}
          >
            <span className="binary-label">계속 고쳐서 밀기</span>
            <span className="binary-sub">연타해서 100%까지 살려 본다 (+7%)</span>
          </button>
          <button
            type="button"
            className={`btn-secondary-card ${stalled ? 'is-accent' : ''}`}
            onClick={handleSwitch}
          >
            <span className="binary-label">접고 작업 B로 전환</span>
            <span className="binary-sub">미련 없이 버리고 다음으로 넘어간다</span>
          </button>
        </div>
      )}
    </div>
  );
};
