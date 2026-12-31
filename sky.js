// Măng Tre — sky.js: C2 bản đồ sao & sự tích thiên nhiên (SVG tương tác)
const $ = (s, p = document) => p.querySelector(s);

const SKY_BG = ['#0E1424', '#111A2E', '#0C1220'];

const CONSTELLATIONS = [
  {
    id: 'orion', name: 'Thợ Săn Ô-ri-ông',
    stars: [[120, 150], [95, 235], [150, 245], [135, 320], [110, 405], [175, 400]],
    lines: [[0, 1], [1, 3], [2, 3], [3, 4], [3, 5], [0, 2]],
    tale: 'Người thợ săn khổng lồ ô đai ba sao sáng rực, đi giữa trời đông mỗi mùa lạnh. Ông hay vác gậy đi suốt đêm, nên các vì sao cứ đi theo ông thành một hàng dài như đoàn người tí hon.',
    story: 'rua-va-tho',
  },
  {
    id: 'bigbear', name: 'Đại Hùng Tinh (Gấu Lớn)',
    stars: [[430, 90], [520, 70], [590, 125], [600, 215], [700, 235], [770, 180], [690, 110]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 2]],
    tale: 'Bảy ngôi sao sáng nhất xếp thành hình cái gáo múc nước. Ông bà mình bảo đó là chiếc gáo của sao Bắc Đẩu — ai lạc đường giữa đêm chỉ cần tìm gáo nước này là biết hướng về nhà.',
    story: 'coc-kien-troi',
  },
  {
    id: 'cassiopeia', name: 'Tiên Hậu (Công Chúa W)',
    stars: [[840, 120], [900, 165], [950, 110], [985, 175], [930, 230]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4]],
    tale: 'Nàng công chúa ngồi trên ngai vàng lấp lánh hình chữ W. Nàng thích soi gương bên sông Ngân Hà, ánh gương hắt lên trời thành năm vì sao xếp chữ W cong cong như nụ cười.',
    story: 'nang-tien-oc',
  },
  {
    id: 'lyra', name: 'Thiên Cầm (Đàn Nhạc)',
    stars: [[250, 480], [300, 450], [350, 470], [335, 530], [280, 540]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
    tale: 'Chiếc đàn bầu của trời đêm. Sợi dây Ngân Hà chính là dây đàn — gió tinh vân lướt qua, đàn kêu lên những nốt rất khẽ, chỉ các vì sao nhỏ mới nghe rõ.',
    story: 'gio-va-mat-troi',
  },
  {
    id: 'cygnus', name: 'Thiên Nga (Chú Thiên Nga)',
    stars: [[560, 350], [640, 330], [720, 310], [660, 390], [660, 450]],
    lines: [[0, 1], [1, 2], [1, 3], [3, 4]],
    tale: 'Chú thiên nga trắng bay ngang sông Ngân Hà, cổ vươn dài về phía nam. Tương truyền chú từng chở một bé qua trời rất xa, rồi mỏi quá hóa thành chòm sao để nghỉ mãi ở đó.',
    story: 'chu-vit-xau-xi',
  },
  {
    id: 'scorpius', name: 'Thiên Yết (Con Bọ Cạp)',
    stars: [[80, 520], [140, 480], [200, 510], [250, 560], [330, 590], [400, 570], [430, 510], [410, 460]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]],
    tale: 'Con bọ cạp của trời có cái đuôi cong như móc, sáng đỏ rực lên một vì sao ở ngực. Nó nằm canh phía trời nam, giữ cho Ngân Hà không bị gió thổi lệch dòng.',
    story: 'con-rong-chau-tien',
  },
  {
    id: 'crater', name: 'Chén Vàng (Cái Chén)',
    stars: [[790, 420], [850, 390], [905, 425], [865, 480], [800, 470]],
    lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
    tale: 'Cái chén vàng ai đó để quên trên trời. Mỗi khi mưa về, chén hứng đầy nước sao rồi nghiêng nhẹ đổ xuống trần — thành những cơn mưa đêm buồn buồn mà êm.',
    story: 'coc-kien-troi',
  },
];

/* vẽ bầu trời */
const svg = $('#sky-map');
const NS = 'http://www.w3.org/2000/svg';
function el(tag, attrs) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
}

// nền
const defs = el('defs', {});
defs.innerHTML = `<radialGradient id="sky-glow" cx="50%" cy="42%" r="75%">
  <stop offset="0%" stop-color="#1B2742"/><stop offset="55%" stop-color="#101830"/><stop offset="100%" stop-color="#0A0F1E"/>
</radialGradient>`;
svg.append(defs);
svg.append(el('rect', { x: 0, y: 0, width: 1000, height: 640, fill: 'url(#sky-glow)' }));

// sao nền lấp lánh
for (let i = 0; i < 130; i++) {
  const c = el('circle', {
    cx: Math.random() * 1000, cy: Math.random() * 640,
    r: Math.random() * 1.3 + 0.3, fill: '#FBF3E4', opacity: 0.25 + Math.random() * 0.6,
    class: 'tw' + (Math.floor(Math.random() * 3) + 1),
  });
  svg.append(c);
}
// trăng
const moon = el('circle', { cx: 880, cy: 90, r: 34, fill: '#F2D9A0', class: 'sky-moon' });
svg.append(moon);

// Ngân Hà mờ
svg.append(el('path', {
  d: 'M-40 640 C 220 430 380 520 520 380 S 820 240 1040 300',
  stroke: 'rgba(159,196,216,.16)', 'stroke-width': 90, fill: 'none', 'stroke-linecap': 'round',
}));

// các chòm sao
const groups = {};
for (const c of CONSTELLATIONS) {
  const g = el('g', { class: 'sky-const', 'data-id': c.id, role: 'button', tabindex: 0, 'aria-label': c.name });
  for (const [a, b] of c.lines) {
    g.append(el('line', {
      x1: c.stars[a][0], y1: c.stars[a][1], x2: c.stars[b][0], y2: c.stars[b][1],
      stroke: 'rgba(242,185,80,.5)', 'stroke-width': 1.6, 'stroke-dasharray': '3 5',
    }));
  }
  c.stars.forEach(([x, y], i) => {
    const halo = el('circle', { cx: x, cy: y, r: 7, fill: 'rgba(242,185,80,.14)', class: 'sky-star-halo' });
    const star = el('circle', { cx: x, cy: y, r: i === 0 ? 5 : 3.4, fill: '#FFE9B0', class: 'sky-star' + (i === 0 ? ' sky-star--main' : '') });
    g.append(halo, star);
  });
  const [lx, ly] = c.stars[0];
  const label = el('text', { x: lx, y: ly - 14, class: 'sky-label', 'text-anchor': 'middle' });
  label.textContent = c.name.split('(')[0].trim();
  g.append(label);
  g.addEventListener('click', () => openCard(c));
  g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') openCard(c); });
  svg.append(g);
  groups[c.id] = g;
}

function openCard(c) {
  Object.values(groups).forEach((g) => g.classList.remove('is-on'));
  groups[c.id].classList.add('is-on');
  $('#sky-title').textContent = '✨ ' + c.name;
  $('#sky-tale').textContent = c.tale;
  $('#sky-read').href = `reader.html?slug=${c.story}`;
  $('#sky-listen').href = `night.html`;
  $('#sky-card').hidden = false;
}
$('#sky-x').addEventListener('click', () => {
  $('#sky-card').hidden = true;
  Object.values(groups).forEach((g) => g.classList.remove('is-on'));
});
