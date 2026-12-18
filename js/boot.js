/*запуск игры */
'use strict';

if (typeof Phaser === 'undefined') {
  document.getElementById('game-container').innerHTML =
    '<div style="text-align:center;padding:24px;line-height:1.6;color:#d8cbb8">' +
    '<div style="font-size:28px;margin-bottom:12px">💀 Долина Костей</div>' +
    'Не удалось загрузить движок Phaser 3.<br>' +
    'Проверьте интернет или положите файл <code>vendor/phaser.min.js</code> рядом с <code>index.html</code>.</div>';
} else {
  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 640,
    height: 480,
    backgroundColor: '#1a2433',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
      default: 'arcade',
      arcade: { debug: false }
    },
    scene: [GameScene, HomeScene]
  });
}
