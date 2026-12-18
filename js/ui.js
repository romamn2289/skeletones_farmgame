const PIXEL_ICONS = {
    hoe: [
      "................",
      "............kk..",
      "...........kHk..",
      "..........kHhk..",
      ".........kHhk...",
      "........kHhk....",
      ".......kHhk.....",
      "......kHhk......",
      ".....kHhk.......",
      "....kHhk........",
      "...kHhkkkk......",
      "..kHhkmmMmk.....",
      ".kHhkkmmMmk.....",
      ".khkkkmmmmk.....",
      "..kk.kmmmmk.....",
      "......kkkk......"
    ],
    can: [
      "................",
      "................",
      ".....kkkkkk.....",
      "....kmmMmmmk....",
      "...kmmMmmmmmk...",
      "..kmmMmmmmmmk.kk",
      "..kmmMmmmmmmkkmk",
      "..kmmMmmmmmmkkk.",
      "..kmmMmmmmmmk...",
      "...kmmmmmmmk....",
      "....kkkkkkkk....",
      "......b...b.....",
      ".....b...b......",
      "................",
      "................",
      "................"
    ],
    seedPumpkin: [
      "................",
      "......kkkk......",
      ".....kHHHHk.....",
      "....kkHHHHkk....",
      "....kwBBBBwk....",
      "...kwBBBBBBwk...",
      "...kwBooBBowk...",
      "...kwBooooBwk...",
      "...kwBBooBBwk...",
      "...kwBBBBBBwk...",
      "....kwBBBBwk....",
      ".....kkkkkk.....",
      "................",
      "................",
      "................",
      "................"
    ],
    seedTurnip: [
      "................",
      "......kkkk......",
      ".....kHHHHk.....",
      "....kkHHHHkk....",
      "....kwBBBBwk....",
      "...kwBBBBBBwk...",
      "...kwBggBBgwk...",
      "...kwBggggBwk...",
      "...kwBBggBBwk...",
      "...kwBBBBBBwk...",
      "....kwBBBBwk....",
      ".....kkkkkk.....",
      "................",
      "................",
      "................",
      "................"
    ],
    pumpkin: [
      "................",
      ".......kgk......",
      "......kgGk......",
      ".....kgGGgk.....",
      "...kkoooooook...",
      "..kooOoooooook..",
      "..kOooooooooOk..",
      "..kooooOOoooook.",
      "..kooOoooooooOk.",
      "..kooooooooOook.",
      "...koooooooook..",
      "....kkkkkkkkk...",
      "................",
      "................",
      "................",
      "................"
    ],
    turnip: [
      "................",
      ".....gg..gg.....",
      "....gGGggGGg....",
      ".....gGGGGg.....",
      "......kwwk......",
      ".....kwwwwk.....",
      "....kwpwwpwk....",
      "....kwwppwwk....",
      "....kwpwwpwk....",
      ".....kwwwwk.....",
      "......kwwk......",
      ".......kk.......",
      "................",
      "................",
      "................",
      "................"
    ],
    skull: [
      "................",
      "....kkkkkkkk....",
      "...kwwwwwwwwk...",
      "..kwwwwwwwwwwk..",
      "..kwwkkwwkkwwk..",
      "..kwkkkkkkkkwk..",
      "..kwwkkwwkkwwk..",
      "..kwwwwwwwwwwk..",
      "..kwwwkkkkwwwk..",
      "..kwwkwkwkwwwk..",
      "..kwwwkkkkwwwk..",
      "...kwwwwwwwwk...",
      "....kwwwwwwk....",
      ".....kkkkkk.....",
      "................",
      "................"
    ]
};
const ICON_PALETTE = {
  k: '#100b0a',  // контур
  H: '#c9a227',  // светлая кость рукояти
  h: '#8a6a1c',
  m: '#9aa0ac',  // металл
  M: '#d6dbe4',
  b: '#7ec8e3',  // капли/вода
  g: '#3f7a45',  // листва
  G: '#6bbf5e',
  o: '#c96a1e',  // тыква
  O: '#f0a04b',
  w: '#e8e2d0',  // репа кость
  p: '#c9b8ff',
  y: '#ffe08a',
  Y: '#c98a2b',
  B: '#b09a74'
};
function pixelIconSvg(name) {
  const rows = PIXEL_ICONS[name];
  if (!rows) return '';
  let rects = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      const color = ICON_PALETTE[ch] || '#fff';
      rects += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + color + '"/>';
    }
  });
  return '<svg viewBox="0 0 16 16" width="100%" height="100%" shape-rendering="crispEdges" ' +
         'xmlns="http://www.w3.org/2000/svg">' + rects + '</svg>';
}

/*Иконки в углу экрана и в худе*/
document.addEventListener('DOMContentLoaded', () => {
  const av = el('hudAvatar');
  if (av) av.innerHTML = pixelIconSvg('skull');
});

/* ── Подсказки клавиш: сворачиваются в угол и не мешают обзору*/
document.addEventListener('DOMContentLoaded', () => {
  const hints = el('keyhints'), toggle = el('khToggle');
  toggle.addEventListener('click', () => {
    const hidden = hints.classList.toggle('hidden');
    toggle.textContent = hidden ? '⌨' : '«';
    toggle.title = hidden ? 'Показать подсказки' : 'Свернуть подсказки';
  });
});

/*Меню сна */
let sleepMenuOpen = false;
function openSleepMenu() {
  sleepMenuOpen = true;
  el('sleepMenu').classList.add('on');
}
function closeSleepMenu() {
  sleepMenuOpen = false;
  el('sleepMenu').classList.remove('on');
}
document.addEventListener('DOMContentLoaded', () => {
  el('sleepYes').addEventListener('click', () => {
    closeSleepMenu();
    const home = window.__scene && window.__scene.scene.get('home');
    const world = window.__scene;
    if (home && home.scene.isActive()) home.sleep();      // спать из дома
    else if (world && world.sleep) world.sleep();         // иной путь
  });
  el('sleepNo').addEventListener('click', closeSleepMenu);
});

/*Хотбар*/
function renderHotbar() {
  hotbarEl.innerHTML = S.slots.map((s, i) =>
    `<div class="slot ${i === S.selected ? 'selected' : ''}" data-i="${i}" title="${s.name}">
       <span class="key">${i + 1}</span>
       <span class="icon">${pixelIconSvg(s.icon)}</span>
       ${s.count !== undefined ? `<span class="count">${s.count}</span>` : ''}
     </div>`).join('');
  hotbarEl.querySelectorAll('.slot').forEach(node =>
    node.addEventListener('click', () => selectSlot(+node.dataset.i)));
  /* название выбранного предмета отдельной плашкой над панелью */
  const cur = S.slots[S.selected];
  if (cur) {
    slotNameEl.textContent = cur.name + (cur.count !== undefined ? ' ×' + cur.count : '');
    slotNameEl.style.display = 'block';
  }
}
function selectSlot(i) {
  S.selected = i; renderHotbar(); beep(600, .03);
  if (window.__scene) window.__scene.saveGame();
}
function updateTopbar() {
  const need = xpForLevel(S.level);
  lvlEl.textContent = '⭐ Уровень ' + S.level;
  xpfillEl.style.width = Math.min(100, (S.xp / need) * 100) + '%';
  xptextEl.textContent = S.xp + '/' + need + ' XP';
  shardsEl.textContent = S.shards;
  dayEl.textContent = '🌙 День ' + S.day;
}
function updateUI() { renderHotbar(); updateTopbar(); }

/*Кнопка сброса*/
/* Флаг блокирует автосейв: иначе beforeunload / visibilitychange
   успевают записать текущее состояние обратно после очистки. */
let suppressSave = false;
el('resetBtn').addEventListener('click', () => {
  if (confirm('Сбросить весь прогресс и начать заново?')) {
    suppressSave = true;
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* нет доступа */ }
    location.reload();
  }
});
