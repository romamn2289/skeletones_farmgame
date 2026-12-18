/*ПРОЦЕДУРНЫЕ ТЕКСТУРЫ 32×32 (пиксель-арт в духе Stardew Valley)*/
function drawSkeleton(g, o) {
  const bone = '#ece7da', dark = '#14141c';
  fill(g, o.robe, 1); g.fillRect(9, 16, 14, 14);                 // плащ/тело
  fill(g, bone, 1); g.fillRect(11, 19, 10, 2); g.fillRect(11, 23, 10, 2); // рёбра
  g.fillRect(5, 17, 3, 10); g.fillRect(24, 17, 3, 10);               // руки
  g.fillRect(8, 3, 16, 12); g.fillRect(11, 13, 10, 4);               // череп + челюсть
  fill(g, o.eye || dark, 1); g.fillRect(10, 7, 4, 4); g.fillRect(18, 7, 4, 4); // глаза
  fill(g, dark, 1); g.fillRect(15, 11, 2, 3);                    // нос
  g.fillRect(13, 14, 1, 3); g.fillRect(16, 14, 1, 3); g.fillRect(19, 14, 1, 3);    // зубы
  fill(g, bone, 1); g.fillRect(10, 30, 4, 2); g.fillRect(18, 30, 4, 2);        // стопы
  if (o.hat === 'brim')   { fill(g, o.hatColor, 1); g.fillRect(5, 2, 22, 3); g.fillRect(10, 0, 12, 3); }
  if (o.hat === 'cap')    { fill(g, o.hatColor, 1); g.fillRect(8, 1, 16, 4); g.fillRect(20, 4, 6, 2); }
  if (o.hat === 'pointy') { fill(g, o.hatColor, 1); g.fillRect(14, 0, 4, 4); g.fillRect(12, 4, 8, 4); g.fillRect(8, 8, 16, 3); }
  if (o.beard)     { fill(g, '#9a9faa', 1); g.fillRect(11, 13, 10, 5); }
  if (o.goldTooth) { fill(g, '#ffd97a', 1); g.fillRect(16, 14, 2, 3); }
}
function speckle(g, color, pts) { fill(g, color, 1); pts.forEach(p => g.fillRect(p[0], p[1], 2, 2)); }


function toHexColor(color) {
  if (typeof color === 'number') return color;
  if (typeof color !== 'string') return 0xffffff;
  const c = color.trim();
  if (c[0] === '#') {
    let h = c.slice(1);
    if (h.length === 3) h = h.split('').map(ch => ch + ch).join('');
    const n = parseInt(h, 16);
    return Number.isNaN(n) ? 0xffffff : n;
  }
  const m = c.match(/\d+/g);
  if (m && m.length >= 3) return (Number(m[0]) << 16) | (Number(m[1]) << 8) | Number(m[2]);
  return 0xffffff;
}
function fill(g, color, alpha) { g.fillStyle(toHexColor(color), alpha === undefined ? 1 : alpha); }

function makeTextures(scene) {
  const g = scene.add.graphics();
  const defs = {
    player: () => drawSkeleton(g, { robe: '#3d4f73' }),
    npc1:   () => drawSkeleton(g, { robe: '#5a4632', hat: 'brim',   hatColor: '#6b4f2e', beard: true }),
    npc2:   () => drawSkeleton(g, { robe: '#2f5a3a', hat: 'cap',    hatColor: '#3f7a4a', goldTooth: true }),
    npc3:   () => drawSkeleton(g, { robe: '#4a2f6b', hat: 'pointy', hatColor: '#5a3d8a', eye: '#7ef0ff' }),

    grass: () => { fill(g, '#33502f', 1); g.fillRect(0, 0, 32, 32);
      speckle(g, '#2a4426', [[3,5],[12,9],[22,4],[7,20],[18,24],[27,15],[5,28],[25,27]]);
      speckle(g, '#3f6338', [[9,14],[20,18],[2,12],[15,28],[28,22]]);
      fill(g, '#cfc4a8', 1); g.fillRect(14, 6, 3, 1); },
    dirt: () => { fill(g, '#6b5136', 1); g.fillRect(0, 0, 32, 32);
      speckle(g, '#5a422b', [[4,6],[14,12],[24,8],[8,22],[20,26],[28,18]]);
      speckle(g, '#7d6242', [[10,18],[22,14],[6,28],[26,28]]); },
    stone: () => { fill(g, '#7a7f8a', 1); g.fillRect(0, 0, 32, 32);
      fill(g, '#5f646e', 1);
      g.fillRect(0, 0, 32, 2); g.fillRect(0, 15, 32, 2); g.fillRect(0, 30, 32, 2);
      g.fillRect(0, 0, 2, 32); g.fillRect(15, 0, 2, 32); g.fillRect(30, 0, 2, 32);
      speckle(g, '#8a8f9a', [[6,6],[22,10],[10,22],[24,24]]); },
    water: () => { fill(g, '#274b73', 1); g.fillRect(0, 0, 32, 32);
      fill(g, '#3a6ea5', 1); g.fillRect(4, 8, 10, 2); g.fillRect(18, 20, 10, 2); g.fillRect(8, 26, 8, 2);
      speckle(g, '#2f5a8a', [[24,6],[6,16],[20,28]]); },

    plotGrass: () => {             // трава
      fill(g, '#33502f', 1); g.fillRect(0, 0, 32, 32);
      fill(g, '#3d5c37', 1); g.fillRect(3, 3, 26, 26);
      speckle(g, '#2f4a2b', [[7,9],[16,5],[11,17],[24,14],[19,24],[27,26]]);
      speckle(g, '#8a8271', [[4,4],[27,4],[4,27],[27,27]]);
      fill(g, '#8a8271', 0.5); g.fillRect(0, 0, 32, 1); g.fillRect(0, 31, 32, 1);
      g.fillRect(0, 0, 1, 32); g.fillRect(31, 0, 1, 32); 
    },
    plotTilled: () => { fill(g, '#4e3823', 1); g.fillRect(0, 0, 32, 32);
      fill(g, '#3d2b1a', 1); g.fillRect(0, 6, 32, 3); g.fillRect(0, 14, 32, 3); g.fillRect(0, 22, 32, 3);
      speckle(g, '#5a422b', [[6,10],[20,18],[26,26],[12,26]]); },
    plotWatered: () => { fill(g, '#2f2015', 1); g.fillRect(0, 0, 32, 32);
      fill(g, '#241a10', 1); g.fillRect(0, 6, 32, 3); g.fillRect(0, 14, 32, 3); g.fillRect(0, 22, 32, 3);
      fill(g, '#3a5a7a', 1); g.fillRect(6, 8, 4, 2); g.fillRect(20, 16, 4, 2); g.fillRect(26, 24, 4, 2); },

    pumpkin0: () => { fill(g, '#3f7a3a', 1); g.fillRect(15, 20, 2, 10);
      fill(g, '#4a9a4a', 1); g.fillRect(8, 16, 8, 4); g.fillRect(16, 14, 8, 4);
      fill(g, '#3d2b1a', 1); g.fillRect(12, 29, 8, 2); },
    pumpkin1: () => { fill(g, '#4a9a4a', 1); g.fillRect(6, 12, 20, 5);
      fill(g, '#e07a2a', 1); g.fillRect(12, 18, 8, 9);
      fill(g, '#3f7a3a', 1); g.fillRect(15, 15, 2, 3); },
    pumpkin2: () => { fill(g, '#e07a2a', 1); g.fillRect(6, 10, 20, 18);
      fill(g, '#c55f1a', 1); g.fillRect(10, 10, 2, 18); g.fillRect(20, 10, 2, 18);
      fill(g, '#3f7a3a', 1); g.fillRect(14, 4, 4, 6);
      fill(g, '#2a1a0a', 1); g.fillRect(10, 16, 3, 3); g.fillRect(19, 16, 3, 3); g.fillRect(12, 22, 8, 2); },

    turnip0: () => { fill(g, '#3f7a3a', 1); g.fillRect(15, 20, 2, 10);
      fill(g, '#5aaa5a', 1); g.fillRect(8, 16, 8, 4); g.fillRect(16, 14, 8, 4);
      fill(g, '#3d2b1a', 1); g.fillRect(12, 29, 8, 2); },
    turnip1: () => { fill(g, '#4a9a4a', 1); g.fillRect(8, 10, 16, 6);
      fill(g, '#ece7da', 1); g.fillRect(12, 16, 8, 11);
      fill(g, '#d8d0c0', 1); g.fillRect(15, 27, 2, 3); },
    turnip2: () => { fill(g, '#ece7da', 1); g.fillRect(8, 12, 16, 16);
      fill(g, '#9a4a9a', 1); g.fillRect(8, 12, 16, 5);
      fill(g, '#4a9a4a', 1); g.fillRect(10, 4, 12, 6);
      fill(g, '#d8d0c0', 1); g.fillRect(15, 28, 2, 4);
      fill(g, '#14141c', 1); g.fillRect(12, 19, 2, 2); g.fillRect(18, 19, 2, 2); },

    tree: () => {
      // ствол
      fill(g, '#4a3524', 1); g.fillRect(13, 16, 6, 16);
      fill(g, '#3a2a1c', 1); g.fillRect(13, 16, 2, 16);
      fill(g, '#5a422e', 1); g.fillRect(17, 18, 2, 12);
      // ветки
      fill(g, '#4a3524', 1); g.fillRect(9, 20, 5, 2); g.fillRect(19, 22, 5, 2);
      // крона
      fill(g, '#24402a', 1); g.fillRect(3, 8, 26, 10); g.fillRect(7, 4, 18, 6);
      fill(g, '#2f5a36', 1); g.fillRect(5, 9, 22, 7); g.fillRect(9, 5, 14, 5);
      fill(g, '#3f7a45', 1); g.fillRect(8, 8, 10, 4); g.fillRect(13, 5, 7, 3);
      // блики-ЭсветлячкиЭ
      fill(g, '#7ef0ff', 1); g.fillRect(11, 7, 2, 2); g.fillRect(21, 11, 2, 2);
      fill(g, '#9fd0a0', 1); g.fillRect(17, 13, 2, 2);
    },
    house: () => { fill(g, '#d8cdb4', 1); g.fillRect(4, 24, 56, 36);
      fill(g, '#5a3d5c', 1); g.fillRect(2, 14, 60, 10); g.fillRect(8, 8, 48, 6); g.fillRect(14, 2, 36, 6);
      fill(g, '#4a3524', 1); g.fillRect(28, 40, 8, 20);
      fill(g, '#ffd97a', 1); g.fillRect(10, 34, 10, 10); g.fillRect(44, 34, 10, 10);
      fill(g, '#8a7a5f', 1); g.fillRect(4, 24, 56, 2); },
    fence: () => { fill(g, '#cfc4a8', 1); g.fillRect(4, 6, 4, 22); g.fillRect(14, 4, 4, 24); g.fillRect(24, 6, 4, 22);
      fill(g, '#b8ac8e', 1); g.fillRect(0, 10, 32, 3); g.fillRect(0, 20, 32, 3); },
    rock: () => { fill(g, '#7a7f8a', 1); g.fillRect(6, 16, 20, 12);
      fill(g, '#8a8f9a', 1); g.fillRect(10, 12, 12, 6); },
    tombstone: () => { fill(g, '#9a9faa', 1); g.fillRect(8, 8, 16, 20); g.fillRect(10, 4, 12, 6);
      fill(g, '#6b6f78', 1); g.fillRect(12, 12, 8, 2); g.fillRect(12, 17, 8, 2); },
    flower: () => { fill(g, '#3f7a3a', 1); g.fillRect(15, 16, 2, 14);
      fill(g, '#c9a0ff', 1); g.fillRect(12, 8, 8, 6);
      fill(g, '#ffd97a', 1); g.fillRect(14, 10, 4, 4); },
    shadow: () => { g.fillStyle(0x000000, 0.28); g.fillEllipse(10, 4, 20, 8); },
    door: () => {
      fill(g, '#2a1d14', 1); g.fillRect(9, 0, 14, 30);              // проём
      fill(g, '#6b4526', 1); g.fillRect(10, 2, 12, 28);              // полотно
      fill(g, '#4e3019', 1); g.fillRect(10, 2, 12, 2); g.fillRect(10, 14, 12, 2);
      fill(g, '#8a6038', 1); g.fillRect(12, 4, 8, 8); g.fillRect(12, 17, 8, 11);
      fill(g, '#ffd97a', 1); g.fillRect(19, 15, 2, 2);               // ручка
      fill(g, '#ffd97a', 1); g.fillRect(15, 1, 2, 1);                // свет из щели
    },
    bedBig: () => {                           // двуспальная кровать 64×48
      fill(g, '#2a1d14', 1); g.fillRect(2, 2, 60, 44);              // тень/каркас
      fill(g, '#6b4a2a', 1); g.fillRect(3, 3, 58, 41);
      fill(g, '#8a6038', 1); g.fillRect(4, 4, 56, 3);               // изголовье
      fill(g, '#e8e4d8', 1); g.fillRect(6, 7, 52, 11);              // подушки
      fill(g, '#d8cdb4', 1); g.fillRect(8, 9, 22, 7); g.fillRect(34, 9, 22, 7);
      fill(g, '#cfc4a8', 1); g.fillRect(8, 15, 22, 2); g.fillRect(34, 15, 22, 2);
      fill(g, '#6b4aa0', 1); g.fillRect(5, 19, 54, 23);             // одеяло
      fill(g, '#5a3d8c', 1); g.fillRect(6, 21, 52, 20);
      fill(g, '#8a6fc0', 1); g.fillRect(10, 24, 4, 15); g.fillRect(50, 24, 4, 15);
      fill(g, '#4a2f6b', 1); g.fillRect(6, 30, 52, 2);
      fill(g, '#ffd97a', 1); g.fillRect(30, 26, 4, 4);         // костяная пуговица
      fill(g, '#3a2a1a', 1); g.fillRect(3, 42, 8, 4); g.fillRect(53, 42, 8, 4);  // ноги
    },
    doorIn: () => {      // дверь изнутри
      fill(g, '#1a1220', 1); g.fillRect(4, 0, 24, 34);
      fill(g, '#6b4526', 1); g.fillRect(5, 2, 22, 32);
      fill(g, '#8a6038', 1); g.fillRect(7, 4, 18, 12); g.fillRect(7, 18, 18, 14);
      fill(g, '#ffd97a', 1); g.fillRect(22, 18, 2, 2);
    },
    tableSmall: () => {       // столик под свечу
      fill(g, '#4a341f', 1); g.fillRect(2, 16, 28, 4);
      fill(g, '#6b4a2a', 1); g.fillRect(4, 6, 24, 11);
      fill(g, '#3a2a1a', 1); g.fillRect(5, 20, 4, 11); g.fillRect(23, 20, 4, 11);
    },
    portrait: () => {     // «картина» на стене — череп в рамке
      fill(g, '#6b4f2e', 1); g.fillRect(2, 4, 28, 24);
      fill(g, '#241c33', 1); g.fillRect(4, 6, 24, 20);
      fill(g, '#c9a0ff', 1); g.fillRect(12, 10, 8, 7); g.fillRect(13, 17, 6, 5);
      fill(g, '#14141c', 1); g.fillRect(13, 12, 2, 2); g.fillRect(17, 12, 2, 2);
    },
    bed: () => {
      fill(g, '#3a2a1a', 1); g.fillRect(0, 0, 32, 32); // каркас
      fill(g, '#6b4a2a', 1); g.fillRect(1, 1, 30, 30);
      fill(g, '#d8cdb4', 1); g.fillRect(3, 3, 26, 8);  // подушка
      fill(g, '#e8e4d8', 1); g.fillRect(4, 4, 24, 5);
      fill(g, '#5a3d8c', 1); g.fillRect(3, 12, 26, 17);   // одеяло
      fill(g, '#6b4aa0', 1); g.fillRect(4, 13, 24, 15);
      fill(g, '#8a6fc0', 1); g.fillRect(6, 15, 3, 11); g.fillRect(23, 15, 3, 11);
      fill(g, '#ffd97a', 1); g.fillRect(14, 17, 4, 4);      // костяная пуговица
    },
    window: () => {
      fill(g, '#2a2038', 1); g.fillRect(0, 0, 32, 32);
      fill(g, '#274b73', 1); g.fillRect(3, 3, 26, 26);
      fill(g, '#3a6ea5', 1); g.fillRect(4, 4, 11, 11); g.fillRect(17, 17, 11, 11);
      fill(g, '#7ef0ff', 1); g.fillRect(6, 6, 3, 3); g.fillRect(22, 7, 2, 2); g.fillRect(9, 22, 2, 2);
      fill(g, '#cfc4a8', 1); g.fillRect(15, 3, 2, 26); g.fillRect(3, 15, 26, 2);  // рама
      fill(g, '#8a7a5f', 1); g.fillRect(2, 29, 28, 3);        // подоконник
    },
    rug: () => {
      fill(g, '#4a2f6b', 1); g.fillRect(0, 0, 32, 32);
      fill(g, '#5a3d8c', 1); g.fillRect(2, 2, 28, 28);
      fill(g, '#8a6fc0', 1); g.fillRect(4, 4, 24, 24);
      fill(g, '#4a2f6b', 1); g.fillRect(7, 7, 18, 18);
      fill(g, '#c9a0ff', 1); g.fillRect(14, 10, 4, 4); g.fillRect(10, 16, 12, 2); g.fillRect(14, 20, 4, 3);
    },
    candle: () => {
      fill(g, '#3a2f2a', 1); g.fillRect(12, 24, 8, 8);       // подсвечник
      fill(g, '#d8cdb4', 1); g.fillRect(14, 12, 4, 12);     // свеча
      fill(g, '#ffd97a', 1); g.fillRect(14, 7, 4, 5);      // пламя
      fill(g, '#fff6d0', 1); g.fillRect(15, 8, 2, 3);
    },
    floorWood: () => {
      fill(g, '#4a3826', 1); g.fillRect(0, 0, 32, 32);
      fill(g, '#57422c', 1); g.fillRect(0, 0, 32, 15); g.fillRect(0, 17, 32, 15);
      fill(g, '#3a2a1c', 1); g.fillRect(0, 15, 32, 2); g.fillRect(0, 31, 32, 1);
      fill(g, '#402f1f', 1); g.fillRect(10, 0, 1, 15); g.fillRect(22, 17, 1, 15);
    },
    wallDark: () => {
      fill(g, '#2a2138', 1); g.fillRect(0, 0, 32, 32);
      fill(g, '#332842', 1); g.fillRect(0, 0, 32, 26);
      fill(g, '#241c33', 1); g.fillRect(0, 26, 32, 6);
      fill(g, '#3d3050', 1); g.fillRect(2, 3, 28, 1); g.fillRect(2, 13, 28, 1);
    },
    mushroom: () => { fill(g, '#7a4a9a', 1); g.fillRect(8, 10, 16, 8);
      fill(g, '#c9a0ff', 1); g.fillRect(12, 12, 3, 3); g.fillRect(19, 13, 3, 3);
      fill(g, '#e8e4d8', 1); g.fillRect(13, 18, 6, 10); }
  };
  const sizes = { house: [64, 64], shadow: [20, 8], bedBig: [64, 48] };
  for (const key of Object.keys(defs)) {
    if (scene.textures.exists(key)) continue;     // внешний ассет уже загружен
    defs[key]();
    const sz = sizes[key] || [32, 32];
    g.generateTexture(key, sz[0], sz[1]);
    g.clear();
  }
  g.destroy();
}
