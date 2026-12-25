import {
  ARCHETYPES,
  ArchetypeProfile,
  ChoiceOption,
  SCENARIO_SLIDES,
} from '../data/slides';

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

export type ExperimentCResult = {
  peeked: boolean;
  hesitationMs: number;
  mode: 'unopened-card' | 'alternate-path';
};

export type AssessmentInput = {
  scenarioAnswers: Record<string, ChoiceOption['id']>;
  expA: ExperimentAResult;
  expB: ExperimentBResult;
  expC: ExperimentCResult;
};

export type AssessmentResult = {
  lChoice: number;
  aChoice: number;
  lBeh: number;
  aBeh: number;
  lFinal: number;
  aFinal: number;
  rmqLRef: number; // 1..6 reference scale conversion
  rmqARef: number; // 1..6 reference scale conversion
  counterfactualScore: number; // 0..100
  gapScore: number; // 0..100
  hasMismatchBadge: boolean;
  archetype: ArchetypeProfile;
  breakdown: {
    aCard: number;
    lCard: number;
    aHold: number;
    lHold: number;
    aCf: number;
    lCf: number;
  };
};

export const HOLD_MAX_MS = 12000;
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
 * - 0..2000ms:     70.0% -> 85.0% (fast early gain)
 * - 2000..6000ms:  85.0% -> 95.0% (slowing down)
 * - 6000..12000ms: 95.0% -> 99.5% (painfully slow perfectionist tail)
 */
export function qualityAtElapsedMs(elapsedMs: number): number {
  const t = clamp(elapsedMs, 0, HOLD_MAX_MS);
  if (t <= 2000) {
    const ratio = t / 2000;
    return round1(70 + 15 * ratio);
  }
  if (t <= 6000) {
    const ratio = (t - 2000) / 4000;
    return round1(85 + 10 * ratio);
  }
  const ratio = (t - 6000) / 6000;
  return round1(95 + 4.5 * ratio);
}

export function getScenarioBounds(): {
  minL: number;
  maxL: number;
  minA: number;
  maxA: number;
} {
  let minL = 0;
  let maxL = 0;
  let minA = 0;
  let maxA = 0;

  for (const slide of SCENARIO_SLIDES) {
    const ls = slide.options.map((o) => o.deltaL);
    const as = slide.options.map((o) => o.deltaA);
    minL += Math.min(...ls);
    maxL += Math.max(...ls);
    minA += Math.min(...as);
    maxA += Math.max(...as);
  }

  return { minL, maxL, minA, maxA };
}

export function scoreScenarios(answers: Record<string, ChoiceOption['id']>): {
  lChoice: number;
  aChoice: number;
  rawL: number;
  rawA: number;
} {
  let rawL = 0;
  let rawA = 0;

  for (const slide of SCENARIO_SLIDES) {
    const pickedId = answers[slide.id];
    const option = slide.options.find((o) => o.id === pickedId);
    if (!option) {
      throw new Error(`Missing answer for scenario slide: ${slide.id}`);
    }
    rawL += option.deltaL;
    rawA += option.deltaA;
  }

  const { minL, maxL, minA, maxA } = getScenarioBounds();
  const lChoice = clamp(((rawL - minL) / (maxL - minL)) * 100, 0, 100);
  const aChoice = clamp(((rawA - minA) / (maxA - minA)) * 100, 0, 100);

  return { lChoice, aChoice, rawL, rawA };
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
 * Orthogonal behavioral scoring aligned with Kruglanski et al. (2000):
 * - Assessment captures breadth of comparison, quality standard pushed, and counterfactual check.
 * - Locomotion captures execution tempo, shipping before diminishing-returns stall, and swift transition.
 * Thus both L_beh and A_beh can independently be high (fast & thorough) or low (slow & minimal).
 */
export function evaluateAssessment(input: AssessmentInput): AssessmentResult {
  const { lChoice, aChoice } = scoreScenarios(input.scenarioAnswers);

  // Experiment A: breadth (Assessment) vs tempo & decisiveness (Locomotion)
  const k = clamp(input.expA.openedCount, 1, 12);
  const aCard = ((k - 1) / 11) * 100;
  const msPerCard = Math.max(250, input.expA.elapsedMs / k);
  const paceScore = clamp(((2400 - msPerCard) / (2400 - 600)) * 100, 10, 95);
  const earlyBonus = (1 - (k - 1) / 11) * 100;
  const lCard = clamp(0.65 * paceScore + 0.35 * earlyBonus, 10, 95);

  // Experiment B: quality standard (Assessment) vs shipping before stall (Locomotion)
  const q = clamp(input.expB.quality, QUALITY_MIN, QUALITY_MAX);
  const aHold = input.expB.timedOut
    ? 100
    : ((q - QUALITY_MIN) / (QUALITY_MAX - QUALITY_MIN)) * 100;
  let lHold: number;
  if (input.expB.timedOut) {
    lHold = 10;
  } else if (input.expB.holdMs <= 3500) {
    // Shipped decisively in productive or early-refinement zone
    lHold = clamp(92 - (input.expB.holdMs / 3500) * 10, 82, 92);
  } else {
    // Progressive drop as user lingers deep in diminishing-returns tail
    const tailRatio = (input.expB.holdMs - 3500) / (HOLD_MAX_MS - 3500);
    lHold = clamp(82 - tailRatio * 68, 14, 82);
  }

  // Experiment C: counterfactual checking (Pierro et al., 2008) vs rapid transition
  const aCf = input.expC.peeked ? 85 : 20;
  const cfTempo = clamp(((5000 - input.expC.hesitationMs) / 3500) * 100, 15, 90);
  const lCf = input.expC.peeked
    ? clamp(0.5 * cfTempo + 0.5 * 30, 18, 65)
    : clamp(0.4 * cfTempo + 0.6 * 90, 55, 95);

  const aBeh = clamp(0.4 * aCard + 0.4 * aHold + 0.2 * aCf, 0, 100);
  const lBeh = clamp(0.35 * lCard + 0.45 * lHold + 0.2 * lCf, 0, 100);

  const lFinal = clamp(0.7 * lChoice + 0.3 * lBeh, 0, 100);
  const aFinal = clamp(0.7 * aChoice + 0.3 * aBeh, 0, 100);

  const gapScore = (Math.abs(lChoice - lBeh) + Math.abs(aChoice - aBeh)) / 2;
  const hasMismatchBadge = gapScore >= 25;

  // Reference 1..6 RMQ conversion (explicitly labeled as reference only)
  const rmqLRef = round1(1 + (lFinal / 100) * 5);
  const rmqARef = round1(1 + (aFinal / 100) * 5);

  // Counterfactual regret index combines Exp C peek + Assessment tendency
  const counterfactualScore = Math.round(clamp(0.6 * aCf + 0.4 * aFinal, 0, 100));

  const archetype = classifyArchetype(lFinal, aFinal);

  return {
    lChoice: Math.round(lChoice),
    aChoice: Math.round(aChoice),
    lBeh: Math.round(lBeh),
    aBeh: Math.round(aBeh),
    lFinal: Math.round(lFinal),
    aFinal: Math.round(aFinal),
    rmqLRef,
    rmqARef,
    counterfactualScore,
    gapScore: Math.round(gapScore),
    hasMismatchBadge,
    archetype,
    breakdown: {
      aCard: Math.round(aCard),
      lCard: Math.round(lCard),
      aHold: Math.round(aHold),
      lHold: Math.round(lHold),
      aCf,
      lCf: Math.round(lCf),
    },
  };
}

export function buildMismatchMessage(result: AssessmentResult, input: AssessmentInput): string {
  if (result.hasMismatchBadge) {
    if (result.aBeh > result.aChoice + 15) {
      return `선택지에서는 쿨한 편으로 답했지만, 실제 손은 카드 ${input.expA.openedCount}장을 열어 보고 완성도 ${input.expB.quality.toFixed(1)}%까지 붙잡았습니다. 생각보다 평가 페달이 훨씬 깊이 밟혀 있습니다.`;
    }
    if (result.lBeh > result.lChoice + 15) {
      return `스스로는 신중하다고 생각하지만, 실제 실험에서는 카드 ${input.expA.openedCount}장 만에 결정하고 완성도 ${input.expB.quality.toFixed(1)}%에서 빠르게 출하했습니다. 몸이 생각보다 훨씬 빨리 움직입니다.`;
    }
    return `머리로 고른 답(추진 ${result.lChoice}·평가 ${result.aChoice})과 손이 움직인 기록(추진 ${result.lBeh}·평가 ${result.aBeh}) 사이에 ${result.gapScore}점의 간극이 감지됐습니다.`;
  }

  return `머리로 고른 답(추진 ${result.lChoice}·평가 ${result.aChoice})과 실제 손의 조작 기록(추진 ${result.lBeh}·평가 ${result.aBeh})이 비교적 일관되게 맞물렸습니다.`;
}
