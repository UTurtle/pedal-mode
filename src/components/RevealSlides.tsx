import React, { useEffect, useState } from 'react';
import {
  AssessmentInput,
  AssessmentResult,
  buildMismatchMessage,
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
        <span className="act-pill is-science">원리 해설 1 / 2</span>
        <span className="tag-mono">KRUGLANSKI ET AL. (2000)</span>
      </div>

      <h2 className="slide-title">
        신중함과 실행력은
        <br />
        반대말이 아닙니다
      </h2>

      <p className="slide-context">
        보통의 테스트는 사람을 한 줄 위에 세웁니다. 하지만 2000년 크루글란스키 연구팀은{' '}
        <strong>평가(Assessment)</strong>와 <strong>추진(Locomotion)</strong>이 서로 독립된 두 개의
        엔진이라는 사실을 밝혀냈습니다.
      </p>

      <div className="diagram-card">
        <svg
          viewBox="0 0 320 230"
          className={`plane-svg ${expanded ? 'is-expanded' : ''}`}
          role="img"
          aria-label="1차원 선이 2차원 평가-추진 좌표평면으로 펼쳐지는 도식"
        >
          {/* Quadrant subtle tints */}
          <g className="quad-fills">
            <rect x="160" y="25" width="125" height="90" fill="rgba(217, 78, 40, 0.08)" />
            <rect x="35" y="25" width="125" height="90" fill="rgba(201, 138, 28, 0.06)" />
            <rect x="160" y="115" width="125" height="90" fill="rgba(38, 84, 124, 0.08)" />
            <rect x="35" y="115" width="125" height="90" fill="rgba(98, 94, 86, 0.05)" />
          </g>

          {/* Horizontal Assessment Axis */}
          <line x1="35" y1="115" x2="285" y2="115" stroke="#26547C" strokeWidth="2.2" />
          {/* Vertical Locomotion Axis (expands from center) */}
          <line
            className="vertical-axis"
            x1="160"
            y1="25"
            x2="160"
            y2="205"
            stroke="#D94E28"
            strokeWidth="2.2"
          />

          {/* Axis Labels */}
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
        그래서 <strong>실행력도 높은데 동시에 완벽주의로 괴로운 사람</strong>(엑셀+브레이크 동시
        가동)이 존재합니다.
      </p>

      <button
        type="button"
        className="btn-primary"
        onClick={() => {
          sound.click();
          onNext();
        }}
      >
        내 ‘말’과 ‘손’의 좌표 비교하기 →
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
  const [step, setStep] = useState<1 | 2 | 3>(1);

  useEffect(() => {
    const t1 = window.setTimeout(() => {
      setStep(2);
      sound.flip();
    }, 650);
    const t2 = window.setTimeout(() => {
      setStep(3);
      sound.reveal();
    }, 1350);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  const toX = (a: number) => 38 + (a / 100) * 244;
  const toY = (l: number) => 202 - (l / 100) * 174;

  const choiceX = toX(result.aChoice);
  const choiceY = toY(result.lChoice);
  const behX = toX(result.aBeh);
  const behY = toY(result.lBeh);
  const finalX = toX(result.aFinal);
  const finalY = toY(result.lFinal);

  return (
    <div className="slide-body reveal-slide">
      <div className="slide-tag-row">
        <span className="act-pill is-science">원리 해설 2 / 2</span>
        <span className="tag-mono">말 vs 손 간극 {result.gapScore}점</span>
      </div>

      <h2 className="slide-title">당신의 ‘말’과 ‘손’은 일치했을까?</h2>

      <div className="diagram-card">
        <svg
          viewBox="0 0 320 230"
          className="gap-svg"
          role="img"
          aria-label="선택지 응답 좌표와 행동 실험 좌표를 비교한 2차원 그래프"
        >
          {/* Grid */}
          <rect x="38" y="28" width="244" height="174" fill="#FDFBF6" stroke="#DED7C8" strokeWidth="1.2" />
          <line x1="160" y1="28" x2="160" y2="202" stroke="#D5CEBE" strokeDasharray="4 4" />
          <line x1="38" y1="115" x2="282" y2="115" stroke="#D5CEBE" strokeDasharray="4 4" />

          <text x="282" y="218" textAnchor="end" className="svg-axis-label" fill="#26547C">
            평가 (Assessment) →
          </text>
          <text x="38" y="18" textAnchor="start" className="svg-axis-label" fill="#D94E28">
            ↑ 추진 (Locomotion)
          </text>

          {/* Dashed Vector between Choice and Behavior */}
          {step >= 2 && (
            <line
              x1={choiceX}
              y1={choiceY}
              x2={behX}
              y2={behY}
              stroke="#C98A1C"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          )}

          {/* Dot 1: Choice */}
          <g className="dot-group">
            <circle cx={choiceX} cy={choiceY} r="7" fill="#FFFFFF" stroke="#26547C" strokeWidth="2.5" />
            <text
              x={choiceX}
              y={choiceY - 12}
              textAnchor="middle"
              className="svg-dot-label"
              fill="#26547C"
            >
              말 (선택)
            </text>
          </g>

          {/* Dot 2: Behavior */}
          {step >= 2 && (
            <g className="dot-group">
              <circle cx={behX} cy={behY} r="7" fill="#FFFFFF" stroke="#C98A1C" strokeWidth="2.5" />
              <text
                x={behX}
                y={behY + 19}
                textAnchor="middle"
                className="svg-dot-label"
                fill="#9E6A10"
              >
                손 (행동)
              </text>
            </g>
          )}

          {/* Dot 3: Final Synthesized */}
          {step >= 3 && (
            <g className="dot-group">
              <circle cx={finalX} cy={finalY} r="14" fill="rgba(217, 78, 40, 0.16)" />
              <circle cx={finalX} cy={finalY} r="6.5" fill="#D94E28" stroke="#FFFFFF" strokeWidth="2" />
            </g>
          )}
        </svg>

        <div className="legend-row">
          <span>
            <i className="dot-chip is-choice" /> 말(선택지): L {result.lChoice} · A {result.aChoice}
          </span>
          <span>
            <i className="dot-chip is-beh" /> 손(실험): L {result.lBeh} · A {result.aBeh}
          </span>
        </div>
      </div>

      <p className="insight-caption">{buildMismatchMessage(result, input)}</p>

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
