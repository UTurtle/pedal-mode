import React, { useMemo, useState } from 'react';
import { ActionManual } from './components/ActionManual';
import { ActionPivot } from './components/ActionPivot';
import { ExperimentA } from './components/ExperimentA';
import { ExperimentB } from './components/ExperimentB';
import { ExperimentC } from './components/ExperimentC';
import { GuessSelfSlide } from './components/GuessSelfSlide';
import { OpeningSlide } from './components/OpeningSlide';
import { ResultCard } from './components/ResultCard';
import { RevealGapSlide, RevealPlaneSlide } from './components/RevealSlides';
import {
  ActionManualResult,
  ActionPivotResult,
  AssessmentInput,
  evaluateAssessment,
  ExperimentAResult,
  ExperimentBResult,
  ExperimentCResult,
  SelfGuess,
} from './engine/scoring';
import { sound } from './utils/sound';

const TOTAL_SLIDES = 10;

export const App: React.FC = () => {
  const [slideIndex, setSlideIndex] = useState<number>(1);
  const [muted, setMuted] = useState<boolean>(false);

  const [manual, setManual] = useState<ActionManualResult | null>(null);
  const [expA, setExpA] = useState<ExperimentAResult | null>(null);
  const [expB, setExpB] = useState<ExperimentBResult | null>(null);
  const [pivot, setPivot] = useState<ActionPivotResult | null>(null);
  const [expC, setExpC] = useState<ExperimentCResult | null>(null);
  const [selfGuess, setSelfGuess] = useState<SelfGuess | null>(null);

  const assessmentInput: AssessmentInput | null = useMemo(() => {
    if (!manual || !expA || !expB || !pivot || !expC || !selfGuess) return null;
    return { manual, expA, expB, pivot, expC, selfGuess };
  }, [manual, expA, expB, pivot, expC, selfGuess]);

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
    setManual(null);
    setExpA(null);
    setExpB(null);
    setPivot(null);
    setExpC(null);
    setSelfGuess(null);
    setSlideIndex(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const progressPct = ((slideIndex - 1) / (TOTAL_SLIDES - 1)) * 100;

  const renderSlide = () => {
    if (slideIndex === 1) {
      return <OpeningSlide onStart={() => setSlideIndex(2)} />;
    }

    if (slideIndex === 2) {
      return (
        <ActionManual
          key="act-manual"
          onComplete={(res) => {
            setManual(res);
            setSlideIndex(3);
          }}
        />
      );
    }

    if (slideIndex === 3) {
      return (
        <ExperimentA
          key="exp-a"
          onComplete={(res) => {
            setExpA(res);
            setSlideIndex(4);
          }}
        />
      );
    }

    if (slideIndex === 4) {
      return (
        <ExperimentB
          key="exp-b"
          onComplete={(res) => {
            setExpB(res);
            setSlideIndex(5);
          }}
        />
      );
    }

    if (slideIndex === 5) {
      return (
        <ActionPivot
          key="act-pivot"
          onComplete={(res) => {
            setPivot(res);
            setSlideIndex(6);
          }}
        />
      );
    }

    if (slideIndex === 6 && expA) {
      return (
        <ExperimentC
          key="exp-c"
          expA={expA}
          onComplete={(res) => {
            setExpC(res);
            setSlideIndex(7);
          }}
        />
      );
    }

    if (slideIndex === 7) {
      return <RevealPlaneSlide key="reveal-1" onNext={() => setSlideIndex(8)} />;
    }

    if (slideIndex === 8) {
      return (
        <GuessSelfSlide
          key="guess-self"
          onComplete={(g) => {
            setSelfGuess(g);
            setSlideIndex(9);
          }}
        />
      );
    }

    if (slideIndex === 9 && assessmentResult && assessmentInput) {
      return (
        <RevealGapSlide
          key="reveal-2"
          result={assessmentResult}
          input={assessmentInput}
          onNext={() => setSlideIndex(10)}
        />
      );
    }

    if (slideIndex === 10 && assessmentResult && assessmentInput) {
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
            <span className="brand-mark">PEDAL MODE</span>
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
