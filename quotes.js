/* ─────────────────────────────────────────────────────────────
   2026 YEAR-END LETTER — 영화 명대사 데이터
   · title/titleEn/year : 제목, 영제, 개봉 연도
   · lang    : 원문 언어 ('ko' | 'en' | 'ja' …)
   · quote   : 원문 대사 (줄 배열)
   · kr      : 한국어 번역 (한국 영화는 null)
   · director: 감독 (한국어 표기)
   · info    : 영화 소개 한두 줄
   · youtubeId : OST / 주제가 유튜브 영상 ID (임베드 재생용)
   · still   : 스틸컷 이미지 경로 (저장소 내 로컬 파일)
   · stillSource : 스틸컷 출처 ('FilmGrab' | 'TMDB')
   문장을 고치고 싶으면 이 파일만 수정하면 됩니다.
   ───────────────────────────────────────────────────────────── */
window.YEAR_END_QUOTES = [
  {
    id: 1,
    title: '멋진 인생',
    titleEn: "It's a Wonderful Life",
    year: 1946,
    lang: 'en',
    quote: ['Remember, no man is a failure who has friends.'],
    kr: [
      '기억해, 친구가 있는 사람은',
      '결코 실패한 인생이 아니야.'
    ],
    director: '프랭크 카프라',
    info: '인생이 무너진 밤, 천사가 조지에게 그가 남긴 것들을 보여 준다. 크리스마스 이브에 보는 가장 다정한 인생 찬가.',
    youtubeId: 'MG5XeDlY444',
    ostTitle: 'Main Title / Heaven — Dimitri Tiomkin (멋진 인생)',
    still: 'stills/01.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 2,
    title: '어바웃 타임',
    titleEn: 'About Time',
    year: 2013,
    lang: 'en',
    quote: [
      "We're all travelling through time together every day of our lives.",
      'All we can do is do our best to relish this remarkable ride.'
    ],
    kr: [
      '우리는 모두 매일 함께',
      '시간 여행을 하고 있어.',
      '우리가 할 수 있는 건',
      '이 멋진 여행을 최선을 다해',
      '즐기는 것뿐이야.'
    ],
    director: '리처드 커티스',
    info: '시간을 되돌릴 수 있는 아들에게 아버지가 가르쳐 준 건, 하루를 다시 사는 법이었다. 가족과 사랑에 대한 이야기.',
    youtubeId: 'B2KKcjSOBmk',
    ostTitle: 'How Long Will I Love You — Ellie Goulding (어바웃 타임)',
    still: 'stills/02.jpg',
    stillSource: 'TMDB'
  },
  {
    id: 3,
    title: '그녀',
    titleEn: 'Her',
    year: 2013,
    lang: 'en',
    quote: ["I just wanted you to know that there will be a piece of you in me always, and I'm grateful for that."],
    kr: [
      '내 안에 언제나',
      '당신의 한 조각이 남아 있을 거라는 걸,',
      '그리고 그게 정말 고맙다는 걸',
      '알아줬으면 해.'
    ],
    director: '스파이크 존즈',
    info: '외로운 편지 대필 작가 테오도어가 운영체제 사만다와 사랑에 빠진다. 사랑과 상실을 조용히 묻는 SF.',
    youtubeId: '5TuF73ciDos',
    ostTitle: 'Photograph — Arcade Fire (그녀)',
    still: 'stills/03.jpg',
    stillSource: 'TMDB'
  },
  {
    id: 4,
    title: '월플라워',
    titleEn: 'The Perks of Being a Wallflower',
    year: 2012,
    lang: 'en',
    quote: [
      "We didn't talk about anything heavy or light.",
      'We were just there together.',
      'And that was enough.'
    ],
    kr: [
      '거창하거나 가벼운 얘기를',
      '나눈 건 아니야.',
      '그냥 거기 함께 있었을 뿐인데,',
      '그걸로 충분했어.'
    ],
    director: '스티븐 크보스키',
    info: '첫사랑과 상처를 안고 고등학교를 지나는 찰리의 성장기. 터널을 지나던 밤, 찰리는 세상과 하나가 된다.',
    youtubeId: '44FId4BpMx0',
    ostTitle: 'Heroes (2017 Remaster) — David Bowie (월플라워)',
    still: 'stills/04.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 5,
    title: '업',
    titleEn: 'Up',
    year: 2009,
    lang: 'en',
    quote: ['Thanks for the adventure — now go have a new one!'],
    kr: [
      '멋진 모험을 함께해 줘서 고마웠어.',
      '이제 새로운 모험을 떠나봐!'
    ],
    director: '피트 닥터',
    info: '집을 풍선에 매달아 모험을 떠난 노인 칼과 소년 러셀. 사랑과 이별, 그리고 다시 시작하는 용기의 이야기.',
    youtubeId: 'S1uWHjhluTI',
    ostTitle: 'Married Life — Michael Giacchino (업)',
    still: 'stills/05.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 6,
    title: '승리호',
    titleEn: 'Space Sweepers',
    year: 2021,
    lang: 'ko',
    quote: ['그동안 정말 고마웠다.', '나도 너희들과 함께해서 행복했다.'],
    kr: null,
    director: '조성희',
    info: '2092년, 우주 쓰레기 수거선 승리호의 선원들이 마지막 임무에 뛰어든다. 낡은 배처럼 투박하고 따뜻한 팀.',
    youtubeId: '9cMg0k3HMOU',
    ostTitle: 'Space Sweepers Main Theme — 김태성 (승리호)',
    still: 'stills/06.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 7,
    title: '찬실이는 복도 많지',
    titleEn: 'Lucky Chan-sil',
    year: 2019,
    lang: 'ko',
    quote: ['제가 멀리 우주에서 응원할게요.', '고마웠어요. 오래오래 기억할게요.'],
    kr: null,
    director: '김초희',
    info: '영화 프로듀서 찬실이 마흔을 앞두고 서울에서 밀려나며 영화를 다시 만나는 이야기. 김초희 감독의 자전적 데뷔작.',
    youtubeId: '7t74fcgh81k',
    ostTitle: '찬실이는 복도 많지 — 이희문 (찬실이는 복도 많지)',
    still: 'stills/07.jpg',
    stillSource: 'TMDB'
  },
  {
    id: 8,
    title: '나미야 잡화점의 기적',
    titleEn: 'The Miracles of the Namiya General Store',
    year: 2017,
    lang: 'ko',
    quote: [
      '내 얘기를 누가 들어주기만 해도',
      '고마웠던 일, 자주 있었잖아?'
    ],
    kr: null,
    director: '히로키 류이치',
    info: '폐업한 잡화점의 편지함에 30년 전 편지들이 쏟아진다. 동네 아이와 할아버지가 나누는 시간을 넘은 답장.',
    youtubeId: 'jestEEstul8',
    ostTitle: 'REBORN — 山下達郎 (나미야 잡화점의 기적)',
    still: 'stills/08.jpg',
    stillSource: 'TMDB'
  },
  {
    id: 9,
    title: '헤어질 결심',
    titleEn: 'Decision to Leave',
    year: 2022,
    lang: 'ko',
    quote: [
      '사실 너 아니었으면 내 인생 공허했다,',
      '요렇게 좀 전해주세요.'
    ],
    kr: null,
    director: '박찬욱',
    info: '산에서 벌어진 추락사를 조사하는 형사 해준과 피해자의 아내 서래. 수사와 마음 사이에서 흔들리는 두 사람.',
    youtubeId: 'PAKzo_k_cp8',
    ostTitle: 'Seorae (Ending Theme) — 조영욱 (헤어질 결심)',
    still: 'stills/09.jpg',
    stillSource: 'KMDb'
  },
  {
    id: 10,
    title: '8월의 크리스마스',
    titleEn: 'Christmas in August',
    year: 1998,
    lang: 'ko',
    quote: [
      '내 기억 속의 무수한 사진들처럼',
      '사랑도 언젠가 추억으로 그친다는 것을',
      '난 알고 있었습니다.',
      '하지만 당신만은 추억이 되질 않았습니다.',
      '사랑을 간직한 채 떠날 수 있게 해 준',
      '당신께 고맙단 말을 남깁니다.'
    ],
    kr: null,
    director: '허진호',
    info: '시한을 선고받은 사진관 주인 정원과 주차단속원 다림이 보낸 여름. 이별을 담담히 준비하는 사람의 이야기.',
    youtubeId: 'bE5eQYcqIz8',
    ostTitle: '8월의 크리스마스 (Ending Title) — 조성우 (8월의 크리스마스)',
    still: 'stills/10.jpg',
    stillSource: 'TMDB'
  },
  {
    id: 11,
    title: '리틀 포레스트',
    titleEn: 'Little Forest',
    year: 2018,
    lang: 'ko',
    quote: [
      '혜원이가 힘들 때마다 이곳의',
      '흙냄새와 바람과 햇볕을 기억한다면,',
      '언제든 다시 털고 일어날 수 있을 거라는 걸',
      '엄마는 믿어.'
    ],
    kr: null,
    director: '임순례',
    info: '지친 도시 생활을 뒤로하고 고향에 돌아온 혜원이 사계절을 지내며 밥을 짓는다. 엄마의 편지와 오랜 친구들.',
    youtubeId: '9dgtsqXbPIk',
    ostTitle: '걷는 마음 — 융진 (리틀 포레스트)',
    still: 'stills/11.jpg',
    stillSource: 'TMDB'
  },
  {
    id: 12,
    title: '벌새',
    titleEn: 'House of Hummingbird',
    year: 2018,
    lang: 'ko',
    quote: [
      '어떻게 사는 것이 맞을까.',
      '어느 날 알 것 같다가도 정말 모르겠어.',
      '다만 나쁜 일들이 닥치면서도',
      '기쁜 일들이 함께 한다는 것.',
      '우리는 늘 누군가를 만나',
      '무언가를 나눈다는 것.',
      '세상은 참 신기하고 아름답다.'
    ],
    kr: null,
    director: '김보라',
    info: '1994년, 열네 살 은희가 가족과 친구, 한문학원 영지 선생님을 만나며 자란다. 잔잔하지만 오래 남는 성장담.',
    youtubeId: 'jFJBpMFEIf8',
    ostTitle: 'Everyone Is Here — Matija Strnisa (벌새)',
    still: 'stills/12.jpg',
    stillSource: 'TMDB'
  },
  {
    id: 13,
    title: '화양연화',
    titleEn: 'In the Mood for Love',
    year: 2000,
    lang: 'ko',
    quote: [
      '옛날에는 남에게 말 못 할 비밀이 있으면',
      '산에 올라가 나무를 찾고,',
      '그 나무에 구멍을 뚫어 비밀을 속삭인 다음',
      '흙으로 덮었대.',
      '그리고 그 비밀을 영원히 거기 두는 거야.'
    ],
    kr: null,
    director: '왕가위',
    info: '1962년 홍콩. 이웃집에 이사 온 주 씨와 수 부인은 서로의 배우자가 품은 마음을 알게 된다. 닿을 듯 닿지 않는 사랑.',
    youtubeId: '39Qdzx_Ge-g',
    ostTitle: 'Yumeji\'s Theme — Shigeru Umebayashi (화양연화)',
    still: 'stills/13.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 14,
    title: '러브레터',
    titleEn: 'Love Letter',
    year: 1995,
    lang: 'ja',
    quote: ['お元気ですか。', '私は元気です。'],
    kr: ['잘 지내시나요?', '저는 잘 지내요.'],
    director: '이와이 슌지',
    info: '약혼자의 3주기를 맞은 히로코가 보낸 편지에서 시작된, 눈 내리는 오타루의 유년과 첫사랑.',
    youtubeId: 'O0bUNr3-oiE',
    ostTitle: 'A Winter Story — Remedios (러브레터)',
    still: 'stills/14.jpg',
    stillSource: 'TMDB'
  },
  {
    id: 15,
    title: '퍼펙트 데이즈',
    titleEn: 'Perfect Days',
    year: 2023,
    lang: 'en',
    quote: ['Next time is next time. Now is now.'],
    kr: ['다음은 다음이고, 지금은 지금이야.'],
    director: '빔 벤더스',
    info: '도쿄에서 공중화장실을 청소하며 하루를 살아가는 히라야마. 음악과 책, 나무 그림자, 그리고 매일의 작은 빛.',
    youtubeId: '9wxI4KK9ZYo',
    ostTitle: 'Perfect Day — Lou Reed (퍼펙트 데이즈)',
    still: 'stills/15.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 16,
    title: '시네마 천국',
    titleEn: 'Cinema Paradiso',
    year: 1988,
    lang: 'en',
    quote: ["Life isn't like in the movies. Life... is much harder."],
    kr: [
      '인생은 영화처럼 흐르지 않아.',
      '인생은… 훨씬 더 힘들지.'
    ],
    director: '주세페 토르나토레',
    info: '어린 토토와 영사기사 알프레도의 우정, 그리고 영화가 사라져 가는 작은 마을. 영화에 보내는 가장 다정한 편지.',
    youtubeId: '6lRqY7eu0BU',
    ostTitle: 'Love Theme (Tema d\'Amore) — Ennio Morricone (시네마 천국)',
    still: 'stills/16.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 17,
    title: '해리가 샐리를 만났을 때',
    titleEn: 'When Harry Met Sally...',
    year: 1989,
    lang: 'en',
    quote: ['… when you realize you want to spend the rest of your life with somebody, you want the rest of your life to start as soon as possible.'],
    kr: [
      '…평생을 함께하고 싶다는 걸 깨닫는 순간,',
      '남은 인생이 그날 바로',
      '시작됐으면 싶어져.'
    ],
    director: '롭 라이너',
    info: '대학을 졸업하던 날 처음 만난 두 사람이 십이 년에 걸쳐 티격태격하며 사랑을 알아 간다. 새해 전야의 카운트다운.',
    youtubeId: '_UnQOfPwZfs',
    ostTitle: 'It Had to Be You — Harry Connick Jr. (해리가 샐리를 만났을 때)',
    still: 'stills/17.jpg',
    stillSource: 'TMDB'
  },
  {
    id: 18,
    title: '러브 액추얼리',
    titleEn: 'Love Actually',
    year: 2003,
    lang: 'en',
    quote: ["If you look for it, I've got a sneaky feeling you'll find that love actually is all around."],
    kr: [
      '찾아보려고 하면,',
      '사랑은 사실 어디에나 있다는',
      '느낌이 들 거예요.'
    ],
    director: '리처드 커티스',
    info: '크리스마스가 다가오는 런던의 열 가닥 사랑 이야기. 공항에 내리는 사람들을 보며 나누는 첫 독백.',
    youtubeId: 'lB8AQt0zTMw',
    ostTitle: 'Glasgow Love Theme (Piano Cover) — Craig Armstrong (러브 액추얼리)',
    still: 'stills/18.jpg',
    stillSource: 'TMDB'
  },
  {
    id: 19,
    title: '카사블랑카',
    titleEn: 'Casablanca',
    year: 1942,
    lang: 'en',
    quote: ["We'll always have Paris."],
    kr: ['우리에겐 언제나 파리가 있을 거야.'],
    director: '마이클 커티즈',
    info: '2차 세계대전의 모로코 카사블랑카. 카페 아메리킨의 릭 앞에 잊지 못한 옛 사랑 일자가 나타난다.',
    youtubeId: 'JBRg0JCAgZg',
    ostTitle: 'As Time Goes By — Dooley Wilson (카사블랑카)',
    still: 'stills/19.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 20,
    title: '그린 북',
    titleEn: 'Green Book',
    year: 2018,
    lang: 'en',
    quote: ['The world is full of lonely people afraid to make the first move.'],
    kr: [
      '세상은 먼저 손 내미는 걸 두려워하는',
      '외로운 사람들로 가득하지.'
    ],
    director: '피터 패럴리',
    info: '흑인 피아니스트 셜리와 이탈리아계 운전기사 토니가 미국 남부를 달린 실화 바탕 이야기. 편견을 넘어선 우정.',
    youtubeId: 'LVlyZro8KBM',
    ostTitle: 'Blue Skies — Kris Bowers (그린 북)',
    still: 'stills/20.jpg',
    stillSource: 'TMDB'
  },
  {
    id: 21,
    title: '인터스텔라',
    titleEn: 'Interstellar',
    year: 2014,
    lang: 'en',
    quote: ['Love is the one thing that transcends time and space.'],
    kr: [
      '사랑은 시간과 공간을 초월하는',
      '유일한 것이야.'
    ],
    director: '크리스토퍼 놀란',
    info: '지구를 떠나 인류의 새 터전을 찾아 나선 쿠퍼 일행. 아들과 딸을 향한 아버지의 시간.',
    youtubeId: 'JuSsvM8B4Jc',
    ostTitle: 'Cornfield Chase — Hans Zimmer (인터스텔라)',
    still: 'stills/21.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 22,
    title: '라라랜드',
    titleEn: 'La La Land',
    year: 2016,
    lang: 'en',
    quote: ["Here's to the fools who dream, crazy as they may seem."],
    kr: [
      '꿈꾸는 바보들에게 건배.',
      '미친 것처럼 보일지라도.'
    ],
    director: '데이미언 셔젤',
    info: '할리우드에서 꿈을 좇는 재즈 피아니스트 세바스찬과 배우 지망생 미아. 별빛 아래 이어지는 사랑과 선택.',
    youtubeId: 'GTWqwSNQCcg',
    ostTitle: 'City of Stars (Duet) — Ryan Gosling & Emma Stone (라라랜드)',
    still: 'stills/22.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 23,
    title: '소울',
    titleEn: 'Soul',
    year: 2020,
    lang: 'en',
    quote: [
      "I heard this story about a fish.",
      "He swims up to this older fish and says, 'I'm trying to find this thing they call the ocean.'",
      "'The ocean?' says the older fish. 'That's what you're in right now.'",
      "'This?' says the young fish. 'This is water. What I want is the ocean.'"
    ],
    kr: [
      '물고기 이야기를 들었어.',
      '어린 물고기가 늙은 물고기에게 말했대.',
      '“바다를 찾고 있어요.”',
      '“바다?” 늙은 물고기가 말했어.',
      '“지금 네가 있는 곳이 바로 바다야.”',
      '“이게요?” 어린 물고기가 말했어.',
      '“이건 물이잖아요. 내가 찾는 건 바다라고요.”'
    ],
    director: '피트 닥터',
    info: '재즈 피아니스트 조 가드너가 지구로 돌아가는 길에 만난 영혼 22. 살아 있다는 것의 ‘스파크’를 묻는 이야기.',
    youtubeId: 'zNXY1av-NUE',
    ostTitle: 'Epiphany — Trent Reznor & Atticus Ross (소울)',
    still: 'stills/23.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 24,
    title: '굿 윌 헌팅',
    titleEn: 'Good Will Hunting',
    year: 1997,
    lang: 'en',
    quote: ["It's not your fault."],
    kr: ['네 잘못이 아니야.'],
    director: '거스 밴 샌트',
    info: '천재적인 수학 재능을 가진 청소부 윌과 심리상담가 숀. 한마디씩 주고받으며 서로의 상처를 어루만진다.',
    youtubeId: 'gRUyC9veWtw',
    ostTitle: 'Miss Misery — Elliott Smith (굿 윌 헌팅)',
    still: 'stills/24.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 25,
    title: '플립',
    titleEn: 'Flipped',
    year: 2010,
    lang: 'en',
    quote: [
      'Some of us get dipped in flat, some in satin, some in gloss.',
      "But every once in a while you find someone who's iridescent, and when you do, nothing will ever compare."
    ],
    kr: [
      '어떤 사람은 무광으로,',
      '어떤 사람은 새틴으로,',
      '어떤 사람은 광택으로 태어나지.',
      '하지만 가끔은 무지갯빛인 사람을 만나게 돼.',
      '그런 사람을 만나면,',
      '그 무엇과도 비교할 수 없어.'
    ],
    director: '롭 라이너',
    info: '어릴 때부터 브라이스에게 마음을 뺏긴 줄리와, 그런 줄리를 모르고 지내던 브라이스. 첫사랑의 시선이 뒤바뀐다.',
    youtubeId: '-M6GLkA4MMY',
    ostTitle: 'Flipped Suite — Marc Shaiman (플립)',
    still: 'stills/25.jpg',
    stillSource: 'TMDB'
  },
  {
    id: 26,
    title: '미드나잇 인 파리',
    titleEn: 'Midnight in Paris',
    year: 2011,
    lang: 'en',
    quote: ['Nostalgia is denial — denial of the painful present.'],
    kr: [
      '향수는 부정이야.',
      '고통스러운 현재에 대한 부정이지.'
    ],
    director: '우디 앨런',
    info: '자정이 되면 1920년대 파리로 시간 여행하는 시나리오 작가 길. 어느 시대가 진짜 ‘황금기’인지 묻는다.',
    youtubeId: 'NyDz4Okg-Hs',
    ostTitle: 'Si tu vois ma mère (Slow) — Sidney Bechet (미드나잇 인 파리)',
    still: 'stills/26.jpg',
    stillSource: 'TMDB'
  },
  {
    id: 27,
    title: '그랜드 부다페스트 호텔',
    titleEn: 'The Grand Budapest Hotel',
    year: 2014,
    lang: 'en',
    quote: ['You see, there are still faint glimmers of civilization left in this barbaric slaughterhouse that was once known as humanity.'],
    kr: [
      '보세요, 한때 인류라 불리던',
      '이 야만적인 도살장에도',
      '아직 문명의 희미한 빛은 남아 있답니다.'
    ],
    director: '웨스 앤더슨',
    info: '전설적인 호텔 지배인 무스타파와 로비 보이 제로의 유산과 모험. 화려한 색채와 시적인 유머.',
    youtubeId: '3bF0WciTZzg',
    ostTitle: 'Mr. Moustafa (Piano Cover) — Alexandre Desplat (그랜드 부다페스트 호텔)',
    still: 'stills/27.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 28,
    title: '코코',
    titleEn: 'Coco',
    year: 2017,
    lang: 'en',
    quote: [
      'Remember me, though I have to say goodbye.',
      "Remember me, don't let it make you cry.",
      "For even if I'm far away, I hold you in my heart."
    ],
    kr: [
      '기억해 줘, 작별 인사를 해야 하지만.',
      '기억해 줘, 울지 않아도 돼.',
      '멀리 떨어져 있어도,',
      '널 내 마음에 담아둘게.'
    ],
    director: '리 언크리치',
    info: '음악을 금지한 가족 사이에서 기타를 터치다 죽은 자들의 나라로 건너간 소년 미겔. 가족과 기억의 이야기.',
    youtubeId: 'A0azOIk0Kvg',
    ostTitle: 'Remember Me (Reunion) — Anthony Gonzalez & Ana Ofelia Murguía (코코)',
    still: 'stills/28.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 29,
    title: '포레스트 검프',
    titleEn: 'Forrest Gump',
    year: 1994,
    lang: 'en',
    quote: [
      "My mama always said",
      "you've got to put the past behind you before you can move on."
    ],
    kr: [
      '우리 엄마는 늘 말했지.',
      '앞으로 나아가려면',
      '과거는 뒤에 두어야 한다고.'
    ],
    director: '로버트 저메키스',
    info: '앨라배마의 순수한 청년 포레스트가 미국 현대사를 뚫고 달린다. 사랑과 상실, 그리고 앞으로 나아가는 법.',
    youtubeId: '2XHwX_BVzcM',
    ostTitle: 'Suite from Forrest Gump — Alan Silvestri (포레스트 검프)',
    still: 'stills/29.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 30,
    title: '빅 피쉬',
    titleEn: 'Big Fish',
    year: 2003,
    lang: 'en',
    quote: [
      "The strange thing is, there's not a sad face to be found.",
      'Everyone is just so glad to see you, and send you off right.'
    ],
    kr: [
      '이상한 건, 슬픈 얼굴이 하나도 없다는 거야.',
      '모두들 너를 만나서,',
      '제대로 배웅해 주게 돼서 기뻐하고 있어.'
    ],
    director: '팀 버튼',
    info: '병상의 아버지가 남긴 거짓말 같은 이야기들을, 아들이 마지막에 이어 쓴다. 노란 수선화 밭의 전설.',
    youtubeId: '__1JdQQ0Zso',
    ostTitle: 'Big Fish (Titles) — Danny Elfman (빅 피쉬)',
    still: 'stills/30.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 31,
    title: '메멘토',
    titleEn: 'Memento',
    year: 2000,
    lang: 'en',
    quote: ["I have to believe that my actions still have meaning, even if I can't remember them."],
    kr: [
      '기억하지 못하더라도,',
      '내가 해 온 일들엔 여전히',
      '의미가 있다고 믿어야 해.'
    ],
    director: '크리스토퍼 놀란',
    info: '단기 기억 상실에 걸린 레너드가 아내를 죽인 범인을 쫓아 남긴 메모와 문신을 따라간다. 거꾸로 흐르는 스릴러.',
    youtubeId: 'Xwd8GTF-Tss',
    ostTitle: 'Memento (Main Theme) — David Julyan (메멘토)',
    still: 'stills/31.jpg',
    stillSource: 'FilmGrab'
  },
  {
    id: 32,
    title: '캐스트 어웨이',
    titleEn: 'Cast Away',
    year: 2000,
    lang: 'en',
    quote: [
      'I know what I have to do now. I gotta keep breathing.',
      'Because tomorrow, the sun will rise.',
      'Who knows what the tide could bring?'
    ],
    kr: [
      '이제 내가 뭘 해야 하는지 알아.',
      '계속 숨을 쉬어야 해.',
      '내일이면 해가 다시 뜰 테니까.',
      '밀물이 무엇을 가져올지 누가 알겠어?'
    ],
    director: '로버트 저메키스',
    info: '화물기 추락으로 무인도에 홀로 남은 페덱스 직원 척. 시간을 붙잡으려 애쓰던 남자가 바다에게 다시 살아갈 이유를 배운다.',
    youtubeId: 'fMoFmICrISE',
    ostTitle: 'Cast Away (Main Theme) — Alan Silvestri (캐스트 어웨이)',
    still: 'stills/32.jpg',
    stillSource: 'TMDB'
  },
  {
    id: 33,
    title: '뉴욕의 연인들',
    titleEn: "New Year's Eve",
    year: 2011,
    lang: 'en',
    quote: [
      "That's what New Year's is all about.",
      'Getting another chance. A chance to forgive.',
      'To do better, to do more, to give more, to love more.'
    ],
    kr: [
      '그게 바로 새해의 의미예요.',
      '다시 한 번 기회를 얻는 것.',
      '용서하고, 더 잘하고, 더 베풀고,',
      '더 사랑할 수 있는 기회요.'
    ],
    director: '게리 마셜',
    info: '새해 전야의 뉴욕, 타임스퀘어의 볼 드롭을 앞두고 저마다의 사연을 안은 사람들이 한 해의 마지막 밤을 함께 보낸다.',
    youtubeId: 'En4ghDgfP6M',
    ostTitle: 'Auld Lang Syne — Lea Michele (뉴욕의 연인들)',
    still: 'stills/33.jpg',
    stillSource: 'TMDB'
  }
];
