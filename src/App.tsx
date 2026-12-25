import React, { useMemo, useState } from 'react';
import { ExperimentA } from './components/ExperimentA';
import { ExperimentB } from './components/ExperimentB';
import { ExperimentC } from './components/ExperimentC';
import { OpeningSlide } from './components/OpeningSlide';
import { ResultCard } from './components/ResultCard';
import { RevealGapSlide, RevealPlaneSlide } from './components/RevealSlides';
import { ScenarioCard } from './components/ScenarioCard';
import { ChoiceOption, SCENARIO_SLIDES } from './data/slides';
import {
  AssessmentInput,
  evaluateAssessment,
  ExperimentAResult,
  ExperimentBResult,
  ExperimentCResult,
} from './engine/scoring';
import { sound } from './utils/sound';

const TOTAL_SLIDES = 15;

export const App: React.FC = () => {
  const [slideIndex, setSlideIndex] = useState<number>(1);
  const [muted, setMuted] = useState<boolean>(false);
  const [answers, setAnswers] = useState<Record<string, ChoiceOption['id']>>({});
  const [expA, setExpA] = useState<ExperimentAResult | null>(null);
  const [expB, setExpB] = useState<ExperimentBResult | null>(null);
  const [expC, setExpC] = useState<ExperimentCResult | null>(null);

  const scenarioBySlide = useMemo(() => {
    const map = new Map<number, (typeof SCENARIO_SLIDES)[number]>();
    for (const s of SCENARIO_SLIDES) {
      map.set(s.slideNumber, s);
    }
    return map;
  }, []);

  const assessmentInput: AssessmentInput | null = useMemo(() => {
    if (!expA || !expB || !expC) return null;
    if (Object.keys(answers).length < SCENARIO_SLIDES.length) return null;
    return { scenarioAnswers: answers, expA, expB, expC };
  }, [answers, expA, expB, expC]);

  const assessmentResult = useMemo(() => {
    if (!assessmentInput) return null;
    return evaluateAssessment(assessmentInput);
  }, [assessmentInput]);

  const toggleMute = () => {
    const next = !muted;
    sound.muted = next;
    setMuted(next);
    if (!next) sound.click();
  };

  const handleRestart = () => {
    setAnswers({});
    setExpA(null);
    setExpB(null);
    setExpC(null);
    setSlideIndex(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const canGoBack = slideIndex > 1 && slideIndex <= 12;

  const handleBack = () => {
    if (!canGoBack) return;
    sound.click();
    setSlideIndex((prev) => Math.max(1, prev - 1));
  };

  const progressPct = ((slideIndex - 1) / (TOTAL_SLIDES - 1)) * 100;

  const renderSlide = () => {
    if (slideIndex === 1) {
      return <OpeningSlide onStart={() => setSlideIndex(2)} />;
    }

    const scenario = scenarioBySlide.get(slideIndex);
    if (scenario) {
      return (
        <ScenarioCard
          key={scenario.id}
          slide={scenario}
          selectedOption={answers[scenario.id]}
          onSelect={(optId) => {
            setAnswers((prev) => ({ ...prev, [scenario.id]: optId }));
            setSlideIndex((prev) => prev + 1);
          }}
        />
      );
    }

    if (slideIndex === 4) {
      return (
        <ExperimentA
          key="exp-a"
          onComplete={(res) => {
            setExpA(res);
            setSlideIndex(5);
          }}
        />
      );
    }

    if (slideIndex === 7) {
      return (
        <ExperimentB
          key="exp-b"
          onComplete={(res) => {
            setExpB(res);
            setSlideIndex(8);
          }}
        />
      );
    }

    if (slideIndex === 11 && expA) {
      return (
        <ExperimentC
          key="exp-c"
          expA={expA}
          onComplete={(res) => {
            setExpC(res);
            setSlideIndex(12);
          }}
        />
      );
    }

    if (slideIndex === 13) {
      return <RevealPlaneSlide key="reveal-1" onNext={() => setSlideIndex(14)} />;
    }

    if (slideIndex === 14 && assessmentResult && assessmentInput) {
      return (
        <RevealGapSlide
          key="reveal-2"
          result={assessmentResult}
          input={assessmentInput}
          onNext={() => setSlideIndex(15)}
        />
      );
    }

    if (slideIndex === 15 && assessmentResult && assessmentInput) {
      return (
        <ResultCard
          key="result"
          result={assessmentResult}
          input={assessmentInput}
          onRestart={handleRestart}
        />
      );
    }

    return <OpeningSlide onStart={() => setSlideIndex(2)} />;
  };

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="top-bar-inner">
          <div className="top-left">
            {canGoBack ? (
              <button type="button" className="icon-btn" onClick={handleBack} aria-label="이전 슬라이드">
                ← 이전
              </button>
            ) : (
              <span className="brand-mark">PEDAL MODE</span>
            )}
          </div>

          <div className="slide-counter" aria-live="polite">
            {String(slideIndex).padStart(2, '0')} / {TOTAL_SLIDES}
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={toggleMute}
            aria-label={muted ? '효과음 켜기' : '효과음 끄기'}
          >
            {muted ? '음소거' : '소리 켜짐'}
          </button>
        </div>

        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </header>

      <main className="stage">
        <div
          className={`slide-frame ${slideIndex === 1 ? 'is-initial' : ''}`}
          key={`frame-${slideIndex}`}
        >
          {renderSlide()}
        </div>
      </main>
    </div>
  );
};
