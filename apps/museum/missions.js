// 국립중앙박물관 관람 활동지의 문항. 학생 화면(index.html)과 어드민(admin.html)이 같이 읽는다.
// 문항 id는 museum_works 문서의 answers 열쇠다. 이미 낸 답이 있으면 id를 바꾸지 않는다.
// type: text, textarea, radio, checkbox, select, photo, rating, timer
// 모둠 관람은 없앴다(2026-11-30). 모든 학생이 자기 활동지를 따로 낸다.
// 사전(교실)과 사후(교실) 단계는 없앴다(2026-12-02). 박물관 현장 미션만 남는다.
// showIf: { field, equals } 이면 다른 답에 따라 보인다.

export const ROOMS = [
  '1층 선사고대관',
  '1층 중근세관',
  '1층 역사의 길 (개성 경천사지 십층석탑)',
  '2층 서화실 1실과 2실',
  '2층 사유의 방',
  '2층 기증관',
  '3층 청자실',
  '3층 분청사기 백자실',
  '3층 세계문화관'
];

export const CLOSED_NOTE =
  '2027년 1월 28일까지 휴실입니다. 2층 불교회화실, 목칠공예실, 서화실 3실과 4실, 3층 불교조각실, 금속공예실';

export const PHASES = [
  {
    id: 'onsite',
    label: '현장',
    when: '박물관에서',
    title: '관람 중: 미션 풀기',
    intro: '필수 미션을 먼저 하고, 시간이 남으면 선택 미션에 도전해요. 사진은 플래시를 끄고 찍어요. 쓰는 내용은 자동으로 저장돼서 새로고침해도 보던 미션에서 이어집니다.',
    sections: [
      {
        id: 'm1',
        badge: '필수',
        title: '나의 유물 고르기',
        place: '어느 전시실이든',
        intro: '전시실을 돌아보다 가장 눈에 들어온 유물 한 점을 골라요. 설명판을 읽기 전에 먼저 궁금한 것을 적어 봐요.',
        fields: [
          { id: 'm1_artifact', type: 'text', label: '나의 유물 이름', required: true, placeholder: '예: 백자 달항아리' },
          { id: 'm1_room', type: 'select', label: '전시실', required: true, options: ROOMS, help: CLOSED_NOTE },
          { id: 'm1_question', type: 'textarea', label: '실물을 보고 생긴 질문', required: true, placeholder: '예: 위아래를 따로 만들어 붙인 자국이 보일까?' },
          { id: 'm1_photo', type: 'photo', label: '유물 사진' },
          { id: 'm1_answer', type: 'textarea', label: '더 살펴보거나 설명판을 읽고 알게 된 것', required: true }
        ]
      },
      {
        id: 'm2',
        badge: '필수',
        title: '두 사람의 생각',
        place: '2층 사유의 방',
        intro: '나란히 놓인 두 금동미륵보살반가사유상을 천천히 둘러보며 비교해요.',
        fields: [
          { id: 'm2_diff', type: 'textarea', label: '두 점의 다른 점 2가지 (얼굴, 머리에 쓴 관, 옷 주름, 자세 등)', required: true },
          { id: 'm2_pick', type: 'textarea', label: '더 마음에 드는 쪽과 그 이유' },
          { id: 'm2_think', type: 'text', label: '반가사유상은 지금 무슨 생각을 하고 있을까?', placeholder: '자유롭게 상상해 보세요' }
        ]
      },
      {
        id: 'm3',
        badge: '필수',
        title: '타임머신: 그때도 지금도',
        place: '1층 선사고대관 또는 중근세관',
        intro: '지금 우리가 쓰는 물건과 하는 일이 비슷한 유물을 찾아요.',
        fields: [
          { id: 'm3_artifact', type: 'text', label: '유물 이름', required: true },
          { id: 'm3_today', type: 'text', label: '오늘날 비슷한 역할을 하는 물건', required: true, placeholder: '예: 맥가이버 칼' },
          { id: 'm3_photo', type: 'photo', label: '유물 사진' }
        ]
      },
      {
        id: 'solo',
        badge: '필수',
        title: '3분 멈춤 관찰',
        place: '어느 전시실이든',
        intro: '한 유물 앞에서 3분 동안 머물러요. 처음에는 안 보이던 것이 보이기 시작해요.',
        fields: [
          { id: 'solo_artifact', type: 'text', label: '관찰한 유물', required: true },
          { id: 'solo_timer', type: 'timer', seconds: 180, label: '3분 타이머' },
          { id: 'solo_find', type: 'textarea', label: '3분 동안 새로 발견한 것 3가지', required: true }
        ]
      },
      {
        id: 's1',
        badge: '선택',
        title: '탑 올려다보기',
        place: '1층 역사의 길',
        intro: '개성 경천사지 십층석탑의 층마다 새겨진 장면을 아래에서 위로 살펴봐요.',
        fields: [
          { id: 's1_photo', type: 'photo', label: '가장 마음에 드는 장면 사진' },
          { id: 's1_scene', type: 'textarea', label: '그 장면은 무엇처럼 보이나요?' }
        ]
      },
      {
        id: 's3',
        badge: '선택',
        title: '그림 속으로',
        place: '2층 서화실 1실과 2실',
        intro: '그림 하나를 골라 그 안으로 들어갔다고 상상해요.',
        fields: [
          { id: 's3_title', type: 'text', label: '그림 제목' },
          { id: 's3_sound', type: 'textarea', label: '그림 속에서 들릴 것 같은 소리 3가지' }
        ]
      },
      {
        id: 's5',
        badge: '선택',
        title: '나는 큐레이터',
        place: '어느 전시실이든',
        intro: '이 전시실에서 딱 한 점만 남겨야 한다면?',
        fields: [
          { id: 's5_room', type: 'select', label: '전시실', options: ROOMS },
          { id: 's5_keep', type: 'text', label: '남길 유물' },
          { id: 's5_why', type: 'textarea', label: '그 이유' },
          { id: 's5_photo', type: 'photo', label: '사진' }
        ]
      },
      {
        id: 'visited',
        badge: '필수',
        title: '오늘 들른 전시실',
        fields: [
          { id: 'visited_rooms', type: 'checkbox', label: '들른 곳을 모두 체크해요', required: true, options: ROOMS }
        ]
      }
    ]
  }
];
