class HomeScene extends Phaser.Scene {
  constructor() { super('home'); }

  create() {
    const W = 10 * TILE, H = 8 * TILE;
    this.cameras.main.setZoom(2);
    this.cameras.main.centerOn(W / 2, H / 2);
    this.cameras.main.setBounds(0, 0, W, H);

    /* пол и стены */
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 10; x++) {
        const key = y <= 1 ? 'wallDark' : 'floorWood';
        this.add.image(x * TILE + 16, y * TILE + 16, key).setDepth(0);
      }
    /*плинтус по низу комнаты*/
    for (let x = 0; x < 10; x++) this.add.image(x * TILE + 16, 7 * TILE + 16, 'wallDark').setDepth(0);

    /* окно на стене */
    this.add.image(3 * TILE + 16, 1 * TILE + 16, 'window').setDepth(1);
    this.add.image(7 * TILE + 16, 1 * TILE + 16, 'portrait').setDepth(1);

    /* кровать, столик, свеча, ковёр */
    this.bedX = 7 * TILE + 16; this.bedY = 4 * TILE + 16;
    this.add.image(this.bedX, this.bedY, 'bedBig').setDepth(2);

    this.add.image(2 * TILE + 16, 4 * TILE + 16, 'tableSmall').setDepth(2);
    this.add.image(2 * TILE + 16, 4 * TILE + 16 - 12, 'candle').setDepth(3);
    /*мерцание пламенm */
    this.tweens.add({ targets: this.children.list.filter(c => c.texture && c.texture.key === 'candle'),
      alpha: { from: 1, to: 0.55 }, duration: 900, yoyo: true, repeat: -1 });
    this.add.image(4 * TILE + 16, 5 * TILE + 16, 'rug').setDepth(1);

    /* дверь наружу*/
    this.doorX = 5 * TILE + 16; this.doorY = 7 * TILE;
    this.add.image(this.doorX, this.doorY, 'doorIn').setDepth(4);

    /* игрок */
    this.player = this.physics.add.sprite(this.doorX, this.doorY - 26, 'player');
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(20, 26); this.player.body.setOffset(6, 6);
    this.playerShadow = this.add.image(this.player.x, this.player.y + 14, 'shadow').setDepth(1);

    /*кровать и столик */
    const solids = this.physics.add.staticGroup();
    const bed = this.add.rectangle(this.bedX, this.bedY, 58, 42, 0x000000, 0);
    this.physics.add.existing(bed, true); solids.add(bed);
    const table = this.add.rectangle(2 * TILE + 16, 4 * TILE + 16, 28, 18, 0x000000, 0);
    this.physics.add.existing(table, true); solids.add(table);
    this.physics.add.collider(this.player, solids);

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    /* управление */
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys('W,A,S,D');
    this.input.keyboard.on('keydown-E', () => this.interact());
    this.input.keyboard.on('keydown-SPACE', () => this.interact());

    /* плавное появление */
    this.cameras.main.fadeIn(220, 8, 6, 12);
    toast('Твой дом. Подойди к кровати и нажми E');
  }

  interact() {
    if (sleepMenuOpen || window.__sleeping) return;
    const dBed = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.bedX, this.bedY);
    const dDoor = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.doorX, this.doorY);
    if (dBed < 62) { openSleepMenu(); beep(400, .07); return; }
    if (dDoor < 52) { this.exitHome(); return; }
    toast('Подойди к кровати или к двери');
  }

  exitHome() {
    this.cameras.main.fadeOut(160, 8, 6, 12);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      const world = this.scene.get('game');
      if (world) {
        this.scene.setVisible(true, 'game');
        this.scene.resume('game');
        world.cameras.main.fadeIn(200, 8, 6, 12);
        updateUI();
      }
      this.scene.stop();
    });
  }

  update(time) {
    if (sleepMenuOpen || window.__sleeping) { this.player.setVelocity(0, 0); return; }
    let vx = 0, vy = 0;
    if (this.cursors.left.isDown || this.wasd.A.isDown) vx -= 1;
    if (this.cursors.right.isDown || this.wasd.D.isDown) vx += 1;
    if (this.cursors.up.isDown || this.wasd.W.isDown) vy -= 1;
    if (this.cursors.down.isDown || this.wasd.S.isDown) vy += 1;
    if (vx && vy) { vx *= 0.7071; vy *= 0.7071; }
    this.player.setVelocity(vx * 130, vy * 130);
    this.player.setDepth(this.player.y);
    if (vx < 0) this.player.setFlipX(true); else if (vx > 0) this.player.setFlipX(false);
    this.playerShadow.setPosition(this.player.x, this.player.y + 14);

    /* контекстная подсказка*/
    const dBed = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.bedX, this.bedY);
    const dDoor = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.doorX, this.doorY);
    promptEl.textContent = dBed < 62 ? 'E — Лечь спать 😴'
                        : dDoor < 56 ? 'E — Выйти на улицу'
                        : 'Подойди к кровати или к двери';
    promptEl.style.display = 'block';
  }
}

Object.assign(HomeScene.prototype, SleepMixin);
