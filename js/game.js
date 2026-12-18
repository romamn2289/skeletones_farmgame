
class GameScene extends Phaser.Scene {
  constructor() { super('game'); }

  preload() {
    this.load.on('loaderror', (file) => {
      console.warn('[ASSET] Не удалось загрузить «' + file.key + '» — используется процедурная текстура.');
    });
    if (ASSET_CONFIG.useExternal) {
      for (const [key, file] of Object.entries(ASSET_CONFIG.files)) {
        this.load.image(key, ASSET_CONFIG.path + file);
      }
    }
  }

  create() {
    window.__scene = this;
    makeTextures(this);

    /*карта 25×20*/
    const tileKey = (x, y) => {
      if (x >= 20 && x <= 23 && y >= 14 && y <= 16) return 'water';   // пруд
      if (x >= 16 && x <= 23 && y >= 3 && y <= 9)  return 'stone';    // площадь деревни
      if (y === 12 || x === 11) return 'dirt';                          // дороги
      return 'grass';
    };
    for (let y = 0; y < MAP_H; y++)
      for (let x = 0; x < MAP_W; x++)
        this.add.image(x * TILE + 16, y * TILE + 16, tileKey(x, y)).setDepth(0);

    /*Грядки фермы*/
    this.plots = [];
    for (let ty = 4; ty <= 6; ty++)
      for (let tx = 2; tx <= 6; tx++) {
        const x = tx * TILE + 16, y = ty * TILE + 16;
        const soil = this.add.image(x, y, 'plotGrass').setDepth(1);
        const crop = this.add.image(x, y, 'pumpkin0').setDepth(2).setVisible(false);
        const marker = this.add.text(x, y - 24, '', { fontSize: '16px', fontFamily: PIXEL_FONT })
          .setOrigin(0.5).setDepth(6);
        this.plots.push({ tx, ty, x, y, state: 'grass', crop: null, stage: 0,
                          dayProgress: 0, watered: false, soil, cropSprite: crop, marker });
      }

    /*Статичные препятствия*/
    const solids = this.physics.add.staticGroup();
    /* дом игрока */
    this.homeX = 17 * TILE + 32;            // 576
    this.homeY = 1 * TILE + 32;             // 64
    this.homeDoorY = this.homeY + 30;       // низ дома, дверь еще там
    solids.create(this.homeX, this.homeY, 'house').setDepth(3);
    this.add.image(this.homeX, this.homeDoorY, 'door').setDepth(4);
    this.doorHint = this.add.text(this.homeX, this.homeDoorY + 14, 'E — поспать', {
      fontSize: '12px', fontFamily: PIXEL_FONT, color: '#ffe8a8',
      backgroundColor: 'rgba(20,16,28,0.85)', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(20).setVisible(false);

    this.add.text(this.homeX, this.homeY - 40, '🏠 Твой дом', {
      fontSize: '11px', fontFamily: PIXEL_FONT, color: '#ffd97a',
      backgroundColor: 'rgba(20,16,28,0.7)', padding: { x: 4, y: 2 }
    }).setOrigin(0.5).setDepth(10);

    [[21, 1], [17, 10], [21, 10]].forEach(([tx, ty]) =>
      solids.create(tx * TILE + 32, ty * TILE + 32, 'house').setDepth(3));
    [[3,1],[8,2],[13,4],[15,16],[9,17],[22,11],[5,18],[14,8],[24,5]].forEach(([tx, ty]) => {
      const t = solids.create(tx * TILE + 16, ty * TILE + 16, 'tree').setDepth(3);
      t.body.setSize(14, 18); t.body.setOffset(9, 14); t.refreshBody();
    });
    //забор вокруг фермы, проем на y 5
    for (let x = 1; x <= 7; x++) { solids.create(x * TILE + 16, 3 * TILE + 16, 'fence').setDepth(3);
                                   solids.create(x * TILE + 16, 7 * TILE + 16, 'fence').setDepth(3); }
    for (let y = 4; y <= 6; y++) {
      solids.create(1 * TILE + 16, y * TILE + 16, 'fence').setDepth(3);
      if (y !== 5) solids.create(7 * TILE + 16, y * TILE + 16, 'fence').setDepth(3);
    }
    const pond = this.add.rectangle(704, 496, 128, 96, 0x000000, 0);
    this.physics.add.existing(pond, true); solids.add(pond);

    /*Декоры*/
    [[4,9],[9,9],[13,14],[18,17],[2,15],[23,18]].forEach(([tx, ty]) =>
      this.add.image(tx * TILE + 16, ty * TILE + 16, 'flower').setDepth(1));
    [[6,10],[15,6],[20,18]].forEach(([tx, ty]) =>
      this.add.image(tx * TILE + 16, ty * TILE + 16, 'rock').setDepth(1));
    [[3,16],[12,17],[23,13]].forEach(([tx, ty]) =>
      this.add.image(tx * TILE + 16, ty * TILE + 16, 'tombstone').setDepth(1));
    this.add.image(10 * TILE + 16, 2 * TILE + 16, 'mushroom').setDepth(1);
    this.add.image(13 * TILE + 16, 18 * TILE + 16, 'mushroom').setDepth(1);

    /*NPC-скелеты*/
    this.npcs = [];
    const npcDefs = [
      { id: 'mortimer', name: 'Староста Мортимер', tex: 'npc1', tx: 10, ty: 11 },
      { id: 'kostya',   name: 'Торговец Костя',    tex: 'npc2', tx: 19, ty: 5  },
      { id: 'lich',     name: 'Алхимик Лич',       tex: 'npc3', tx: 19, ty: 13 }
    ];
    npcDefs.forEach((d, i) => {
      const x = d.tx * TILE + 16, y = d.ty * TILE + 16;
      const spr = this.physics.add.sprite(x, y, d.tex);
      spr.setImmovable(true); spr.setDepth(y);
      spr.body.setSize(20, 28); spr.body.setOffset(6, 4);
      this.tweens.add({ targets: spr, y: '-=2', duration: 900 + i * 250, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.add.text(x, y - 30, d.name, {
        fontSize: '12px', fontFamily: PIXEL_FONT, color: '#e8e4d8',
        backgroundColor: 'rgba(20,16,28,0.65)', padding: { x: 4, y: 2 }
      }).setOrigin(0.5).setDepth(10);
      const shadow = this.add.image(x, y + 14, 'shadow').setDepth(y - 1);
      this.npcs.push({ ...d, sprite: spr, x, y, shadow });
    });

    /*игрок*/
    this.player = this.physics.add.sprite(17 * TILE + 32, 3 * TILE + 16, 'player');
    this.playerShadow = this.add.image(this.player.x, this.player.y + 14, 'shadow').setDepth(this.player.y - 1);
    this.player.setCollideWorldBounds(true); this.player.setDepth(this.player.y);
    this.player.body.setSize(20, 26); this.player.body.setOffset(6, 6);

    this.physics.add.collider(this.player, solids);
    this.physics.add.collider(this.player, this.npcs.map(n => n.sprite));

    /*лицо(камера)*/
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);

    /*Управление*/
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D');
    this.input.keyboard.addCapture(['SPACE', 'UP', 'DOWN', 'LEFT', 'RIGHT', 'W', 'A', 'S', 'D']);

    const onAction = () => { if (dialogOpen) advanceDialog(); else this.tryInteract(); };
    this.input.keyboard.on('keydown-E', onAction);
    this.input.keyboard.on('keydown-SPACE', onAction);
    ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX'].forEach((k, i) =>
      this.input.keyboard.on('keydown-' + k, () => selectSlot(i)));

    this.input.on('pointerdown', (pointer) => {
      if (dialogOpen) { advanceDialog(); return; }
      const wx = pointer.worldX, wy = pointer.worldY;
      if (Phaser.Math.Distance.Between(wx, wy, this.homeX, this.homeDoorY) < 34 &&
          this.nearDoor()) { this.enterHome(); return; }
      for (const n of this.npcs)
        if (Phaser.Math.Distance.Between(wx, wy, n.sprite.x, n.sprite.y) < 40 &&
            Phaser.Math.Distance.Between(this.player.x, this.player.y, n.sprite.x, n.sprite.y) < 80) {
          this.talkTo(n); return;
        }
      const p = this.nearestPlotTo(wx, wy);
      if (p && Phaser.Math.Distance.Between(this.player.x, this.player.y, p.x, p.y) <= 80)
        this.doPlotAction(p);
    });

    /*Загрузка сохранения + автосейв*/
    const loaded = this.loadSave();
    updateUI();
    this.time.addEvent({ delay: 3000, loop: true, callback: () => this.saveGame() });
    window.addEventListener('beforeunload', () => this.saveGame());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.saveGame(); });

    toast(loaded ? 'С возвращением в Долину Костей!' : 'Добро пожаловать! Подойди к Мортимеру и нажми E');
  }

  /*Сохранение/загрузка*/
  saveGame() {
    if (suppressSave) return;                 //сброс прогресса
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        level: S.level, xp: S.xp, shards: S.shards, selected: S.selected,
        talkedMortimer: S.talkedMortimer, day: S.day,
        counts: S.slots.map(s => s.count || 0),
        player: { x: this.player.x, y: this.player.y },
        plots: this.plots.map(p => ({ state: p.state, crop: p.crop, stage: p.stage, dayProgress: p.dayProgress, watered: p.watered }))
      }));
    } catch (e) { /* localStorage недоступен*/ }
  }
  loadSave() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { /* пусто */ }
    if (!d) return false;
    S.level = d.level || 1; S.xp = d.xp || 0; S.shards = d.shards || 0;
    S.selected = d.selected || 0; S.talkedMortimer = !!d.talkedMortimer;
    S.day = d.day || 1;
    if (Array.isArray(d.counts)) S.slots.forEach((s, i) => { if (s.count !== undefined) s.count = d.counts[i] || 0; });
    if (d.player) this.player.setPosition(d.player.x, d.player.y);
    if (Array.isArray(d.plots)) d.plots.forEach((sp, i) => {
      const p = this.plots[i]; if (!p) return;
      p.state = sp.state; p.crop = sp.crop; p.stage = sp.stage || 0;
      p.dayProgress = sp.dayProgress !== undefined
        ? sp.dayProgress
        : Math.min(2, Math.floor((sp.progress || 0) * 3));
      p.watered = !!sp.watered;
      this.updatePlotVisual(p);
    });
    return true;
  }

  /*поиск ближайших объектов*/
  nearestNPC(range) {
    let best = null, bd = range;
    for (const n of this.npcs) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, n.sprite.x, n.sprite.y);
      if (d < bd) { bd = d; best = n; }
    }
    return best;
  }
  nearestPlot(range) {
    let best = null, bd = range;
    for (const p of this.plots) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, p.x, p.y);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }
  nearestPlotTo(x, y) {
    let best = null, bd = Infinity;
    for (const p of this.plots) {
      const d = Phaser.Math.Distance.Between(x, y, p.x, p.y);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }

  /*Взаимодействие с NPC*/
  tryInteract() {
    if (this.nearDoor()) { this.enterHome(); return; }
    const npc = this.nearestNPC(60);
    if (npc) { this.talkTo(npc); return; }
    const plot = this.nearestPlot(60);
    if (plot) this.doPlotAction(plot);
  }

  nearDoor() {
    return Phaser.Math.Distance.Between(this.player.x, this.player.y, this.homeX, this.homeDoorY) < 46;
  }

  /*Дом игрока: поспать и перейти к следующему дню*/
  enterHome() {
    if (window.__sleeping) return;
    beep(300, .08);
    this.player.setVelocity(0, 0);
    this.saveGame();
    this.scene.pause();                       // мир замирает, но объекты живы
    this.scene.setVisible(false);             // не просвечивает сквозь стены дома
    this.scene.launch('home');
  }

  talkTo(npc) {
    beep(440, .06);
    if (npc.id === 'mortimer') {
      let lines;
      if (!S.talkedMortimer) {
        S.talkedMortimer = true;
        lines = [
          'О, ещё один странник в Долине Костей... Я - староста Мортимер, стараюсь следить за порядком',
          'Добро пожаловать в загробный мир, где возможно есть истина нашего существования.',
          'Слева - твоя ферма. Возьми мотыгу и вскопай грядку.',
          'Затем выбери семена (3 - тыква, 4 - репа), посади их и полей из лейки (2).',
          'Политые растения за ночь дают двойной рост. Соберёшь урожай — получишь черепки и опыт.',
          'Торговец Костя продаст семена, а Лич... Лич просто будет смотреть. Он такой.',
          'Спать ложись в своём доме на северо-востоке - только во сне дни идут и урожай зреет.',
      'Удачи, странник. И помни: кости не болят. Они просто... удобны.'
        ];
      } else {
        const tips = [
          'Грядки полил? Нет? Тогда чего ты тут?',
          'Я видел, как ты работаешь. Неплохо',
          'Костя продаёт семена за черепки. Заработал - потратил. Всё просто.',
          'В моё время... а, забудь. В моё время не было времени.',
          'Тыква зреет дольше репы, но и платит больше. Выбирай с умом, что посадить.',
          'В нашей долине так и не продумали куда деть плоды наших трудов, я попытаюсь решить эту проблему '
        ];
        lines = [tips[Math.floor(Math.random() * tips.length)]];
      }
      openDialog(npc.name, lines, () => this.saveGame(), npc.tex);
    } else if (npc.id === 'kostya') {
      openDialog(npc.name, [
        'Эй, ты! Костя к твоим услугам - лучший делец в Долине!',
        'Семена тыквы и репы - всего ' + SEED_BUNDLE_COST + ' черепов за набор из шести штук. Свежие, прямо из-под земли!',
        'Посадил, полил - и спать в свой дом. Утром глядь, а оно уже подросло!',
        'Берёшь?'
      ], () => this.buySeeds(), npc.tex);
    } else if (npc.id === 'lich') {
      const lines = S.level >= 2
        ? ['Хм... Уровень ' + S.level + '. Чувствую, как твои грядки тянутся к свету... даже загробному.',
           'Продолжай в том же духе. Я смотрю за тобой.']
        : ['Хм... ещё один скелетон. Как... предсказуемо.',
           'Я Лич - алхимик, провидец и просто дающий советы.',
           'Совет: поливай посадки — вода ускоряет рост вдвое.',
           'Развивайся: каждый уровень даёт +20% к скорости роста и +10% к награде.'];
      openDialog(npc.name, lines, null, npc.tex);
    }
  }

  buySeeds() {
    if (S.shards >= SEED_BUNDLE_COST) {
      S.shards -= SEED_BUNDLE_COST;
      S.slots[2].count += 3; S.slots[3].count += 3;
      toast('Куплено: 3 сем. тыквы + 3 сем. репы за ' + SEED_BUNDLE_COST + ' черепов');
      beep(700, .08); beep(900, .08, .09);
    } else {
      toast('Не хватает черепов! Собери урожай и возвращайся');
      beep(120, .12);
    }
    updateUI(); this.saveGame();
  }

  doPlotAction(p) {
    const slot = S.slots[S.selected];
    const isHoe = slot.kind === 'tool' && slot.name === 'Мотыга';
    const isCan = slot.kind === 'tool' && slot.name === 'Лейка';

    if (p.state === 'grass') {
      if (isHoe) { p.state = 'tilled'; beep(180, .07); toast('Земля вскопана'); }
      else { toast('Нужна мотыга (слот 1)'); beep(120, .1); }
    } else if (p.state === 'tilled') {
      if (slot.kind === 'seeds') {
        if (slot.count > 0) {
          slot.count--; p.state = 'planted'; p.crop = slot.crop;
          p.stage = 0; p.dayProgress = 0; p.watered = false;
          beep(520, .07); toast('Посажена: ' + CROPS[slot.crop].name);
        } else { toast('Нет семян! Купи у Кости на площади'); beep(120, .1); }
      } else { toast('Выбери семена (слоты 3–4)'); beep(120, .1); }
    } else if (p.state === 'planted') {
      if (p.stage === 2) { this.harvest(p); return; }
      if (isCan) {
        if (!p.watered) { p.watered = true; beep(300, .1); toast('Полито!'); }
        else toast('Уже полито');
      } else { toast('Растёт... Полей из лейки (слот 2)'); beep(120, .1); }
    }
    this.updatePlotVisual(p); updateUI(); this.saveGame();
  }

  harvest(p) {
    const c = CROPS[p.crop];
    const reward = Math.round(c.reward * (1 + 0.1 * (S.level - 1)));
    S.shards += reward; S.xp += c.xp;
    const cropSlot = S.slots.find(s => s.kind === 'crop' && s.crop === p.crop);
    if (cropSlot) cropSlot.count++;
    p.state = 'tilled'; p.crop = null; p.stage = 0; p.dayProgress = 0; p.watered = false;
    toast('+' + reward + ' черепов, +' + c.xp + ' XP');
    beep(660, .08); beep(880, .1, .09);
    this.checkLevelUp();
    this.updatePlotVisual(p); updateUI(); this.saveGame();
  }

  checkLevelUp() {
    let need = xpForLevel(S.level);
    while (S.xp >= need) {
      S.xp -= need; S.level++; need = xpForLevel(S.level);
      showLevelUp();
      beep(523, .12); beep(659, .12, .13); beep(784, .16, .26);
    }
  }

  updatePlotVisual(p) {
    if (p.state === 'grass') {
      p.soil.setTexture('plotGrass'); p.cropSprite.setVisible(false); p.marker.setText('');
    } else if (p.state === 'tilled') {
      p.soil.setTexture('plotTilled'); p.cropSprite.setVisible(false); p.marker.setText('');
    } else {
      p.soil.setTexture(p.watered ? 'plotWatered' : 'plotTilled');
      p.cropSprite.setTexture(p.crop + p.stage).setVisible(true).setScale(1);
      p.marker.setText(p.stage === 2 ? '✨' : (p.watered ? '💧' : ''));
    }
  }

  /*Подсказка над хотбаром */
  updatePrompt() {
    if (!this.scene.isActive()) return;          // дом на экране
    if (dialogOpen) { promptEl.style.display = 'none'; return; }
    const npc = this.nearestNPC(60);
    if (npc) {
      promptEl.textContent = 'E - Поговорить: ' + npc.name;
      promptEl.style.display = 'block'; return;
    }
    const p = this.nearestPlot(60);
    if (!p) { promptEl.style.display = 'none'; return; }
    const slot = S.slots[S.selected];
    let text = '';
    if (p.state === 'grass')
      text = (slot.name === 'Мотыга') ? 'E - Вскопать землю' : 'Грядка. Нужна мотыга';
    else if (p.state === 'tilled')
      text = (slot.kind === 'seeds' && slot.count > 0)
        ? 'E — Посадить: ' + CROPS[slot.crop].name
        : 'Грядка готова. Выбери семена ';
    else if (p.stage === 2) text = 'E - Собрать урожай';
    else if (p.watered) text = 'Растёт...';
    else text = (slot.name === 'Лейка') ? 'E — Полить' : 'Растёт. Полей из лейки';
    promptEl.textContent = text;
    promptEl.style.display = 'block';
  }

  /*Главный циклы */
  update(time, delta) {
    /* движение */
    const speed = 150;
    let vx = 0, vy = 0;
    if (!dialogOpen && !sleepMenuOpen && !window.__sleeping) {
      if (this.cursors.left.isDown || this.wasd.A.isDown) vx -= 1;
      if (this.cursors.right.isDown || this.wasd.D.isDown) vx += 1;
      if (this.cursors.up.isDown || this.wasd.W.isDown) vy -= 1;
      if (this.cursors.down.isDown || this.wasd.S.isDown) vy += 1;
    }
    if (vx && vy) { vx *= 0.7071; vy *= 0.7071; }
    this.player.setVelocity(vx * speed, vy * speed);
    if (vx < 0) this.player.setFlipX(true); else if (vx > 0) this.player.setFlipX(false);
    this.player.setDepth(this.player.y);
    /* "шаг"*/
    if (vx || vy) this.player.setScale(1, 1 + 0.04 * Math.sin(time / 90));
    else this.player.setScale(1, 1);
    this.playerShadow.setPosition(this.player.x, this.player.y + 14).setDepth(this.player.y - 1);

    /* рост культур */
    for (const p of this.plots) {
      if (p.state === 'planted' && p.stage === 2)
        p.cropSprite.setScale(1 + 0.06 * Math.sin(time / 180));
    }

    /* подсказка у двери дома */
    if (!dialogOpen && !window.__sleeping) {
      const nearDoor = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.homeX, this.homeDoorY) < 46;
      this.doorHint.setVisible(nearDoor);
    } else this.doorHint.setVisible(false);

    this.updatePrompt();
  }
}

Object.assign(GameScene.prototype, SleepMixin);   // сон доступен и на улице
