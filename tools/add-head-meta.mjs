import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const SITE = 'https://connectdream.kr';
const pages = {
  'index.html': { path: '/', desc: null },
  'free-course.html': { path: '/free-course.html', desc: '가입·결제 없이 하루 한 미션으로 AI를 익히는 그린 AI 30일 챌린지. 예제를 따라 하며 바로 쓸 결과물을 만들어 보세요.' },
  'paid-course.html': { path: '/paid-course.html', desc: '코딩을 모르는 분을 위한 12주 과정입니다. 하루 한 장, 글과 그림으로 배우고 AI에게 말로 시켜 홈페이지, 모임 방명록, AI 비서까지 직접 만듭니다.' },
  'classroom.html': { path: '/classroom.html', desc: '내가 듣는 커넥트드림 강의와 진도를 이어서 볼 수 있어요.' },
  'lesson.html': { path: '/lesson.html', desc: '커넥트드림 실습 강의. 화면을 보며 따라 하는 실무 AI.' },
  'assessment.html': { path: '/assessment.html', desc: null },
  'notices.html': { path: '/notices.html', desc: null },
  'refund.html': { path: '/refund.html', desc: null },
  'login.html': { path: '/login.html', desc: null },
  'terms.html': { path: '/terms.html', desc: null },
  'privacy.html': { path: '/privacy.html', desc: null },
  'challenge.html': { path: '/challenge.html', desc: '그린 AI 7일 챌린지. 하루 한 미션으로 AI 실습을 시작해요.' },
};
const ld = {
  '@context': 'https://schema.org', '@type': 'EducationalOrganization', name: '커넥트드림', url: SITE + '/',
  logo: SITE + '/img/connectdream-logo-square.png', slogan: 'AI로 꿈을 잇고 함께 이루는 사람들, 커넥트드림입니다.',
  founder: { '@type': 'Person', name: '황준식', jobTitle: 'AI 교육 강사' },
  sameAs: ['https://www.youtube.com/@connectdream', 'https://connectdream.kr/links'],
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
for (const [file, cfg] of Object.entries(pages)) {
  let html = readFileSync(root + file, 'utf8');
  if (html.includes('<!-- kk-meta -->')) { console.log('skip', file); continue; }
  const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
  const has = (re) => re.test(head);
  const title = (head.match(/<title>([^<]+)<\/title>/) || [])[1] || '커넥트드림';
  const desc = cfg.desc || (head.match(/<meta name="description" content="([^"]+)"/) || [])[1] || 'AI로 꿈을 잇고 함께 이루는 사람들, 커넥트드림입니다.';
  const url = SITE + cfg.path;
  const t = [];
  if (!has(/name="description"/)) t.push(`<meta name="description" content="${esc(desc)}">`);
  if (!has(/name="theme-color"/)) t.push('<meta name="theme-color" content="#f7f7f1">');
  if (!has(/rel="canonical"/)) t.push(`<link rel="canonical" href="${url}">`);
  if (!has(/property="og:type"/)) t.push('<meta property="og:type" content="website">');
  if (!has(/property="og:title"/)) t.push(`<meta property="og:title" content="${esc(title)}">`);
  if (!has(/property="og:description"/)) t.push(`<meta property="og:description" content="${esc(desc)}">`);
  t.push('<meta property="og:site_name" content="커넥트드림"><meta property="og:locale" content="ko_KR">');
  t.push(`<meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/og.png?v=20261229"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`);
  t.push(`<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${SITE}/og.png?v=20261229">`);
  if (!has(/rel="icon"/)) t.push('<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/icons/favicon-32x32.png" sizes="32x32" type="image/png"><link rel="icon" href="/icons/favicon-96.png" sizes="96x96" type="image/png">');
  t.push('<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest"><meta name="application-name" content="커넥트드림">');
  if (file === 'index.html') t.push(`<script type="application/ld+json">${JSON.stringify(ld)}</script>`);
  t.push('<script src="/pwa.js" defer></script>');
  const block = '\n<!-- kk-meta -->' + t.join('') + '<!-- /kk-meta -->\n';
  html = html.replace('</head>', block + '</head>');
  writeFileSync(root + file, html);
  console.log('ok', file, t.length);
}

