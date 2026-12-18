'use strict';


const ASSET_CONFIG = {
  useExternal: false,          // ← включить true, для спрайтов в assets/
  path: 'assets/',             // ← папка с картинками

  files: {
    /*Персонажи */
    player:   'player.png',        // скелет-игрок
    npc1:     'npc1.png',          // Староста Мортимер
    npc2:     'npc2.png',          // Торговец Костя 
    npc3:     'npc3.png',          // Алхимик Лич 

    /* поверхности */
    grass:    'grass.png',
    dirt:     'dirt.png',
    stone:    'stone.png',
    water:    'water.png',

    /*рядки*/
    plotGrass:   'plot_grass.png',    // целина
    plotTilled:  'plot_tilled.png',   // вскопано
    plotWatered: 'plot_watered.png',  // полито

    /* Костяная тыква:3 стадии роста */
    pumpkin0: 'pumpkin_0.png',
    pumpkin1: 'pumpkin_1.png',
    pumpkin2: 'pumpkin_2.png',

    /* Призрачная репа: 3 стадии роста */
    turnip0:  'turnip_0.png',
    turnip1:  'turnip_1.png',
    turnip2:  'turnip_2.png',

    /* Природа и декор (без коллизий */
    tree:      'tree.png',
    rock:      'rock.png',
    tombstone: 'tombstone.png',
    flower:    'flower.png',
    mushroom:  'mushroom.png',

    /*Постройки*/
    house: 'house.png',           /* 64×64 */
    fence: 'fence.png',
    door:  'door.png',            // дверь снаружи

    /*Интерьер дома игрока*/
    floorWood:  'floor_wood.png',
    wallDark:   'wall_dark.png',
    bed:        'bed.png',        // кровать-иконка / малая
    bedBig:     'bed_big.png',    // двуспальная, 64×48
    doorIn:     'door_in.png',    // дверь изнутри
    window:     'window.png',
    rug:        'rug.png',
    candle:     'candle.png',
    tableSmall: 'table_small.png',
    portrait:   'portrait.png'    // картина с черепом на стене
  }
};

/*мир и балансед функци*/
const PIXEL_FONT = 'PixelSoul';   // пиксельный шрифт с кириллицей (см. css/fonts.css)

const TILE = 32;                  // размер клетки, px
const MAP_W = 25;                 // ширина карты в тайлах
const MAP_H = 20;                 // высота карты в тайлах
const WORLD_W = MAP_W * TILE;     // 800 px
const WORLD_H = MAP_H * TILE;     // 640 px

const SAVE_KEY = 'dolina-kostey-save-v1';   // ключ в localStorage
/* Рост идёт ПО ДНЯМ: daysPerStage - сколько дней нужно на одну стадию.
   Полив считается один раз и ускоряет текущую стадию (срезает день). */
const CROPS = {
  pumpkin: { name: 'Костяная тыква',  daysPerStage: 3, reward: 25, xp: 15 },
  turnip:  { name: 'Призрачная репа', daysPerStage: 2, reward: 15, xp: 10 }
};

const SEED_BUNDLE_COST = 5;                       // цена набора семян у Кости, черепков
const XP_BASE = 120;                              // XP до следующего уровня
const xpForLevel = level => XP_BASE * level;      // уровень 1 → 120, уровень 2 → 240 и т.д.

/*СТАРТОВОЕ СОСТОЯНИЕ ИГРОКА И ИНВЕНТАРЯ*/
const S = {
  level: 1,
  xp: 0,
  shards: 0,
  selected: 0,
  talkedMortimer: false,
  day: 1,
  slots: [
    { kind: 'tool',  icon: 'hoe',        name: 'Мотыга' },
    { kind: 'tool',  icon: 'can',        name: 'Лейка' },
    { kind: 'seeds', crop: 'pumpkin', icon: 'seedPumpkin', name: 'Сем. тыквы', count: 3 },
    { kind: 'seeds', crop: 'turnip',  icon: 'seedTurnip',  name: 'Сем. репы',  count: 3 },
    { kind: 'crop',  crop: 'pumpkin', icon: 'pumpkin',     name: 'Тыква', count: 0 },
    { kind: 'crop',  crop: 'turnip',  icon: 'turnip',      name: 'Репа',  count: 0 }
  ]
};

/* DOM-хелперы  */
const el = id => document.getElementById(id);
const hotbarEl = el('hotbar'), promptEl = el('prompt'), toastEl = el('toast'),
      dlgEl = el('dialog'), dlgNameEl = el('dlgName'), dlgTextEl = el('dlgText'),
      lvlEl = el('lvl'), xpfillEl = el('xpfill'), xptextEl = el('xptext'),
      shardsEl = el('shardsNum'), levelupEl = el('levelup'),
      dayEl = el('day'), dlgPicEl = el('dlgPic'),
      nightEl = el('nightfade'), nightTxtEl = el('nightTxt'),
      slotNameEl = el('slotName');

let toastTimer = null;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2300);
}
function showLevelUp() {
  levelupEl.textContent = '⭐ Уровень ' + S.level + '!';
  levelupEl.classList.add('show');
  setTimeout(() => levelupEl.classList.remove('show'), 2600);
  toast('Бонус: урожай зреет на день быстрее, +10% к награде');
}

/* звуки на WebAudio */
let audioCtx = null;
function beep(freq, dur = 0.08, delay = 0) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + delay;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'square'; o.frequency.value = freq; g.gain.value = 0.04;
    o.connect(g); g.connect(audioCtx.destination);
    o.start(t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.stop(t + dur);
  } catch (e) {}
}

/* диалоги (DOM-окно внизу экрана) */
let dialogOpen = false, dialogQueue = [], dialogOnEnd = null;
function openDialog(name, lines, onEnd, portraitKey) {
  dialogOpen = true; dialogQueue = lines.slice(); dialogOnEnd = onEnd || null;
  dlgNameEl.textContent = name;
  dlgTextEl.textContent = dialogQueue.shift();
  /* портрет*/
  const src = portraitKey && window.__scene && window.__scene.textures.exists(portraitKey)
    ? window.__scene.textures.getBase64(portraitKey) : null;
  if (src) { dlgPicEl.src = src; dlgEl.classList.remove('no-portrait'); }
  else { dlgPicEl.removeAttribute('src'); dlgEl.classList.add('no-portrait'); }
  dlgEl.classList.add('show');
  dlgEl.style.display = 'block';
  promptEl.style.display = 'none';
  beep(480, .05);
}
function advanceDialog() {
  if (!dialogOpen) return;
  if (dialogQueue.length) { dlgTextEl.textContent = dialogQueue.shift(); beep(520, .04); }
  else {
    dialogOpen = false; dlgEl.classList.remove('show'); dlgEl.style.display = 'none';
    const cb = dialogOnEnd; dialogOnEnd = null; if (cb) cb();
  }
}
