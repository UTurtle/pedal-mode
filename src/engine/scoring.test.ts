import { describe, expect, it } from 'vitest';
import {
  classifyArchetype,
  evaluateAssessment,
  qualityAtElapsedMs,
} from './scoring';

describe('qualityAtElapsedMs diminishing-returns curve', () => {
  it('follows the exact 3-segment piecewise schedule', () => {
    expect(qualityAtElapsedMs(0)).toBe(70);
    expect(qualityAtElapsedMs(2000)).toBe(85);
    expect(qualityAtElapsedMs(6000)).toBe(95);
    expect(qualityAtElapsedMs(12000)).toBe(99.5);
    expect(qualityAtElapsedMs(20000)).toBe(99.5);
  });
});

describe('classifyArchetype boundaries', () => {
  it('maps all 7 base archetypes accurately', () => {
    expect(classifyArchetype(70, 70).id).toBe('overheated-twin-engine');
    expect(classifyArchetype(69, 70).id).toBe('precision-navigator');
    expect(classifyArchetype(70, 49).id).toBe('bulldozer-pioneer');
    expect(classifyArchetype(55, 40).id).toBe('impulse-igniter');
    expect(classifyArchetype(45, 75).id).toBe('blueprint-collector');
    expect(classifyArchetype(45, 55).id).toBe('timing-waiter');
    expect(classifyArchetype(30, 30).id).toBe('low-power-observer');
  });
});

describe('pure 5-action behavioral scoring (Zero-Survey Edition)', () => {
  it('does NOT allow selfGuess to contaminate measured lFinal or aFinal', () => {
    const base = {
      manual: { pagesRead: 0, elapsedMs: 1400 },
      expA: { openedCount: 2, pickedScore: 87, maxSeenScore: 87, bestUnopenedScore: 95, elapsedMs: 1800 },
      expB: { quality: 82, holdMs: 1600, timedOut: false },
      pivot: { switched: true, fixClicks: 0, elapsedMs: 2100, timedOut: false },
      expC: { peeked: false, hesitationMs: 900, mode: 'unopened-card' as const },
    };

    const resA = evaluateAssessment({ ...base, selfGuess: { guessedL: 90, guessedA: 20 } });
    const resB = evaluateAssessment({ ...base, selfGuess: { guessedL: 10, guessedA: 95 } });

    expect(resA.lFinal).toBe(resB.lFinal);
    expect(resA.aFinal).toBe(resB.aFinal);
    expect(resA.archetype.id).toBe('bulldozer-pioneer');
    expect(resA.hasMismatchBadge).toBe(false);
    expect(resB.hasMismatchBadge).toBe(true);
    expect(resB.gapScore).toBeGreaterThanOrEqual(25);
  });

  it('produces overheated-twin-engine for fast thorough multi-action behavior', () => {
    const res = evaluateAssessment({
      manual: { pagesRead: 3, elapsedMs: 3200 },
      expA: { openedCount: 10, pickedScore: 92, maxSeenScore: 92, bestUnopenedScore: 95, elapsedMs: 5500 },
      expB: { quality: 89.5, holdMs: 3400, timedOut: false },
      pivot: { switched: false, fixClicks: 7, elapsedMs: 4200, timedOut: false },
      expC: { peeked: true, hesitationMs: 1000, mode: 'unopened-card' },
      selfGuess: { guessedL: 78, guessedA: 80 },
    });

    expect(res.lFinal).toBeGreaterThanOrEqual(70);
    expect(res.aFinal).toBeGreaterThanOrEqual(70);
    expect(res.archetype.id).toBe('overheated-twin-engine');
    expect(res.hasMismatchBadge).toBe(false);
  });

  it('produces blueprint-collector for slow perfectionist checking behavior', () => {
    const res = evaluateAssessment({
      manual: { pagesRead: 3, elapsedMs: 12000 },
      expA: { openedCount: 12, pickedScore: 95, maxSeenScore: 95, bestUnopenedScore: null, elapsedMs: 28000 },
      expB: { quality: 99.5, holdMs: 12000, timedOut: true },
      pivot: { switched: false, fixClicks: 4, elapsedMs: 10000, timedOut: true },
      expC: { peeked: true, hesitationMs: 4800, mode: 'alternate-path' },
      selfGuess: { guessedL: 25, guessedA: 85 },
    });

    expect(res.lFinal).toBeLessThan(40);
    expect(res.aFinal).toBeGreaterThanOrEqual(80);
    expect(res.archetype.id).toBe('blueprint-collector');
  });

  it('produces low-power-observer for slow minimal engagement behavior', () => {
    const res = evaluateAssessment({
      manual: { pagesRead: 0, elapsedMs: 13000 },
      expA: { openedCount: 2, pickedScore: 71, maxSeenScore: 71, bestUnopenedScore: 95, elapsedMs: 9500 },
      expB: { quality: 75, holdMs: 9000, timedOut: false },
      pivot: { switched: false, fixClicks: 0, elapsedMs: 10000, timedOut: true },
      expC: { peeked: false, hesitationMs: 5200, mode: 'unopened-card' },
      selfGuess: { guessedL: 35, guessedA: 35 },
    });

    expect(res.lFinal).toBeLessThan(50);
    expect(res.aFinal).toBeLessThan(50);
    expect(res.archetype.id).toBe('low-power-observer');
  });
});
