
const SleepMixin = {
  sleep() {
    if (window.__sleeping) return;
    window.__sleeping = true;
    nightEl.classList.add('on');
    nightTxtEl.textContent = 'День ' + S.day;
    beep(220, .25); beep(180, .3, .18);

    const world = this.scene.get('game') || this;

    setTimeout(() => {
      if (world.advanceDay) world.advanceDay();
      nightTxtEl.textContent = 'День ' + S.day;
      beep(660, .12); beep(880, .16, .12);
    }, 1150);

    setTimeout(() => {
      nightEl.classList.remove('on');
      window.__sleeping = false;
      if (world.saveGame) world.saveGame();
      toast('🌙 День ' + S.day + '. Что же будет сегодня?');
      const home = this.scene.get('home');
      if (home && home.exitHome && home.scene.isActive()) home.exitHome();
      else if (this.exitHome) this.exitHome();
    }, 2400);
  },

  advanceDay() {
    S.day++;
    const levelBonus = Math.min(2, Math.floor((S.level - 1) / 2));
    let ripened = 0;
    for (const p of this.plots) {
      if (p.state !== 'planted' || p.stage === 2) { p.watered = false; continue; }
      const need = Math.max(1, CROPS[p.crop].daysPerStage - levelBonus);
      /* полив даёт двойной рост на 1 день */
      p.dayProgress += p.watered ? 2 : 1;
      p.watered = false;
      while (p.dayProgress >= need && p.stage < 2) {
        p.dayProgress -= need;
        p.stage++;
        if (p.stage === 2) { ripened++; break; }
      }
      this.updatePlotVisual(p);
    }
    if (ripened) { toast('Урожай готов: ' + ripened + ' грядок!'); beep(880, .14); }
    updateUI();
    this.saveGame();
  }
};
