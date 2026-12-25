import { describe, expect, it } from 'vitest';
import { SCENARIO_SLIDES, ChoiceOption } from '../data/slides';
import {
  classifyArchetype,
  evaluateAssessment,
  getScenarioBounds,
  qualityAtElapsedMs,
  scoreScenarios,
} from './scoring';

function makeAnswers(pick: (slideIndex: number) => ChoiceOption['id']): Record<string, ChoiceOption['id']> {
  const out: Record<string, ChoiceOption['id']> = {};
  SCENARIO_SLIDES.forEach((s, idx) => {
    out[s.id] = pick(idx);
  });
  return out;
}

describe('qualityAtElapsedMs diminishing-returns curve', () => {
  it('follows the exact 3-segment piecewise schedule', () => {
    expect(qualityAtElapsedMs(0)).toBe(70);
    expect(qualityAtElapsedMs(1000)).toBe(77.5);
    expect(qualityAtElapsedMs(2000)).toBe(85);
    expect(qualityAtElapsedMs(4000)).toBe(90);
    expect(qualityAtElapsedMs(6000)).toBe(95);
    expect(qualityAtElapsedMs(12000)).toBe(99.5);
    expect(qualityAtElapsedMs(20000)).toBe(99.5);
    expect(qualityAtElapsedMs(-500)).toBe(70);
  });
});

describe('scenario bounds & normalization', () => {
  it('computes exact bounds from SCENARIO_SLIDES', () => {
    const bounds = getScenarioBounds();
    expect(bounds).toEqual({ minL: -16, maxL: 16, minA: -10, maxA: 16 });
  });

  it('maps max L and max A choices to 100 and min choices to 0', () => {
    const maxLAnswers = makeAnswers((i) => {
      const best = [...SCENARIO_SLIDES[i].options].sort((a, b) => b.deltaL - a.deltaL)[0];
      return best.id;
    });
    expect(scoreScenarios(maxLAnswers).lChoice).toBeCloseTo(100, 5);

    const minLAnswers = makeAnswers((i) => {
      const worst = [...SCENARIO_SLIDES[i].options].sort((a, b) => a.deltaL - b.deltaL)[0];
      return worst.id;
    });
    expect(scoreScenarios(minLAnswers).lChoice).toBeCloseTo(0, 5);

    const maxAAnswers = makeAnswers((i) => {
      const best = [...SCENARIO_SLIDES[i].options].sort((a, b) => b.deltaA - a.deltaA)[0];
      return best.id;
    });
    expect(scoreScenarios(maxAAnswers).aChoice).toBeCloseTo(100, 5);
  });

  it('throws if a scenario answer is missing', () => {
    expect(() => scoreScenarios({})).toThrow(/Missing answer/);
  });
});

describe('classifyArchetype boundaries', () => {
  it('classifies all 7 base archetypes accurately at boundaries', () => {
    expect(classifyArchetype(70, 70).id).toBe('overheated-twin-engine');
    expect(classifyArchetype(69.9, 70).id).toBe('precision-navigator');
    expect(classifyArchetype(50, 50).id).toBe('precision-navigator');
    expect(classifyArchetype(70, 49.9).id).toBe('bulldozer-pioneer');
    expect(classifyArchetype(50, 49.9).id).toBe('impulse-igniter');
    expect(classifyArchetype(49.9, 70).id).toBe('blueprint-collector');
    expect(classifyArchetype(49.9, 50).id).toBe('timing-waiter');
    expect(classifyArchetype(49.9, 49.9).id).toBe('low-power-observer');
  });
});

describe('evaluateAssessment orthogonal behavior & mismatch badge', () => {
  it('triggers mismatch badge when self-report and slow perfectionist behavior diverge by >= 25 points', () => {
    const fastAnswers = makeAnswers(() => 'A');
    const res = evaluateAssessment({
      scenarioAnswers: fastAnswers,
      expA: { openedCount: 12, pickedScore: 95, maxSeenScore: 95, bestUnopenedScore: null, elapsedMs: 28000 },
      expB: { quality: 99.5, holdMs: 12000, timedOut: true },
      expC: { peeked: true, hesitationMs: 4500, mode: 'alternate-path' },
    });

    expect(res.lChoice).toBe(100);
    expect(res.aBeh).toBeGreaterThanOrEqual(95);
    expect(res.lBeh).toBeLessThanOrEqual(20);
    expect(res.gapScore).toBeGreaterThanOrEqual(25);
    expect(res.hasMismatchBadge).toBe(true);
    expect(res.rmqLRef).toBeGreaterThanOrEqual(1);
    expect(res.rmqLRef).toBeLessThanOrEqual(6);
  });

  it('supports orthogonal High-L + High-A (overheated-twin-engine) without false mismatch', () => {
    const highBothAnswers = makeAnswers(() => 'C');
    // Opens 9 cards rapidly (5.4s -> 600ms/card), ships decisively at 91% (4.4s -> wait 3.4s at 88.5%), quick peek
    const res = evaluateAssessment({
      scenarioAnswers: highBothAnswers,
      expA: { openedCount: 9, pickedScore: 92, maxSeenScore: 92, bestUnopenedScore: 95, elapsedMs: 5400 },
      expB: { quality: 88.5, holdMs: 3400, timedOut: false },
      expC: { peeked: true, hesitationMs: 1100, mode: 'unopened-card' },
    });

    expect(res.lBeh).toBeGreaterThanOrEqual(65);
    expect(res.aBeh).toBeGreaterThanOrEqual(65);
    expect(res.lFinal).toBeGreaterThanOrEqual(70);
    expect(res.aFinal).toBeGreaterThanOrEqual(70);
    expect(res.archetype.id).toBe('overheated-twin-engine');
    expect(res.hasMismatchBadge).toBe(false);
  });

  it('handles timeout penalty properly in Experiment B for blueprint-collector', () => {
    const answers = makeAnswers(() => 'B');
    const res = evaluateAssessment({
      scenarioAnswers: answers,
      expA: { openedCount: 11, pickedScore: 92, maxSeenScore: 92, bestUnopenedScore: 95, elapsedMs: 24000 },
      expB: { quality: 99.5, holdMs: 12000, timedOut: true },
      expC: { peeked: true, hesitationMs: 4200, mode: 'unopened-card' },
    });

    expect(res.breakdown.aHold).toBe(100);
    expect(res.breakdown.lHold).toBe(10);
    expect(res.archetype.id).toBe('blueprint-collector');
    expect(res.hasMismatchBadge).toBe(false);
  });

  it('supports Low-L + Low-A (low-power-observer) accurately', () => {
    const lowAnswers = makeAnswers(() => 'D');
    const res = evaluateAssessment({
      scenarioAnswers: lowAnswers,
      expA: { openedCount: 2, pickedScore: 71, maxSeenScore: 71, bestUnopenedScore: 95, elapsedMs: 7000 },
      expB: { quality: 74, holdMs: 6500, timedOut: false },
      expC: { peeked: false, hesitationMs: 4500, mode: 'unopened-card' },
    });

    expect(res.lFinal).toBeLessThan(50);
    expect(res.aFinal).toBeLessThan(50);
    expect(res.archetype.id).toBe('low-power-observer');
  });
});
