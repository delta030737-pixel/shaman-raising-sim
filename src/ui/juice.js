/* Juice: game-feel layer. Purely visual — never changes game state.
   - feedback(tier, opts): one call fires a proportional bundle (shake + particles + sfx + flash)
   - trauma-based screen shake on the scene (trauma², summed sines, real-time decay)
   - one global particle canvas (pixel-style particles + ambient motes/fireflies clipped to the scene)
   - squash & stretch / hop on any element (Web Animations), fly-to-target number chips, count-up tweens
   Respects prefers-reduced-motion and the Screen shake / Reduce flashing settings. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});

  const TIERS = {
    small: { trauma: 0.12, particles: 4, flash: 0 },
    medium: { trauma: 0.32, particles: 10, flash: 0 },
    large: { trauma: 0.6, particles: 28, flash: 0.35 },
  };
  const PX = 3; // particle pixel size, matches the sheet's chunky pixels
  const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
  const STAR = ['..#..', '..#..', '#####', '..#..', '..#..'];
  const GLYPHS = 'กขคงจฉชซญฎดตถทนบปผพฟมยรลวศสหอฮ';

  function Juice(ui) {
    this.ui = ui;
    this.parts = [];
    this.trauma = 0; this.t = 0; this.last = 0; this.ambientT = 0;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'fx-canvas';
    this.canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    root.addEventListener('resize', () => this.resize());
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }
  const J = Juice.prototype;
  J.settings = function () { return this.ui.g.sys.settings; };
  J.reduced = function () { return this.ui.reduced(); };
  J.resize = function () {
    const dpr = Math.min(2, root.devicePixelRatio || 1);
    this.dpr = dpr;
    this.canvas.width = Math.round(innerWidth * dpr); this.canvas.height = Math.round(innerHeight * dpr);
  };
  J.sceneRect = function () { const s = document.getElementById('scene'); return s ? s.getBoundingClientRect() : null; };
  // Viewport position of the actor's chest / feet
  J.actorPoint = function (where) {
    const a = document.querySelector('.actor img');
    if (!a) return { x: innerWidth / 2, y: innerHeight / 2 };
    const r = a.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: where === 'feet' ? r.bottom - 4 : where === 'head' ? r.top + r.height * 0.12 : r.top + r.height * 0.38 };
  };

  // ------------------------------------------------------------ feedback bundles
  J.feedback = function (tier, o) {
    o = o || {};
    const T = TIERS[tier] || TIERS.small;
    if (o.shake !== false) this.addTrauma(T.trauma);
    const p = o.at || this.actorPoint();
    const kind = o.kind || 'sparkle';
    this.burst(kind, p.x, p.y, o.count != null ? o.count : T.particles, o);
    if (T.flash && o.flash !== false) this.flash(T.flash);
    if (o.sfx) this.ui.audio.sfx(o.sfx);
  };

  // ------------------------------------------------------------ shake
  J.addTrauma = function (n) {
    const s = this.settings();
    if (this.reduced() || s.shake === false) return;
    this.trauma = Math.min(1, this.trauma + n);
  };
  J.applyShake = function (dt) {
    const el = document.querySelector('.scene .shaker');
    if (!el) return;
    if (this.trauma <= 0) { if (el.style.transform) el.style.transform = ''; return; }
    this.trauma = Math.max(0, this.trauma - 1.4 * dt);
    const k = this.trauma * this.trauma;
    this.t += dt * 30;
    const x = 14 * k * Math.sin(this.t * 1.7), y = 9 * k * Math.sin(this.t * 2.3), r = 1.6 * k * Math.sin(this.t * 1.1);
    el.style.transform = this.trauma === 0 ? '' : `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${r.toFixed(3)}deg)`;
  };
  // One-off shake of any element (report paper, a refused button)
  J.shakeEl = function (el, amt) {
    if (!el || this.reduced() || !el.animate) return;
    const a = amt || 6;
    el.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-a}px)` }, { transform: `translateX(${a}px)` }, { transform: `translateX(${-a / 2}px)` }, { transform: 'translateX(0)' }], { duration: 280, easing: 'ease-out' });
  };
  J.flash = function (strength) {
    const s = this.settings();
    const f = document.createElement('div');
    f.className = 'flash-overlay' + (s.reduceFlash ? ' tint' : '');
    const sc = document.getElementById('scene');
    (sc || document.body).appendChild(f);
    f.animate([{ opacity: s.reduceFlash ? strength * 0.4 : strength }, { opacity: 0 }], { duration: s.reduceFlash ? 500 : 260, easing: 'ease-out' }).onfinish = () => f.remove();
  };

  // ------------------------------------------------------------ squash & stretch
  // Keeps area roughly constant; always ends exactly at rest.
  J.squash = function (el, kind) {
    if (!el || !el.animate || this.reduced()) return;
    if (el._sq) el._sq.cancel();
    const frames = {
      pop: [{ transform: 'scale(1,1)' }, { transform: 'scale(1.18,0.84)', offset: 0.25 }, { transform: 'scale(0.94,1.07)', offset: 0.6 }, { transform: 'scale(1,1)' }],
      crouch: [{ transform: 'scale(1,1)' }, { transform: 'scale(1.12,0.86)' }],
      land: [{ transform: 'scale(1.16,0.86)' }, { transform: 'scale(0.96,1.05)', offset: 0.55 }, { transform: 'scale(1,1)' }],
      hop: [{ transform: 'translateY(0) scale(1,1)' }, { transform: 'translateY(0) scale(1.1,0.9)', offset: 0.15 }, { transform: 'translateY(-14%) scale(0.92,1.1)', offset: 0.45 }, { transform: 'translateY(0) scale(1.12,0.9)', offset: 0.8 }, { transform: 'translateY(0) scale(1,1)' }],
      shiver: [{ transform: 'translateX(0)' }, { transform: 'translateX(-3%)' }, { transform: 'translateX(3%)' }, { transform: 'translateX(-2%)' }, { transform: 'translateX(0)' }],
      wobble: [{ transform: 'rotate(0)' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(0)' }],
    }[kind || 'pop'];
    const dur = { pop: 340, crouch: 130, land: 300, hop: 520, shiver: 320, wobble: 420 }[kind || 'pop'];
    el._sq = el.animate(frames, { duration: dur, easing: kind === 'crouch' ? 'ease-in' : 'cubic-bezier(.2,.9,.3,1.25)', fill: kind === 'crouch' ? 'forwards' : 'none' });
    return el._sq;
  };

  // ------------------------------------------------------------ fly-to-target chips
  // A "+7 Wit" chip leaves the actor and lands on the matching HUD / panel element, which then pulses.
  J.fly = function (text, cls, target, delay) {
    const tEl = typeof target === 'string' ? document.querySelector(target) : target;
    if (document.querySelectorAll('.fly-chip').length > 5 || this.ui.$('#sheet').classList.contains('on')) return; // never pile up or fly over menus
    const from = this.actorPoint('head');
    const vis = tEl && (() => { const r = tEl.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth ? r : null; })();
    const chip = document.createElement('div');
    chip.className = 'fly-chip ' + (cls || '');
    chip.textContent = text;
    document.body.appendChild(chip);
    const w = chip.offsetWidth, h = chip.offsetHeight;
    const sx = from.x - w / 2 + (Math.random() * 30 - 15), sy = from.y - h / 2;
    chip.style.left = sx + 'px'; chip.style.top = sy + 'px';
    const end = vis ? { x: vis.left + vis.width / 2 - w / 2 - sx, y: vis.top + vis.height / 2 - h / 2 - sy } : { x: 0, y: -70 };
    const reduce = this.reduced();
    const anim = chip.animate(reduce ? [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }] : [
      { transform: 'translate(0,0) scale(.4)', opacity: 0 },
      { transform: 'translate(0,-34px) scale(1.15)', opacity: 1, offset: 0.18 },
      { transform: 'translate(0,-40px) scale(1)', opacity: 1, offset: 0.42 },
      { transform: `translate(${end.x}px, ${end.y}px) scale(${vis ? 0.55 : 1})`, opacity: vis ? 0.9 : 0 },
    ], { duration: vis ? 1050 : 1300, delay: delay || 0, easing: 'cubic-bezier(.5,0,.75,.2)', fill: 'both' });
    anim.onfinish = () => {
      chip.remove();
      if (vis && tEl) { this.pulse(tEl); this.burst('sparkle', vis.left + vis.width / 2, vis.top + vis.height / 2, 5, { spread: 0.7 }); }
    };
  };
  J.pulse = function (el) {
    if (!el) return;
    el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
    setTimeout(() => el.classList.remove('pulse'), 650);
  };

  // ------------------------------------------------------------ count-up tweens for re-rendered numbers / bars
  // Elements carry data-tf (from) / data-tt (to) for numbers and data-wf / data-wt (%) for bars.
  J.tweenIn = function (rootEl) {
    if (!rootEl) return;
    const reduce = this.reduced();
    rootEl.querySelectorAll('[data-wt]').forEach((b) => {
      const to = b.dataset.wt;
      if (reduce || b.dataset.wf === to) { b.style.width = to + '%'; return; }
      b.style.width = b.dataset.wf + '%';
      requestAnimationFrame(() => requestAnimationFrame(() => { b.style.width = to + '%'; }));
    });
    rootEl.querySelectorAll('[data-tt]').forEach((n) => {
      const a = Number(n.dataset.tf), b = Number(n.dataset.tt);
      const fmt = (v) => Math.round(v).toLocaleString('en-US');
      if (reduce || a === b || !isFinite(a)) { n.textContent = fmt(b); return; }
      const t0 = performance.now(), dur = Math.min(900, 380 + Math.abs(b - a) * 12);
      n.classList.add(b > a ? 'up' : 'down');
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        n.textContent = fmt(a + (b - a) * e);
        if (k < 1) requestAnimationFrame(step); else setTimeout(() => n.classList.remove('up', 'down'), 300);
      };
      requestAnimationFrame(step);
    });
  };

  // ------------------------------------------------------------ particles
  const COLORS = {
    sparkle: ['#ffe58a', '#f2c84b', '#fff6d0'], heart: ['#f08fa8', '#e2557e', '#ff9fbf'], dust: ['#8fb0a6', '#6f8a84', '#cfe8e0'],
    sweat: ['#8fd3ff', '#5fb4f0'], confetti: ['#c8423a', '#f2c84b', '#3f8f8a', '#8a63c9', '#5fa055', '#f08fa8'], coin: ['#f2c84b'],
    zzz: ['#f4efd2'], glyph: ['#5b3f8f', '#2c4a86', '#8a2a2a'], spirit: ['#c4a8ee', '#8a63c9', '#e6dcff'], speed: ['#fff8ea'],
    petal: ['#f6b6c8', '#ffd7e2', '#fff'],
  };
  J.spawn = function (p) { if (this.parts.length < 260) this.parts.push(p); };
  J.burst = function (kind, x, y, n, o) {
    o = o || {};
    if (this.reduced() && kind !== 'zzz') n = Math.min(n, 3);
    const col = COLORS[kind] || COLORS.sparkle;
    const spread = o.spread || 1;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = (60 + Math.random() * 160) * spread;
      const p = { kind, x: x + (Math.random() - 0.5) * 16, y: y + (Math.random() - 0.5) * 16, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 0, max: 0.7 + Math.random() * 0.6, c: col[i % col.length], g: 260, size: 1, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10 };
      if (kind === 'heart') { p.vx *= 0.35; p.vy = -70 - Math.random() * 80; p.g = -20; p.max = 1.3 + Math.random() * 0.5; }
      if (kind === 'dust') { p.vx = (Math.random() - 0.5) * 140; p.vy = -20 - Math.random() * 40; p.g = 0; p.size = 2 + Math.random() * 2; p.max = 0.6 + Math.random() * 0.4; }
      if (kind === 'sweat') { p.vx = (Math.random() < 0.5 ? -1 : 1) * (50 + Math.random() * 60); p.vy = -120 - Math.random() * 60; p.g = 520; }
      if (kind === 'confetti') { p.vy = -260 - Math.random() * 220; p.vx *= 1.2; p.g = 420; p.max = 1.4 + Math.random() * 0.8; }
      if (kind === 'coin') { p.vy = -200 - Math.random() * 120; p.g = 600; p.max = 0.9; }
      if (kind === 'zzz') { p.vx = 20 + Math.random() * 20; p.vy = -40 - Math.random() * 20; p.g = 0; p.max = 1.6; p.size = 1 + i * 0.4; p.delay = i * 0.35; }
      if (kind === 'glyph') { p.vx = (Math.random() - 0.5) * 60; p.vy = -50 - Math.random() * 50; p.g = 0; p.max = 1.4 + Math.random() * 0.6; p.ch = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]; }
      if (kind === 'spirit') { p.vx *= 0.3; p.vy = -40 - Math.random() * 40; p.g = -10; p.max = 1.6; p.size = 1 + Math.random(); }
      if (kind === 'speed') { p.x = x + Math.random() * 200 - 100; p.vx = -600 - Math.random() * 300; p.vy = 0; p.g = 0; p.max = 0.35; p.len = 20 + Math.random() * 30; }
      if (kind === 'petal') { p.vx = -40 - Math.random() * 60; p.vy = 20 + Math.random() * 30; p.g = 10; p.max = 2 + Math.random(); }
      if (o.delayStep) p.delay = (p.delay || 0) + i * o.delayStep;
      this.spawn(p);
    }
  };
  J.loop = function (now) {
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000);
    this.last = now;
    if (!document.hidden) {
      this.applyShake(dt);
      this.ambient(dt);
      this.draw(dt);
    }
    requestAnimationFrame(this.loop);
  };
  // Ambient life in the room: dust motes in daylight, fireflies at night. Clipped to the scene.
  J.ambient = function (dt) {
    const ui = this.ui;
    if (!ui.g.run || document.getElementById('game').hidden || ui.modalOpen() || this.reduced()) return;
    const rect = this.sceneRect();
    if (!rect || !rect.width) return;
    this.ambientT -= dt;
    const per = SRS.CONFIG.time.periods[ui.g.run.period];
    const live = this.parts.filter((p) => p.amb).length;
    if (this.ambientT <= 0 && live < (per === 'evening' ? 10 : 14)) {
      this.ambientT = 0.35 + Math.random() * 0.5;
      const evening = per === 'evening';
      this.spawn({
        kind: evening ? 'firefly' : 'mote', amb: true,
        x: rect.left + rect.width * (evening ? Math.random() : 0.45 + Math.random() * 0.4), y: rect.top + rect.height * (0.25 + Math.random() * 0.6),
        vx: (Math.random() - 0.5) * 14, vy: -6 - Math.random() * 10, g: 0, life: 0, max: 4 + Math.random() * 3,
        c: evening ? '#6dffb0' : per === 'afternoon' ? '#ffd9a0' : '#c8fff0', ph: Math.random() * 6,
      });
    }
  };
  J.draw = function (dt) {
    const ctx = this.ctx, dpr = this.dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    if (!this.parts.length) return;
    const rect = this.sceneRect();
    const modal = this.ui.modalOpen();
    const keep = [];
    for (const p of this.parts) {
      if (p.delay > 0) { p.delay -= dt; keep.push(p); continue; }
      p.life += dt;
      if (p.life >= p.max) continue;
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      if (p.kind === 'dust' || p.kind === 'heart' || p.kind === 'spirit') p.vx *= 0.96;
      keep.push(p);
      const k = p.life / p.max, alpha = k < 0.15 ? k / 0.15 : 1 - Math.max(0, (k - 0.6) / 0.4);
      if (p.amb) {
        if (modal || !rect) continue;
        ctx.save(); ctx.beginPath(); ctx.rect(rect.left, rect.top, rect.width, rect.height); ctx.clip();
        const tw = p.kind === 'firefly' ? 0.5 + 0.5 * Math.sin(p.life * 4 + p.ph) : 0.6;
        ctx.globalAlpha = alpha * tw;
        if (p.kind === 'firefly') { ctx.fillStyle = 'rgba(109,255,176,0.25)'; ctx.fillRect(Math.round(p.x) - 4, Math.round(p.y) - 4, 9, 9); }
        ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), PX - 1, PX - 1);
        ctx.restore();
        continue;
      }
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = p.c;
      const x = Math.round(p.x / PX) * PX, y = Math.round(p.y / PX) * PX;
      switch (p.kind) {
        case 'heart': this.map(HEART, x - 10, y - 9, PX, p.c); break;
        case 'sparkle': { const s = k < 0.5 ? 1 : 0.6; this.map(STAR, x - 7, y - 7, Math.max(2, Math.round(PX * s)), p.c); break; }
        case 'dust': { const s = Math.round(PX * p.size * (1 + k)); ctx.fillRect(x - s / 2, y - s / 2, s, s); break; }
        case 'sweat': ctx.fillRect(x, y, PX, PX * 2); ctx.fillRect(x - PX / 2, y + PX, PX * 2, PX); break;
        case 'confetti': ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); ctx.fillRect(-4, -2, 8, 4); ctx.restore(); break;
        case 'coin': ctx.fillRect(x - 4, y - 4, 9, 9); ctx.fillStyle = '#fff6d0'; ctx.fillRect(x - 2, y - 2, 3, 3); break;
        case 'zzz': ctx.font = `700 ${Math.round(16 * p.size)}px 'Pixelify Sans', monospace`; ctx.fillText('z', x, y); break;
        case 'glyph': ctx.font = `700 22px 'Mali', serif`; ctx.fillText(p.ch, x, y); break;
        case 'spirit': ctx.globalAlpha *= 0.8; ctx.fillRect(x - 3, y - 3, 7, 7); ctx.globalAlpha *= 0.4; ctx.fillRect(x - 6, y - 6, 13, 13); break;
        case 'speed': ctx.fillRect(x, y, p.len, 2); break;
        case 'petal': ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot); ctx.fillRect(-3, -2, 6, 4); ctx.restore(); break;
        default: ctx.fillRect(x, y, PX, PX);
      }
    }
    ctx.globalAlpha = 1;
    this.parts = keep;
  };
  J.map = function (m, x, y, s, c) {
    const ctx = this.ctx; ctx.fillStyle = c;
    for (let r = 0; r < m.length; r++) for (let q = 0; q < m[r].length; q++) if (m[r][q] === '#') ctx.fillRect(x + q * s, y + r * s, s, s);
  };
  // Continuous emitter for cutscenes: calls fn every `every` seconds for `dur` seconds.
  J.emit = function (fn, every, dur) {
    let t = 0;
    const id = setInterval(() => { t += every; fn(); if (t >= dur) clearInterval(id); }, every * 1000);
    return () => clearInterval(id);
  };

  SRS.Juice = Juice;
})(typeof window !== 'undefined' ? window : globalThis);
