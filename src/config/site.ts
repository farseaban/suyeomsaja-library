export const SITE = {
  name: '수염사자의 서재',
  author: '수염사자',
  description: '책은 얼어붙은 바다를 깨뜨리는 도끼여야 한다 — 아이디어를 연결하고 사고 실험을 즐깁니다.',
  // 글 끝 글쓴이 상자의 한 줄 소개(사용자 노션 Vision 원문 그대로)와 그림 표기
  bio: '창의적인 개인이 넘쳐나는 세상을 꿈꿉니다.',
  artCredit: 'richa 그림',
  // 네이버 서치어드바이저 소유 확인 태그 값(사용자 11/08). 비밀 값이 아니다 — 누구나 페이지 소스에서 본다
  naverVerification: 'fb9c09fb2debaad2964ac9032934e0eb71ba1be6',
  // Cloudflare Web Analytics 토큰(사용자 11/10). 비밀 값이 아니다 — 페이지 소스에 그대로 실린다. 비우면 분석을 싣지 않는다
  cfAnalyticsToken: '2d755f4d0a7e4ea8baff493991386cac',
  // 유튜브 채널 주소. 비우면 꼬리말에 링크를 싣지 않는다
  youtube: '',
}

export const PALETTE = ['lav', 'mint', 'peach', 'sky', 'butter', 'rose'] as const
export type PaletteKey = (typeof PALETTE)[number]
export type Category = { slug: string; name: string; color: PaletteKey }

// 분야 추가·수정은 이 목록 한 곳에서 한다. 순서는 머리띠·꼬리말·서가에 나오는 순서다.
// 분야는 학문 이름이 아니라 독자가 얻으러 오는 것으로 묶는다(서점의 생활 제안형 진열).
// 이름만 보고 안에 무엇이 있을지 맞힐 수 있어야 한다 — 맞지 않는 글은 다른 서가로 보낸다.
// 색은 분야마다 명시한다 — 뜻이 가까운 분야끼리 한 색(돈·AI 동향, 일과 학습·AI 생산성).
const CATEGORY_LIST: [slug: string, name: string, color: PaletteKey][] = [
  // AI와 경제 서가를 맨 앞에 둔다(사용자 11/08).
  ['ai-work', '진짜 생산성을 늘리는 AI기술', 'butter'],
  ['tech', 'AI와 기술의 현재', 'sky'],
  ['economy', '돈과 세상의 원리', 'sky'],
  ['fact-check', '진실 혹은 거짓', 'peach'],
  ['learning', '일과 학습의 기술', 'butter'],
  ['philosophy', '철학의 아름다움', 'lav'],
  // 책 한 권을 중심에 놓고 쓴 서평(사용자 11/10). 작품·예술 현상을 여러 자료로 다루는 글은 '고전과 예술'로 — 이웃 분야라 같은 색
  ['books', '책이 건넨 문장', 'rose'],
  ['classics', '다시 보는 고전과 예술', 'rose'],
  ['nature', '인류와 생명의 수수께끼', 'mint'],
  // 한 문장(책·영화·사람의 말)을 중심에 놓은 짧은 글 — 인용 하나에 글 한 편(사용자 11/10). 책 전체를 다루면 '책이 건넨 문장'으로. 필자의 생각이 붙는 글이라 '여백'과 같은 색
  ['quotes', '마음에 남은 한마디', 'lav'],
  // 필자가 직접 쓴 짧은 수필·생각(사용자 11/10). 각주·도해 없이 올려도 된다. 대신 써 주지 않는다 — 필자의 글을 다듬어 올릴 뿐. 생각의 결이 가까운 철학과 같은 색
  ['margins', '여백에 적은 생각', 'lav'],
]

export const CATEGORIES: Category[] = CATEGORY_LIST.map(([slug, name, color]) => ({ slug, name, color }))

export function categoryByName(name: string): Category | undefined {
  return CATEGORIES.find((c) => c.name === name)
}
