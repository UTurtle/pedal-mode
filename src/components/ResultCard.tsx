import React, { useState } from 'react';
import { ACADEMIC_REFERENCES } from '../data/slides';
import { AssessmentInput, AssessmentResult } from '../engine/scoring';
import { renderShareCardPng } from '../utils/exportCard';
import { sound } from '../utils/sound';

type ResultCardProps = {
  result: AssessmentResult;
  input: AssessmentInput;
  onRestart: () => void;
};

export const ResultCard: React.FC<ResultCardProps> = ({ result, input, onRestart }) => {
  const [copied, setCopied] = useState(false);
  const [showScience, setShowScience] = useState(false);
  const [downloadNote, setDownloadNote] = useState<string | null>(null);

  const toX = (a: number) => 30 + (a / 100) * 200;
  const toY = (l: number) => 170 - (l / 100) * 140;

  const handleDownload = (format: 'story' | 'square') => {
    sound.click();
    const dataUrl = renderShareCardPng(result, input, format);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `pedal-mode-${result.archetype.id}-${format}.png`;
    link.click();
    setDownloadNote(format === 'story' ? '9:16 스토리 카드 저장됨' : '1:1 정사각 카드 저장됨');
    window.setTimeout(() => setDownloadNote(null), 2400);
  };

  const handleCopyText = async () => {
    sound.click();
    const summary = [
      `[엑셀과 브레이크 · 자기조절 모드 결과]`,
      `유형: ${result.archetype.name}${result.hasMismatchBadge ? ' (언행불일치 주의)' : ''}`,
      `추진(L) ${result.lFinal}점 · 평가(A) ${result.aFinal}점 · 미련지수 ${result.counterfactualScore}점`,
      `행동 영수증: 카드 ${input.expA.openedCount}/12장 열람 · 완성도 ${input.expB.quality.toFixed(1)}% 출하 · 지나간 선택 ${input.expC.peeked ? '확인함' : '안 봄'}`,
      `근거: Kruglanski et al. (2000) 조절 모드 이론`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setDownloadNote('클립보드 복사가 차단되었습니다. 결과 카드를 이미지로 저장해 주세요.');
    }
  };

  return (
    <div className="slide-body result-slide">
      <div className="result-sheet">
        <div className="result-top-bar" style={{ backgroundColor: result.archetype.accent }} />

        <div className="result-header">
          <div className="result-code-row">
            <span className="tag-mono">{result.archetype.code}</span>
            {result.hasMismatchBadge && (
              <span className="mismatch-pill">언행불일치 주의 · 간극 {result.gapScore}점</span>
            )}
          </div>
          <h2 className="result-title">{result.archetype.name}</h2>
          <p className="result-subtitle">{result.archetype.subtitle}</p>
        </div>

        {/* Mini 2D Map + Core Stats */}
        <div className="result-visual-grid">
          <div className="mini-map-box">
            <svg viewBox="0 0 260 200" className="mini-map-svg" aria-label="최종 2차원 조절 모드 좌표">
              <rect x="30" y="30" width="200" height="140" fill="#F7F4EC" stroke="#DDD6C6" />
              <line x1="130" y1="30" x2="130" y2="170" stroke="#D5CEBE" strokeDasharray="3 3" />
              <line x1="30" y1="100" x2="230" y2="100" stroke="#D5CEBE" strokeDasharray="3 3" />

              <text x="30" y="20" className="svg-axis-label" fill="#D94E28">
                ↑ 추진 {result.lFinal}
              </text>
              <text x="230" y="188" textAnchor="end" className="svg-axis-label" fill="#26547C">
                평가 {result.aFinal} →
              </text>

              {/* Choice & Behavior faint dots */}
              <circle
                cx={toX(result.aChoice)}
                cy={toY(result.lChoice)}
                r="4"
                fill="#FFFFFF"
                stroke="#26547C"
                strokeWidth="1.6"
              />
              <circle
                cx={toX(result.aBeh)}
                cy={toY(result.lBeh)}
                r="4"
                fill="#FFFFFF"
                stroke="#C98A1C"
                strokeWidth="1.6"
              />
              {/* Final dot */}
              <circle
                cx={toX(result.aFinal)}
                cy={toY(result.lFinal)}
                r="11"
                fill="rgba(217, 78, 40, 0.18)"
              />
              <circle
                cx={toX(result.aFinal)}
                cy={toY(result.lFinal)}
                r="5.5"
                fill={result.archetype.accent}
                stroke="#FFFFFF"
                strokeWidth="1.8"
              />
            </svg>
          </div>

          <div className="stat-bars">
            <div className="stat-item">
              <div className="stat-head">
                <span>추진 모드 (Locomotion)</span>
                <strong className="stat-val is-accel">{result.lFinal}</strong>
              </div>
              <div className="stat-track">
                <div className="stat-fill is-accel" style={{ width: `${result.lFinal}%` }} />
              </div>
              <span className="stat-ref">RMQ 6점 환산 참고: {result.rmqLRef.toFixed(1)} / 6.0</span>
            </div>

            <div className="stat-item">
              <div className="stat-head">
                <span>평가 모드 (Assessment)</span>
                <strong className="stat-val is-brake">{result.aFinal}</strong>
              </div>
              <div className="stat-track">
                <div className="stat-fill is-brake" style={{ width: `${result.aFinal}%` }} />
              </div>
              <span className="stat-ref">RMQ 6점 환산 참고: {result.rmqARef.toFixed(1)} / 6.0</span>
            </div>

            <div className="stat-item">
              <div className="stat-head">
                <span>미련·복기 지수</span>
                <strong className="stat-val is-amber">{result.counterfactualScore}</strong>
              </div>
              <div className="stat-track">
                <div
                  className="stat-fill is-amber"
                  style={{ width: `${result.counterfactualScore}%` }}
                />
              </div>
              <span className="stat-ref">Pierro et al. (2008) 반사실적 사고 지표</span>
            </div>
          </div>
        </div>

        {/* Receipt Strip */}
        <div className="receipt-box">
          <div className="receipt-title">BEHAVIOR EVIDENCE RECEIPT · 행동 증거 영수증</div>
          <ul className="receipt-list">
            <li>
              <span>01. 블라인드 카드 열람</span>
              <strong>
                {input.expA.openedCount} / 12장 ({input.expA.pickedScore}점 확정 ·{' '}
                {(input.expA.elapsedMs / 1000).toFixed(1)}초)
              </strong>
            </li>
            <li>
              <span>02. 품질 홀드 출하점</span>
              <strong>
                {input.expB.quality.toFixed(1)}% ({(input.expB.holdMs / 1000).toFixed(1)}초
                {input.expB.timedOut ? ' · 시간종료' : ''})
              </strong>
            </li>
            <li>
              <span>03. 지나간 선택 확인</span>
              <strong>{input.expC.peeked ? '결국 열어봄 (미련 탐색)' : '안 보고 바로 전환'}</strong>
            </li>
          </ul>
        </div>

        {/* Description & Prescription */}
        <div className="analysis-blocks">
          <div className="analysis-block">
            <h3>성향 요약</h3>
            <p>{result.archetype.summary}</p>
          </div>
          <div className="analysis-block">
            <h3>주의할 함정</h3>
            <p>{result.archetype.trap}</p>
          </div>
          <div className="analysis-block is-highlight">
            <h3>논문 기반 맞춤 한 줄 처방</h3>
            <p>{result.archetype.prescription}</p>
          </div>
        </div>

        {/* Share & Utility Buttons */}
        <div className="share-actions">
          <button type="button" className="btn-primary" onClick={() => handleDownload('story')}>
            스토리 카드 저장 (9:16 PNG)
          </button>
          <div className="share-sub-row">
            <button type="button" className="btn-outline" onClick={() => handleDownload('square')}>
              정사각 저장 (1:1)
            </button>
            <button type="button" className="btn-outline" onClick={handleCopyText}>
              {copied ? '복사 완료!' : '결과 텍스트 복사'}
            </button>
          </div>
          {downloadNote && <p className="toast-inline">{downloadNote}</p>}
        </div>

        {/* Science Accordion */}
        <div className="science-drawer">
          <button
            type="button"
            className="science-toggle"
            aria-expanded={showScience}
            onClick={() => {
              sound.click();
              setShowScience((prev) => !prev);
            }}
          >
            <span>논문 출처 &amp; 채점 공식 보기</span>
            <span>{showScience ? '−' : '+'}</span>
          </button>

          {showScience && (
            <div className="science-content">
              <p className="science-disclaimer">
                본 테스트는 원논문 RMQ(30문항 리커트 척도)의 2축 이론 구조를 2분 체험용 시나리오
                8장과 행동 실험 3장으로 각색한 버전이며, 의학적·임상적 진단을 대체하지 않습니다.
              </p>
              <div className="formula-box">
                <div>최종 점수 = 0.70 × 선택지 정규화 + 0.30 × 행동 실험 점수</div>
                <div>
                  선택지(말): L {result.lChoice} · A {result.aChoice} / 행동(손): L {result.lBeh} · A{' '}
                  {result.aBeh}
                </div>
                <div>
                  행동 세부: 카드(A {result.breakdown.aCard} / L {result.breakdown.lCard}) · 홀드(A{' '}
                  {result.breakdown.aHold} / L {result.breakdown.lHold}) · 미련(A{' '}
                  {result.breakdown.aCf} / L {result.breakdown.lCf})
                </div>
              </div>
              <ol className="ref-list">
                {ACADEMIC_REFERENCES.map((ref, idx) => (
                  <li key={idx}>
                    <div className="ref-cite">{ref.citation}</div>
                    <div className="ref-role">{ref.role}</div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <button
          type="button"
          className="btn-restart"
          onClick={() => {
            sound.click();
            onRestart();
          }}
        >
          처음부터 다시 해보기
        </button>
      </div>
    </div>
  );
};
