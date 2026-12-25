export type ArchetypeId =
  | 'overheated-twin-engine'
  | 'precision-navigator'
  | 'bulldozer-pioneer'
  | 'impulse-igniter'
  | 'blueprint-collector'
  | 'timing-waiter'
  | 'low-power-observer';

export type ArchetypeProfile = {
  id: ArchetypeId;
  code: string;
  name: string;
  subtitle: string;
  quadrantLabel: string;
  summary: string;
  trap: string;
  prescription: string;
  accent: string;
};

export const MANUAL_PAGES = [
  {
    page: 1,
    title: '01. 진행 방식',
    body: '앞으로 4개의 짧은 조작 장면이 이어집니다. 정답이나 오답은 없으며, 평소 손이 가는 대로 편하게 눌러 주시면 됩니다.',
  },
  {
    page: 2,
    title: '02. 측정 원리',
    body: '무엇을 골랐는지보다 얼마나 꼼꼼히 살펴보았는지(평가)와 얼마나 빠르게 움직였는지(추진)를 독립된 두 축으로 기록합니다.',
  },
  {
    page: 3,
    title: '03. 데이터 처리',
    body: '모든 조작 기록은 브라우저 안에서만 일회성으로 계산되며 외부 서버로 전송되지 않습니다.',
  },
] as const;

export const ARCHETYPES: Record<ArchetypeId, ArchetypeProfile> = {
  'overheated-twin-engine': {
    id: 'overheated-twin-engine',
    code: 'HIGH L · HIGH A',
    name: '과열 쌍엔진형',
    subtitle: '엑셀과 브레이크를 동시에 끝까지 밟고 달리는 타입',
    quadrantLabel: '고추진 × 고평가',
    summary:
      '빠르게 손이 움직이는 추진력과, 끝까지 따져 보고 확인하는 평가 기준이 동시에 높게 작동합니다. 결과물 밀도는 높지만 머릿속 엔진이 쉴 틈이 없습니다.',
    trap: '만들면서 동시에 검열하기 때문에 에너지가 두 배로 소모되고, 여러 일을 동시에 벌려 과부하가 걸리기 쉽습니다.',
    prescription:
      '추진과 평가를 같은 시간에 섞지 마세요. 30분은 조사·비교만 하고 타이머가 울리면 평가 모드를 끈 채 초안 완성까지 밀어붙이는 시간 분리가 가장 효과적입니다 (Kruglanski et al., 2000).',
    accent: '#D94E28',
  },
  'precision-navigator': {
    id: 'precision-navigator',
    code: 'BALANCED HIGH',
    name: '정밀 항해사형',
    subtitle: '기준은 챙기되 멈추지 않고 굴러가는 균형형',
    quadrantLabel: '균형 추진 × 평가',
    summary:
      '무작정 돌진하지도, 끝없는 비교에 갇히지도 않습니다. 필요한 만큼만 살펴본 뒤 현실적인 지점에서 출발하는 편입니다.',
    trap: '큰 실수는 적지만, 목표가 여러 개로 분산되면 어느 쪽에도 100% 속도를 내지 못하는 중간 정체가 올 수 있습니다.',
    prescription:
      '이번 주 핵심 과제 1개만 골라 평가 기준을 낮추고 추진 비중을 의도적으로 높여 보면 돌파 속도가 달라집니다.',
    accent: '#2B6E63',
  },
  'bulldozer-pioneer': {
    id: 'bulldozer-pioneer',
    code: 'HIGH L · LOW A',
    name: '불도저 개척자형',
    subtitle: '일단 만들고 부딪히며 배우는 최속 실행형',
    quadrantLabel: '고추진 × 저평가',
    summary:
      '설명서를 읽거나 망설일 시간에 이미 눌러서 확인하는 추진력의 소유자입니다. 미루기가 적고 지나간 선택에 대한 미련도 빨리 털어냅니다 (Pierro et al., 2011).',
    trap: '방향 점검이나 기존 대안 확인을 건너뛰어, 다 만든 뒤에 뒤처리 비용을 치를 수 있습니다.',
    prescription:
      '착수 직전에 딱 10분만 투자해 "이 조건이면 중단한다"는 1줄 기준만 적고 출발하세요.',
    accent: '#D94E28',
  },
  'impulse-igniter': {
    id: 'impulse-igniter',
    code: 'MOD L · LOW A',
    name: '충동 점화형',
    subtitle: '시작은 가볍고 빠른데 검증 구간에서 흥미가 식는 타입',
    quadrantLabel: '중추진 × 저평가',
    summary:
      '새로운 일에 뛰어드는 문턱이 낮아 초반 추진이 경쾌합니다. 다만 꼼꼼한 마무리·평가 구간에 들어가면 다음 재미있는 일로 시선이 옮겨가기 쉽습니다.',
    trap: '70%에서 멈춘 폴더와 미완성 시도가 쌓이기 쉽습니다.',
    prescription:
      '한 번에 끝낼 수 있는 2시간짜리 최소 단위로 일을 쪼개, 흥미가 식기 전에 완결 경험을 먼저 확보하세요.',
    accent: '#C98A1C',
  },
  'blueprint-collector': {
    id: 'blueprint-collector',
    code: 'LOW L · HIGH A',
    name: '설계도 수집가형',
    subtitle: '비교·조사·검토는 박사급인데 첫 삽 뜨기가 가장 어려운 타입',
    quadrantLabel: '저추진 × 고평가',
    summary:
      '허점을 찾아내고 더 나은 대안을 비교하는 눈이 매우 정확합니다. 대신 "이게 진짜 최선일까?"라는 질문이 첫 행동을 붙잡는 경우가 많습니다.',
    trap: 'Pierro et al.(2008, 2011)에서 나타나는 전형적인 평가 과부하 구간입니다. 착수 지연과 사후 후회가 동시에 커질 수 있습니다.',
    prescription:
      '완벽한 1안을 고르려 하지 말고 "어차피 버릴 15분짜리 연습본"이라고 이름 붙인 뒤 평가 모드를 잠시 끄고 시작해 보세요.',
    accent: '#26547C',
  },
  'timing-waiter': {
    id: 'timing-waiter',
    code: 'LOW L · MOD A',
    name: '타이밍 대기자형',
    subtitle: '기준은 분명한데 확신이 설 때까지 보류하는 신중형',
    quadrantLabel: '저추진 × 중평가',
    summary:
      '섣부른 결정을 피하고 상황을 차분히 지켜봅니다. 실수 확률은 낮지만, 확신이 100% 찰 때까지 기다리다 타이밍을 넘기기 쉽습니다.',
    trap: '선택지가 많을수록 사후 후회(Pierro et al., 2008)를 피하려다 결정을 계속 미루게 됩니다.',
    prescription:
      '비교할 선택지 수를 최대 3개로 인위 제한하고, 제한 시간이 끝나면 1순위를 자동 실행하는 규칙을 걸어 두세요.',
    accent: '#3B6A91',
  },
  'low-power-observer': {
    id: 'low-power-observer',
    code: 'LOW L · LOW A',
    name: '절전 관망형',
    subtitle: '지금은 비교할 힘도 밀어붙일 힘도 아껴 두는 상태',
    quadrantLabel: '저추진 × 저평가',
    summary:
      '현재는 실행 엔진과 평가 엔진 모두 낮은 출력으로 돌아가고 있습니다. 성향 자체보다 최근 피로·번아웃·동기 저하가 반영되었을 가능성이 큽니다.',
    trap: '이 상태에서 거창한 목표를 세우면 자책만 커지고 움직임은 더 줄어듭니다.',
    prescription:
      '큰 의사결정은 잠시 미루고, 평가가 필요 없는 5분짜리 초소형 완료 행동 1개와 충분한 회복부터 먼저 챙기세요.',
    accent: '#625E56',
  },
};

export const ACADEMIC_REFERENCES = [
  {
    citation:
      'Kruglanski, A. W., Thompson, E. P., Higgins, E. T., Atash, M. N., Pierro, A., Shah, J. Y., & Spiegel, S. (2000). To "do the right thing" or to "just do it": Locomotion and assessment as distinct self-regulatory imperatives. Journal of Personality and Social Psychology, 79(5), 793–815.',
    role: '추진(Locomotion)과 평가(Assessment)의 2축 직교 구조 및 원척도(RMQ, 1~6점) 제시. 선행 표본 평균 범위: Locomotion ≈ 3.9~4.7, Assessment ≈ 3.2~4.2.',
  },
  {
    citation:
      'Pierro, A., Leder, S., Mannetti, L., Higgins, E. T., Kruglanski, A. W., & Aiello, A. (2008). Regulatory mode effects on counterfactual thinking and regret. Journal of Experimental Social Psychology, 44(2), 321–329.',
    role: '평가 모드가 높을수록 반사실적 사고("다른 선택을 했다면")와 사후 후회가 커지고, 추진 모드가 높을수록 다음 행동으로 빠르게 전환함을 실증 (행동 5 근거).',
  },
  {
    citation:
      'Pierro, A., Giacomantonio, M., Pica, G., Kruglanski, A. W., & Higgins, E. T. (2011). On the psychology of time in action: Regulatory mode orientations and procrastination. Journal of Personality and Social Psychology, 101(6), 1317–1331.',
    role: '추진 모드는 미루기와 착수 지연을 유의하게 낮추는 반면, 평가 모드는 비교 과부하와 연관됨을 실증.',
  },
];

export const CARD_POOL_SCORES = [58, 63, 67, 71, 74, 78, 81, 84, 87, 90, 92, 95] as const;
