export type ChoiceOption = {
  id: 'A' | 'B' | 'C' | 'D';
  text: string;
  deltaL: number;
  deltaA: number;
};

export type ScenarioSlide = {
  slideNumber: number;
  id: string;
  act: 1 | 2 | 3;
  actLabel: string;
  tag: string;
  title: string;
  context: string;
  options: [ChoiceOption, ChoiceOption, ChoiceOption, ChoiceOption];
};

export const SCENARIO_SLIDES: ScenarioSlide[] = [
  {
    slideNumber: 2,
    id: 's1-friday-idea',
    act: 1,
    actLabel: 'ACT 1 · 시작과 탐색',
    tag: '장면 01',
    title: '금요일 밤 11시, 재밌는 아이디어가 떠올랐다',
    context: '주말 내내 써볼 수 있는 새 프로젝트가 문득 머리를 스쳤다. 지금 손이 먼저 가는 쪽은?',
    options: [
      { id: 'A', text: '일단 빈 폴더부터 만들고 돌아가는 10줄짜리 프로토타입을 찍어 본다.', deltaL: 2, deltaA: -1 },
      { id: 'B', text: '비슷한 게 이미 있는지 1시간 동안 검색하고 장단점 표부터 정리한다.', deltaL: -1, deltaA: 2 },
      { id: 'C', text: '30분만 빠르게 시장 조사를 해 보고, 빈틈이 보이면 오늘 밤 바로 띄운다.', deltaL: 2, deltaA: 2 },
      { id: 'D', text: '메모장에 한 줄 적어 두고 내일 컨디션 좋을 때 다시 생각해 본다.', deltaL: -2, deltaA: -1 },
    ],
  },
  {
    slideNumber: 3,
    id: 's2-restaurant-menu',
    act: 1,
    actLabel: 'ACT 1 · 시작과 탐색',
    tag: '장면 02',
    title: '처음 온 동네 맛집, 메뉴가 24개다',
    context: '배는 고픈데 메뉴판에 사진도 설명도 빼곡하다. 주문할 때 내 모습에 가장 가까운 쪽은?',
    options: [
      { id: 'A', text: '사진 보고 첫눈에 당기는 메뉴를 10초 만에 시킨다.', deltaL: 2, deltaA: -2 },
      { id: 'B', text: '리뷰 별점·사진·가격을 꼼꼼히 대조해 실패 없는 1등을 찾는다.', deltaL: -2, deltaA: 2 },
      { id: 'C', text: '인기 메뉴 3개만 빠르게 훑고 그중 하나를 고른다.', deltaL: 1, deltaA: 1 },
      { id: 'D', text: '고르기 피곤해서 옆 사람이 시키는 걸로 통일한다.', deltaL: -2, deltaA: -2 },
    ],
  },
  {
    slideNumber: 5,
    id: 's3-new-tool',
    act: 1,
    actLabel: 'ACT 1 · 시작과 탐색',
    tag: '장면 03',
    title: '낯선 도구나 게임을 처음 켰을 때',
    context: '메뉴와 단축키가 제법 복잡한 새 앱이나 게임을 설치했다. 첫 5분을 어떻게 쓰나?',
    options: [
      { id: 'A', text: '튜토리얼은 건너뛰고 버튼부터 다 눌러 보며 몸으로 부딪힌다.', deltaL: 2, deltaA: -1 },
      { id: 'B', text: '공식 가이드나 초반 공략을 한 번 정독한 뒤에 시작한다.', deltaL: -1, deltaA: 2 },
      { id: 'C', text: '핵심 규칙 3줄만 보고 바로 실전으로 들어가서 막힐 때 찾아본다.', deltaL: 2, deltaA: 1 },
      { id: 'D', text: '설정 화면만 조금 구경하다가 오늘은 끄고 내일 제대로 하기로 한다.', deltaL: -2, deltaA: 0 },
    ],
  },
  {
    slideNumber: 6,
    id: 's4-deadline-85',
    act: 2,
    actLabel: 'ACT 2 · 실행과 완성도',
    tag: '장면 04',
    title: '마감 3시간 전, 이미 85점짜리 완성본이 나왔다',
    context: '이대로 내도 욕먹을 일은 없는 수준이다. 남은 3시간을 어떻게 쓰나?',
    options: [
      { id: 'A', text: '지금 바로 제출하고 남은 3시간은 다음 작업이나 휴식에 쓴다.', deltaL: 2, deltaA: -2 },
      { id: 'B', text: '디테일이 거슬려 마감 1분 전까지 사소한 문구와 정렬을 계속 고친다.', deltaL: -1, deltaA: 2 },
      { id: 'C', text: '치명적 결함 2개만 딱 체크해서 고친 뒤 1시간 전에 제출한다.', deltaL: 2, deltaA: 2 },
      { id: 'D', text: '더 고칠 힘도, 그냥 낼 용기도 안 나서 화면만 오래 바라본다.', deltaL: -2, deltaA: 1 },
    ],
  },
  {
    slideNumber: 8,
    id: 's5-monday-five-tasks',
    act: 2,
    actLabel: 'ACT 2 · 실행과 완성도',
    tag: '장면 05',
    title: '해야 할 일이 5개 동시에 쌓인 월요일 오전',
    context: '급한 일, 중요한 일, 귀찮은 일이 한꺼번에 책상 위에 올라와 있다.',
    options: [
      { id: 'A', text: '우선순위 고민할 시간에 제일 빨리 끝낼 수 있는 것부터 10분 만에 쳐낸다.', deltaL: 2, deltaA: -1 },
      { id: 'B', text: '5개의 중요도·긴급도·의존 관계를 표로 정리해 완벽한 순서를 짜고 시작한다.', deltaL: -1, deltaA: 2 },
      { id: 'C', text: '가장 큰 1개만 먼저 30분 착수해 물꼬를 튼 뒤 나머지를 재배치한다.', deltaL: 2, deltaA: 1 },
      { id: 'D', text: '무엇부터 해야 할지 막막해서 메일함이나 뉴스를 잠시 훑는다.', deltaL: -2, deltaA: 0 },
    ],
  },
  {
    slideNumber: 9,
    id: 's6-good-work',
    act: 2,
    actLabel: 'ACT 2 · 실행과 완성도',
    tag: '장면 06',
    title: '인터넷에서 잘 만든 결과물을 봤을 때',
    context: '누군가 꽤 멋지게 만들어 공유한 작업물이 피드에 떴다. 가장 먼저 드는 생각은?',
    options: [
      { id: 'A', text: '"오 재밌네, 나도 비슷한 거 오늘 하나 만들어 볼까?"', deltaL: 2, deltaA: -1 },
      { id: 'B', text: '"여기는 잘했는데 이 구조는 허점이 있네. 왜 이렇게 설계했지?"', deltaL: -1, deltaA: 2 },
      { id: 'C', text: '"핵심 원리만 뜯어 보고 바로 내 방식대로 변형해 써먹어야겠다."', deltaL: 2, deltaA: 2 },
      { id: 'D', text: '"대단하네" 하고 넘기며 당장 내가 움직일 생각은 잘 안 든다.', deltaL: -2, deltaA: -1 },
    ],
  },
  {
    slideNumber: 10,
    id: 's7-lukewarm-project',
    act: 3,
    actLabel: 'ACT 3 · 전환과 미련',
    tag: '장면 07',
    title: '반쯤 만든 프로젝트가 생각보다 별로일 때',
    context: '몇 시간을 들였는데, 막상 굴려 보니 예상했던 만큼의 반응이나 재미가 나오지 않을 것 같다.',
    options: [
      { id: 'A', text: '미련 없이 접고 배운 것만 챙겨 바로 다음 아이디어로 간다.', deltaL: 2, deltaA: -1 },
      { id: 'B', text: '왜 잘못 판단했는지 처음 가정부터 끝까지 복기하느라 한동안 붙잡고 있다.', deltaL: -2, deltaA: 2 },
      { id: 'C', text: '딱 하루만 원인을 기록해 두고, 마감선을 넘기면 깔끔하게 접고 넘어간다.', deltaL: 1, deltaA: 2 },
      { id: 'D', text: '접기도 애매하고 계속하기도 싫어서 폴더에 그대로 방치한다.', deltaL: -2, deltaA: -1 },
    ],
  },
  {
    slideNumber: 12,
    id: 's8-bedtime-thought',
    act: 3,
    actLabel: 'ACT 3 · 전환과 미련',
    tag: '장면 08',
    title: '하루를 마치고 침대에 누웠을 때',
    context: '불을 끄고 눈을 감았을 때 머릿속에 더 자주 떠오르는 문장에 가까운 쪽은?',
    options: [
      { id: 'A', text: '"오늘 그래도 꽤 여러 개 밀어붙였네. 내일은 이거부터 해야지."', deltaL: 2, deltaA: -1 },
      { id: 'B', text: '"아까 그 결정이 최선이었을까? 다르게 했으면 더 나았을 텐데."', deltaL: -1, deltaA: 2 },
      { id: 'C', text: '"오늘 성과는 좋았는데, 저 한 부분이 아직 찜찜하다."', deltaL: 1, deltaA: 2 },
      { id: 'D', text: '"오늘 하루도 그냥 지나갔네. 내일은 좀 움직여야지."', deltaL: -2, deltaA: -1 },
    ],
  },
];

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

export const ARCHETYPES: Record<ArchetypeId, ArchetypeProfile> = {
  'overheated-twin-engine': {
    id: 'overheated-twin-engine',
    code: 'HIGH L · HIGH A',
    name: '과열 쌍엔진형',
    subtitle: '엑셀과 브레이크를 동시에 끝까지 밟고 달리는 타입',
    quadrantLabel: '고추진 × 고평가',
    summary:
      '아이디어를 빠르게 실행하는 추진력과, 빈틈을 놓치지 않는 검증 기준이 동시에 높게 작동합니다. 결과물 밀도는 높지만 머릿속 엔진이 쉴 틈이 없습니다.',
    trap: '만들면서 동시에 검열하기 때문에 에너지가 두 배로 소모되고, 여러 프로젝트를 동시에 벌려 과부하가 걸리기 쉽습니다.',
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
      '무작정 돌진하지도, 분석에 갇히지도 않습니다. 필요한 만큼만 비교한 뒤 현실적인 지점에서 출발하는 편입니다.',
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
      '고민할 시간에 이미 첫 버전을 띄워 놓는 추진력의 소유자입니다. 미루기가 적고 과거 선택에 대한 미련도 빨리 털어냅니다 (Pierro et al., 2011).',
    trap: '방향 점검이나 기존 대안 확인을 건너뛰어, 다 만든 뒤에 "이미 비슷한 게 있었네" 혹은 뒤처리 비용을 치를 수 있습니다.',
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
    role: '평가 모드가 높을수록 반사실적 사고("다른 선택을 했다면")와 사후 후회가 커지고, 추진 모드가 높을수록 다음 행동으로 빠르게 전환함을 실증 (실험 C 근거).',
  },
  {
    citation:
      'Pierro, A., Giacomantonio, M., Pica, G., Kruglanski, A. W., & Higgins, E. T. (2011). On the psychology of time in action: Regulatory mode orientations and procrastination. Journal of Personality and Social Psychology, 101(6), 1317–1331.',
    role: '추진 모드는 미루기를 유의하게 낮추는 반면, 평가 모드는 비교 과부하와 착수 지연과 연관됨을 실증.',
  },
];

export const CARD_POOL_SCORES = [58, 63, 67, 71, 74, 78, 81, 84, 87, 90, 92, 95] as const;
