/* =====================================================
   문장 데이터 — 3언어 × 3문단 × 3문장
===================================================== */
const STORIES = {
  ko: [
    // 1문단: 출발
    [
      '지수는 낡은 배낭을 메고 서울역 플랫폼에 섰다.',
      '새벽 공기는 차가웠지만 그녀의 가슴은 설렘으로 가득했다.',
      '기차가 천천히 움직이기 시작하자 도시의 불빛이 뒤로 흘러갔다.',
    ],
    // 2문단: 여정
    [
      '경주에 도착한 지수는 첨성대 앞에서 한참을 멈춰 섰다.',
      '천년의 세월을 견뎌온 돌탑이 아침 햇살을 받아 빛나고 있었다.',
      '그녀는 조용히 눈을 감고 오래된 왕국의 숨결을 느꼈다.',
    ],
    // 3문단: 귀환
    [
      '여행의 마지막 날 밤 지수는 바닷가 모래사장에 앉았다.',
      '파도 소리와 함께 지난 며칠의 기억들이 마음속에 넘실댔다.',
      '집으로 돌아가는 길이 두렵지 않았다. 이제 그녀는 달라져 있었다.',
    ],
  ],
  en: [
    // Paragraph 1: The Call
    [
      'Aiden stood at the edge of the ancient forest, torch in hand.',
      'The village elder had warned him about the shadow creatures lurking within.',
      'Yet the missing children left him no choice but to step into the dark.',
    ],
    // Paragraph 2: The Trial
    [
      'Deep inside the forest, glowing runes lit the stone path ahead.',
      'Aiden pressed his palm against the cold bark of a twisted oak.',
      'A low hum filled the air, and the ground trembled beneath his feet.',
    ],
    // Paragraph 3: The Return
    [
      'Dawn broke as Aiden emerged from the trees, the children safe beside him.',
      'The village erupted in cheers, but he simply smiled and sat down.',
      'True courage, he realized, was not the absence of fear but moving through it.',
    ],
  ],
  mix: [
    // 1문단: 스타트업 첫날
    [
      '민준은 노트북을 펼치며 팀의 daily standup을 기다렸다.',
      '스크린에는 우리 서비스의 dashboard가 실시간으로 업데이트되고 있었다.',
      'PM이 말했다. "오늘 sprint 목표는 user onboarding 개선이야."',
    ],
    // 2문단: 위기
    [
      '오후 세 시, 갑자기 서버의 error rate가 치솟기 시작했다.',
      '민준은 terminal을 열고 log를 분석하며 원인을 추적했다.',
      '"database connection이 문제야." 그는 팀 채널에 빠르게 메시지를 남겼다.',
    ],
    // 3문단: 해결
    [
      '두 시간의 debugging 끝에 민준은 드디어 bug를 수정했다.',
      'deploy 버튼을 누르는 순간 팀 전체가 Slack에서 환호했다.',
      '화면 너머의 사람들이 사용하는 서비스. 그게 그를 계속 달리게 했다.',
    ],
  ],
};

/* =====================================================
   단어 데이터 — 3언어 각 30개
===================================================== */
const WORDS = {
  ko: [
    '사과','바나나','하늘','구름','바람','노을','별빛','달빛','강물','산봉우리',
    '봄비','여름','가을','겨울','눈송이','꽃잎','나비','햇살','새벽','저녁',
    '기차','버스','도서관','카페','공원','바다','숲길','계단','창문','지붕',
  ],
  en: [
    'apple','river','cloud','flame','stone','grove','ocean','frost','bloom','spark',
    'sword','tower','quest','magic','night','brave','storm','light','peace','dream',
    'swift','ghost','trail','ember','lunar','crisp','blaze','glass','chess','drift',
  ],
  mix: [
    '사과','apple','하늘','cloud','바람','storm','별빛','star','강물','river',
    '카페','cafe','버스','bus','노을','sunset','겨울','winter','봄','spring',
    '꿈','dream','빛','light','밤','night','숲','forest','길','road',
  ],
};
