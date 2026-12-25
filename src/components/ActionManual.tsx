import React, { useRef, useState } from 'react';
import { MANUAL_PAGES } from '../data/slides';
import { ActionManualResult } from '../engine/scoring';
import { sound } from '../utils/sound';

type ActionManualProps = {
  onComplete: (result: ActionManualResult) => void;
};

export const ActionManual: React.FC<ActionManualProps> = ({ onComplete }) => {
  const startRef = useRef<number>(performance.now());
  const [openPage, setOpenPage] = useState<number | null>(null);
  const [readPages, setReadPages] = useState<Set<number>>(new Set());

  const handleTogglePage = (pageNum: number) => {
    sound.flip();
    setOpenPage((prev) => (prev === pageNum ? null : pageNum));
    setReadPages((prev) => {
      const next = new Set(prev);
      next.add(pageNum);
      return next;
    });
  };

  const handleProceed = () => {
    sound.click();
    onComplete({
      pagesRead: readPages.size,
      elapsedMs: Math.round(performance.now() - startRef.current),
    });
  };

  const count = readPages.size;
  const ctaLabel =
    count === 0
      ? '설명서 안 읽고 바로 시작 →'
      : count < 3
        ? `설명서 ${count}장 확인 · 바로 시작 →`
        : '설명서 3장 모두 확인 · 시작 →';

  return (
    <div className="slide-body exp-slide">
      <div className="slide-tag-row">
        <span className="act-pill is-exp">장면 01 · 출발 전 준비</span>
        <span className="tag-mono">열어본 안내 {count} / 3</span>
      </div>

      <h2 className="slide-title">들어가기 전, 규칙 설명서가 있습니다</h2>
      <p className="slide-context">
        안내서를 읽어 보고 시작하셔도 되고, 건너뛰고 곧바로 다음 장면으로 들어가셔도 됩니다.
      </p>

      <div className="manual-stack" role="region" aria-label="규칙 설명서 3장">
        {MANUAL_PAGES.map((item) => {
          const isOpen = openPage === item.page;
          const isRead = readPages.has(item.page);
          return (
            <div key={item.page} className={`manual-item ${isOpen ? 'is-open' : ''} ${isRead ? 'is-read' : ''}`}>
              <button
                type="button"
                className="manual-trigger"
                aria-expanded={isOpen}
                onClick={() => handleTogglePage(item.page)}
              >
                <span className="manual-title">{item.title}</span>
                <span className="manual-status">
                  {isRead ? (isOpen ? '읽는 중 −' : '확인함 +') : '펼쳐 보기 +'}
                </span>
              </button>
              {isOpen && <p className="manual-body">{item.body}</p>}
            </div>
          );
        })}
      </div>

      <button type="button" className="btn-primary" onClick={handleProceed}>
        {ctaLabel}
      </button>
    </div>
  );
};
