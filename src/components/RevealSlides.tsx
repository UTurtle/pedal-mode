import React, { useEffect, useState } from 'react';
import {
  AssessmentInput,
  AssessmentResult,
  buildGapNarrative,
} from '../engine/scoring';
import { sound } from '../utils/sound';

type RevealOneProps = {
  onNext: () => void;
};

export const RevealPlaneSlide: React.FC<RevealOneProps> = ({ onNext }) => {
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setExpanded(true);
      sound.reveal();
    }, 520);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="slide-body reveal-slide">
      <div className="slide-tag-row">
        <span className="act-pill is-science">원리 해설</span>
        <span className="tag-mono">KRUGLANSKI ET AL. (2000)</span>
      </div>

      <h2 className="slide-title">
        신중함과 실행력은
        <br />
        반대말이 아닙니다
      </h2>

      <p className="slide-context">
        방금 5번의 조작은 <strong>평가(Assessment)</strong>와 <strong>추진(Locomotion)</strong>이라는
        서로 독립된 두 개의 페달을 동시에 측정했습니다. 둘 다 높을 수도, 둘 다 낮을 수도 있습니다.
      </p>

      <div className="diagram-card">
        <svg
          viewBox="0 0 320 230"
          className={`plane-svg ${expanded ? 'is-expanded' : ''}`}
          role="img"
          aria-label="1차원 선이 2차원 평가-추진 좌표평면으로 펼쳐지는 도식"
        >
          <g className="quad-fills">
            <rect x="160" y="25" width="125" height="90" fill="rgba(217, 78, 40, 0.08)" />
            <rect x="35" y="25" width="125" height="90" fill="rgba(201, 138, 28, 0.06)" />
            <rect x="160" y="115" width="125" height="90" fill="rgba(38, 84, 124, 0.08)" />
            <rect x="35" y="115" width="125" height="90" fill="rgba(98, 94, 86, 0.05)" />
          </g>

          <line x1="35" y1="115" x2="285" y2="115" stroke="#26547C" strokeWidth="2.2" />
          <line
            className="vertical-axis"
            x1="160"
            y1="25"
            x2="160"
            y2="205"
            stroke="#D94E28"
            strokeWidth="2.2"
          />

          <text x="285" y="107" textAnchor="end" className="svg-axis-label" fill="#26547C">
            평가 높음 (A+) →
          </text>
          <text x="35" y="107" textAnchor="start" className="svg-axis-label" fill="#625E56">
            ← 평가 낮음
          </text>

          <g className="vertical-labels">
            <text x="160" y="16" textAnchor="middle" className="svg-axis-label" fill="#D94E28">
              ↑ 추진 높음 (L+)
            </text>
            <text x="160" y="222" textAnchor="middle" className="svg-axis-label" fill="#625E56">
              ↓ 추진 낮음
            </text>

            <text x="222" y="72" textAnchor="middle" className="svg-quad-label" fill="#D94E28">
              둘 다 높음
            </text>
            <text x="222" y="86" textAnchor="middle" className="svg-quad-sub" fill="#625E56">
              과열 쌍엔진
            </text>

            <text x="97" y="72" textAnchor="middle" className="svg-quad-label" fill="#9E6A10">
              추진 우세
            </text>
            <text x="97" y="86" textAnchor="middle" className="svg-quad-sub" fill="#625E56">
              불도저 개척
            </text>

            <text x="222" y="160" textAnchor="middle" className="svg-quad-label" fill="#26547C">
              평가 우세
            </text>
            <text x="222" y="174" textAnchor="middle" className="svg-quad-sub" fill="#625E56">
              설계도 수집
            </text>

            <text x="97" y="160" textAnchor="middle" className="svg-quad-label" fill="#625E56">
              둘 다 낮음
            </text>
            <text x="97" y="174" textAnchor="middle" className="svg-quad-sub" fill="#625E56">
              절전 관망
            </text>
          </g>
        </svg>

        <div className="diagram-toggle-row">
          <button
            type="button"
            className="btn-ghost-sm"
            onClick={() => {
              sound.click();
              setExpanded((prev) => !prev);
            }}
          >
            {expanded ? '1차원 직선으로 접어 보기' : '2차원 좌표로 펼쳐 보기'}
          </button>
        </div>
      </div>

      <p className="insight-caption">
        결과를 보기 전에, 먼저 <strong>당신이 스스로 어느 위치라고 생각하는지</strong> 1초만 찍어
        보세요.
      </p>

      <button
        type="button"
        className="btn-primary"
        onClick={() => {
          sound.click();
          onNext();
        }}
      >
        내 예상 위치 찍어 보기 →
      </button>
    </div>
  );
};

type RevealGapProps = {
  result: AssessmentResult;
  input: AssessmentInput;
  onNext: () => void;
};

export const RevealGapSlide: React.FC<RevealGapProps> = ({ result, input, onNext }) => {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setRevealed(true);
      sound.reveal();
    }, 680);
    return () => window.clearTimeout(t);
  }, []);

  const toX = (a: number) => 38 + (a / 100) * 244;
  const toY = (l: number) => 202 - (l / 100) * 174;

  const guessX = toX(result.guessedA);
  const guessY = toY(result.guessedL);
  const realX = toX(result.aFinal);
  const realY = toY(result.lFinal);

  return (
    <div className="slide-body reveal-slide">
      <div className="slide-tag-row">
        <span className="act-pill is-science">예상 vs 실제 행동</span>
        <span className="tag-mono">간극 {result.gapScore}점</span>
      </div>

      <h2 className="slide-title">설문 0문항 · 손동작 5번의 판정</h2>

      <div className="diagram-card">
        <svg
          viewBox="0 0 320 230"
          className="gap-svg"
          role="img"
          aria-label="내 예상 좌표와 실제 행동 좌표를 비교한 2차원 그래프"
        >
          <rect x="38" y="28" width="244" height="174" fill="#FDFBF6" stroke="#DED7C8" strokeWidth="1.2" />
          <line x1="160" y1="28" x2="160" y2="202" stroke="#D5CEBE" strokeDasharray="4 4" />
          <line x1="38" y1="115" x2="282" y2="115" stroke="#D5CEBE" strokeDasharray="4 4" />

          <text x="282" y="218" textAnchor="end" className="svg-axis-label" fill="#26547C">
            평가 (Assessment) →
          </text>
          <text x="38" y="18" textAnchor="start" className="svg-axis-label" fill="#D94E28">
            ↑ 추진 (Locomotion)
          </text>

          {revealed && (
            <line
              x1={guessX}
              y1={guessY}
              x2={realX}
              y2={realY}
              stroke="#C98A1C"
              strokeWidth="2.2"
              strokeDasharray="5 4"
            />
          )}

          {/* Dot 1: Self Guess */}
          <g className="dot-group">
            <circle cx={guessX} cy={guessY} r="7" fill="#FFFFFF" stroke="#26547C" strokeWidth="2.5" />
            <text
              x={guessX}
              y={guessY < 50 ? guessY + 19 : guessY - 12}
              textAnchor="middle"
              className="svg-dot-label"
              fill="#26547C"
            >
              내 예상
            </text>
          </g>

          {/* Dot 2: Measured Behavior */}
          {revealed && (
            <g className="dot-group">
              <circle cx={realX} cy={realY} r="15" fill="rgba(217, 78, 40, 0.18)" />
              <circle cx={realX} cy={realY} r="7" fill="#D94E28" stroke="#FFFFFF" strokeWidth="2" />
              <text
                x={realX}
                y={realY > 175 ? realY - 16 : realY + 22}
                textAnchor="middle"
                className="svg-dot-label"
                fill="#D94E28"
              >
                실제 손동작
              </text>
            </g>
          )}
        </svg>

        <div className="legend-row">
          <span>
            <i className="dot-chip is-choice" /> 내 예상: L {result.guessedL} · A {result.guessedA}
          </span>
          <span>
            <i className="dot-chip is-real" /> 실제 행동: L {result.lFinal} · A {result.aFinal}
          </span>
        </div>
      </div>

      <p className="insight-caption">{buildGapNarrative(result, input)}</p>

      <button
        type="button"
        className="btn-primary"
        onClick={() => {
          sound.click();
          onNext();
        }}
      >
        최종 유형 카드 열기 →
      </button>
    </div>
  );
};
