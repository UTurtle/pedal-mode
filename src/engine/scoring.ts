import { ARCHETYPES, ArchetypeProfile } from '../data/slides';

export type ActionManualResult = {
  pagesRead: number; // 0..3
  elapsedMs: number;
};

export type ExperimentAResult = {
  openedCount: number; // 1..12
  pickedScore: number;
  maxSeenScore: number;
  bestUnopenedScore: number | null; // null if openedCount === 12
  elapsedMs: number;
};

export type ExperimentBResult = {
  quality: number; // 70..99.5
  holdMs: number; // 0..12000
  timedOut: boolean;
};

export type ActionPivotResult = {
  switched: boolean; // true = cut losses & switched to Project B; false = stayed on Project A
  fixClicks: number; // how many times user clicked "fix & push"
  elapsedMs: number;
  timedOut: boolean;
};

export type ExperimentCResult = {
  peeked: boolean;
  hesitationMs: number;
  mode: 'unopened-card' | 'alternate-path';
};

export type SelfGuess = {
  guessedL: number; // 0..100
  guessedA: number; // 0..100
};

export type AssessmentInput = {
  manual: ActionManualResult;
  expA: ExperimentAResult;
  expB: ExperimentBResult;
  pivot: ActionPivotResult;
  expC: ExperimentCResult;
  selfGuess: SelfGuess;
};

export type AssessmentResult = {
  guessedL: number;
  guessedA: number;
  lFinal: number;
  aFinal: number;
  rmqLRef: number; // 1..6 reference scale conversion
  rmqARef: number; // 1..6 reference scale conversion
  counterfactualScore: number; // 0..100
  gapScore: number; // distance between self-guess and measured behavior
  hasMismatchBadge: boolean;
  archetype: ArchetypeProfile;
  breakdown: {
    aManual: number;
    lManual: number;
    aCard: number;
    lCard: number;
    aHold: number;
    lHold: number;
    aPivot: number;
    lPivot: number;
    aCf: number;
    lCf: number;
  };
};

export const HOLD_MAX_MS = 12000;
export const PIVOT_MAX_MS = 10000;
export const QUALITY_MIN = 70;
export const QUALITY_MAX = 99.5;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Piecewise diminishing-returns quality curve for Experiment B:
 * - 0..2000ms:     70.0% -> 85.0%
 * - 2000..6000ms:  85.0% -> 95.0%
 * - 6000..12000ms: 95.0% -> 99.5%
 */
export function qualityAtElapsedMs(elapsedMs: number): number {
  const t = clamp(elapsedMs, 0, HOLD_MAX_MS);
  if (t <= 2000) {
    return round1(70 + 15 * (t / 2000));
  }
  if (t <= 6000) {
    return round1(85 + 10 * ((t - 2000) / 4000));
  }
  return round1(95 + 4.5 * ((t - 6000) / 6000));
}

export function classifyArchetype(lFinal: number, aFinal: number): ArchetypeProfile {
  if (lFinal >= 70 && aFinal >= 70) {
    return ARCHETYPES['overheated-twin-engine'];
  }
  if (lFinal >= 50 && aFinal >= 50) {
    return ARCHETYPES['precision-navigator'];
  }
  if (lFinal >= 70 && aFinal < 50) {
    return ARCHETYPES['bulldozer-pioneer'];
  }
  if (lFinal >= 50 && aFinal < 50) {
    return ARCHETYPES['impulse-igniter'];
  }
  if (lFinal < 50 && aFinal >= 70) {
    return ARCHETYPES['blueprint-collector'];
  }
  if (lFinal < 50 && aFinal >= 50) {
    return ARCHETYPES['timing-waiter'];
  }
  return ARCHETYPES['low-power-observer'];
}

/**
 * Pure 5-action orthogonal behavioral scoring (Zero-Survey Edition).
 * Self-guess does NOT alter lFinal/aFinal; it only measures self-perception gap.
 */
export function evaluateAssessment(input: AssessmentInput): AssessmentResult {
  // 1) Action 1 — Manual vs Instant Start
  const pages = clamp(input.manual.pagesRead, 0, 3);
  const aManual = (pages / 3) * 100;
  // Decisive start tempo: fast jump-in OR fast skim scores high L; lingering scores low L
  const launchPace = clamp(((13000 - input.manual.elapsedMs) / 10500) * 100, 12, 95);
  const skipBonus = pages === 0 ? 92 : pages === 1 ? 72 : pages === 2 ? 52 : 35;
  const lManual = clamp(0.65 * launchPace + 0.35 * skipBonus, 12, 95);

  // 2) Action 2 — 12 Blind Cards
  const k = clamp(input.expA.openedCount, 1, 12);
  const aCard = ((k - 1) / 11) * 100;
  const msPerCard = Math.max(250, input.expA.elapsedMs / k);
  const paceScore = clamp(((2400 - msPerCard) / 1800) * 100, 10, 95);
  const earlyBonus = (1 - (k - 1) / 11) * 100;
  const lCard = clamp(0.65 * paceScore + 0.35 * earlyBonus, 10, 95);

  // 3) Action 3 — Diminishing-Returns Quality Hold
  const q = clamp(input.expB.quality, QUALITY_MIN, QUALITY_MAX);
  const aHold = input.expB.timedOut
    ? 100
    : ((q - QUALITY_MIN) / (QUALITY_MAX - QUALITY_MIN)) * 100;
  let lHold: number;
  if (input.expB.timedOut) {
    lHold = 10;
  } else if (input.expB.holdMs <= 3500) {
    lHold = clamp(92 - (input.expB.holdMs / 3500) * 10, 82, 92);
  } else {
    const tailRatio = (input.expB.holdMs - 3500) / (HOLD_MAX_MS - 3500);
    lHold = clamp(82 - tailRatio * 68, 14, 82);
  }

  // 4) Action 4 — Failing Project Pivot vs Fix
  const clicks = clamp(input.pivot.fixClicks, 0, 12);
  let aPivot: number;
  let lPivot: number;
  if (input.pivot.switched) {
    // Switching immediately without trying to debug = low A, high L
    // Testing a few fixes first then cleanly cutting losses = balanced A + high L
    aPivot = clamp(18 + clicks * 16, 18, 85);
    lPivot = clamp(((9000 - input.pivot.elapsedMs) / 6500) * 100, 35, 95);
  } else if (input.pivot.timedOut) {
    // Froze / hesitated until timeout
    aPivot = clamp(45 + clicks * 8, 45, 90);
    lPivot = clamp(15 + clicks * 5, 15, 45);
  } else {
    // Persisted and actively fixed Project A to 100%
    aPivot = clamp(72 + clicks * 4, 72, 98);
    // Fast relentless fixing = high L (twin engine); slow grinding = lower L
    lPivot = clamp(((9500 - input.pivot.elapsedMs) / 5500) * 100, 28, 86);
  }

  // 5) Action 5 — Counterfactual Peek (Pierro et al., 2008)
  const aCf = input.expC.peeked ? 85 : 20;
  const cfTempo = clamp(((5000 - input.expC.hesitationMs) / 3500) * 100, 15, 90);
  const lCf = input.expC.peeked
    ? clamp(0.5 * cfTempo + 0.5 * 30, 18, 65)
    : clamp(0.4 * cfTempo + 0.6 * 90, 55, 95);

  // Synthesize pure behavioral axes
  const aFinal = clamp(
    0.18 * aManual + 0.25 * aCard + 0.25 * aHold + 0.17 * aPivot + 0.15 * aCf,
    0,
    100
  );
  const lFinal = clamp(
    0.18 * lManual + 0.22 * lCard + 0.25 * lHold + 0.2 * lPivot + 0.15 * lCf,
    0,
    100
  );

  const guessedL = clamp(input.selfGuess.guessedL, 0, 100);
  const guessedA = clamp(input.selfGuess.guessedA, 0, 100);

  const gapScore = (Math.abs(guessedL - lFinal) + Math.abs(guessedA - aFinal)) / 2;
  const hasMismatchBadge = gapScore >= 25;

  const rmqLRef = round1(1 + (lFinal / 100) * 5);
  const rmqARef = round1(1 + (aFinal / 100) * 5);
  const counterfactualScore = Math.round(clamp(0.6 * aCf + 0.4 * aFinal, 0, 100));
  const archetype = classifyArchetype(lFinal, aFinal);

  return {
    guessedL: Math.round(guessedL),
    guessedA: Math.round(guessedA),
    lFinal: Math.round(lFinal),
    aFinal: Math.round(aFinal),
    rmqLRef,
    rmqARef,
    counterfactualScore,
    gapScore: Math.round(gapScore),
    hasMismatchBadge,
    archetype,
    breakdown: {
      aManual: Math.round(aManual),
      lManual: Math.round(lManual),
      aCard: Math.round(aCard),
      lCard: Math.round(lCard),
      aHold: Math.round(aHold),
      lHold: Math.round(lHold),
      aPivot: Math.round(aPivot),
      lPivot: Math.round(lPivot),
      aCf,
      lCf: Math.round(lCf),
    },
  };
}

export function buildGapNarrative(result: AssessmentResult, input: AssessmentInput): string {
  if (result.hasMismatchBadge) {
    if (result.aFinal > result.guessedA + 15) {
      return `스스로는 평가(A)를 ${result.guessedA}점 정도로 예상했지만, 실제 손은 설명서 ${input.manual.pagesRead}장·카드 ${input.expA.openedCount}장·완성도 ${input.expB.quality.toFixed(1)}%까지 파고들며 평가 ${result.aFinal}점을 찍었습니다.`;
    }
    if (result.lFinal > result.guessedL + 15) {
      return `스스로는 추진(L)을 ${result.guessedL}점으로 낮게 예상했지만, 실제 조작 템포와 결정 속도는 추진 ${result.lFinal}점이 나왔습니다. 생각보다 손이 훨씬 빨리 움직입니다.`;
    }
    return `머릿속 예상 좌표(추진 ${result.guessedL}·평가 ${result.guessedA})와 5번의 손동작 실측 좌표(추진 ${result.lFinal}·평가 ${result.aFinal}) 사이에 ${result.gapScore}점의 간극이 벌어졌습니다.`;
  }

  return `머릿속 예상(추진 ${result.guessedL}·평가 ${result.guessedA})과 5번의 실제 손동작 기록(추진 ${result.lFinal}·평가 ${result.aFinal})이 제법 정확히 일치했습니다.`;
}
