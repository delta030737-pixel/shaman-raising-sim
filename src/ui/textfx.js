/* TextFX: emotion-driven text animation for everything the characters say.
   The emotion comes from the expression sprite on screen (or the speaker), and sets:
   - typing speed and rhythm (sad = slow with long pauses, happy = quick, excited = rapid-fire, tired = stuttering)
   - how each letter enters (pop, drop, shake, wobble, slide, fade, float)
   - voice blips (pitch, spacing, softness)
   - a lingering effect on emphasised words once the line is done (happy "!" words wave, angry ones tremble,
     "?" words wiggle, trailing "…" words sink, eerie lines drift).
   Text is inserted with textContent only (never as HTML). Fast mode and reduced motion show the line at once. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});

  // speed: ms per letter · pause: multiplier for punctuation pauses · anim: CSS entrance · blip: [pitch, every N letters, sfx]
  const PROFILES = {
    neutral:  { speed: 26, pause: 1,   anim: 'fade',   blip: [1.0, 2, 'type'] },
    calm:     { speed: 30, pause: 1.2, anim: 'fade',   blip: [0.95, 3, 'typeSoft'] },
    happy:    { speed: 20, pause: 0.8, anim: 'pop',    blip: [1.22, 2, 'type'] },
    excited:  { speed: 13, pause: 0.5, anim: 'burst',  blip: [1.38, 3, 'type'] },
    sad:      { speed: 64, pause: 1.9, anim: 'drop',   blip: [0.7, 3, 'typeSoft'] },
    sulky:    { speed: 40, pause: 1.4, anim: 'drop',   blip: [0.85, 2, 'typeSoft'] },
    tired:    { speed: 56, pause: 1.7, anim: 'sag',    blip: [0.78, 3, 'typeSoft'], stutter: 0.12 },
    angry:    { speed: 17, pause: 0.7, anim: 'shake',  blip: [0.8, 2, 'typeHard'] },
    shy:      { speed: 44, pause: 1.5, anim: 'shy',    blip: [1.15, 3, 'typeSoft'], hesitate: 380 },
    confused: { speed: 34, pause: 1.2, anim: 'wobble', blip: [1.05, 2, 'type'], wander: 0.18 },
    cool:     { speed: 28, pause: 1.1, anim: 'slide',  blip: [0.9, 2, 'type'] },
    eerie:    { speed: 46, pause: 1.6, anim: 'float',  blip: [0.6, 4, 'typeSoft'] },
  };
  const MAP = {
    happy: ['face_happy', 'face_sparkle', 'act_pray2'],
    excited: ['act_surprise', 'face_shock', 'act_run'],
    sad: ['act_cry'],
    sulky: ['face_pout'],
    tired: ['face_sigh', 'act_collapse', 'pose_sit'],
    angry: ['act_angry', 'face_huff'],
    shy: ['face_blush', 'face_flustered', 'face_shy'],
    confused: ['face_confused', 'face_puzzled', 'body_34'],
    cool: ['face_cool', 'face_glasses', 'face_stern', 'face_smug', 'face_think', 'pose_book', 'pose_arms', 'pose_pocket'],
    calm: ['face_calm', 'act_pray'],
  };
  const LOOKUP = {};
  Object.keys(MAP).forEach((emo) => MAP[emo].forEach((id) => (LOOKUP[id] = emo)));

  function emotionOf(sprite, opts) {
    opts = opts || {};
    if (opts.speaker && /Master/.test(opts.speaker)) return 'cool';
    if (sprite && sprite.startsWith('fx_')) return 'eerie';
    return LOOKUP[sprite] || 'neutral';
  }

  const isLetter = (c) => /[\p{L}\p{N}]/u.test(c);
  function pauseFor(ch, next) {
    if (ch === '…') return 9;
    if (ch === '.' && next === '.') return 3;
    if ('.!?'.includes(ch)) return next && next !== ' ' && next !== '”' && next !== '"' ? 1 : 7;
    if (',;:—'.includes(ch)) return 4;
    return 0;
  }
  // Emphasised words get a lingering effect after the line finishes.
  function emphasis(word, emo) {
    if (/!/.test(word)) return 'bang';
    if (/\?/.test(word)) return 'ask';
    if (/…|\.\.\./.test(word)) return 'trail';
    if (word.length > 2 && word === word.toUpperCase() && /[A-Z]/.test(word)) return 'bang';
    if (emo === 'eerie' && word.length > 4) return 'drift';
    return '';
  }

  function play(el, text, o) {
    o = o || {};
    const ui = SRS.ui;
    const emo = o.emotion || 'neutral';
    const P = PROFILES[emo] || PROFILES.neutral;
    if (el._tfx) el._tfx.finish(true);
    el.classList.remove('done', 'typing');
    el.className = el.className.replace(/\bemo-\w+/g, '').trim();
    el.classList.add('tfx', 'emo-' + emo);
    el.textContent = '';
    const instant = o.instant || (ui && (ui.g.sys.settings.fast || ui.reduced()));
    // Build words → letters. Letters start invisible but take up space, so bubbles don't resize while typing.
    const letters = [];
    const parts = String(text).split(/(\s+)/);
    parts.forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { el.appendChild(document.createTextNode(part)); return; }
      const w = document.createElement('span');
      w.className = 'w';
      const em = emphasis(part, emo);
      if (em) w.classList.add('em-' + em);
      Array.from(part).forEach((c, i) => {
        const s = document.createElement('span');
        s.className = 'ch';
        s.textContent = c;
        s.style.setProperty('--i', i);
        w.appendChild(s);
        letters.push(s);
      });
      el.appendChild(w);
    });
    let after = null;
    if (o.after) { after = document.createElement('span'); after.className = 'tfx-after'; after.innerHTML = o.after; }
    let idx = 0, timer = null, done = false;
    const finishUp = () => {
      done = true; clearTimeout(timer);
      letters.forEach((s) => { if (!s.classList.contains('in')) s.classList.add('in', 'now'); s.classList.remove('cur'); });
      el.classList.remove('typing'); el.classList.add('done');
      if (after && !after.parentNode) el.appendChild(after);
      el._tfx = null;
      o.onDone && o.onDone();
    };
    const ctl = {
      emotion: emo,
      get typing() { return !done; },
      finish(silent) { if (done) return; if (silent) o.onDone = null; finishUp(); },
    };
    el._tfx = ctl;
    if (instant || !letters.length) { finishUp(); return ctl; }
    el.classList.add('typing');
    const text2 = letters.map((s) => s.textContent);
    let blipCount = 0;
    const step = () => {
      if (done) return;
      const s = letters[idx], c = text2[idx], next = text2[idx + 1];
      if (idx) letters[idx - 1].classList.remove('cur');
      s.classList.add('in', 'cur');
      if (isLetter(c)) {
        blipCount++;
        if (blipCount % P.blip[1] === 1 && ui && !o.mute) {
          let pitch = P.blip[0] * (o.voice || 1);
          if (P.wander) pitch *= 1 + (Math.random() - 0.5) * P.wander * 2;
          ui.audio.sfx(P.blip[2], pitch);
        }
        o.onBlip && o.onBlip(blipCount);
      }
      idx++;
      if (idx >= letters.length) { finishUp(); return; }
      let delay = P.speed * (0.8 + Math.random() * 0.4);
      const pz = pauseFor(c, next);
      if (pz) delay += P.speed * pz * P.pause + (pz >= 7 ? 90 : 0);
      if (P.stutter && Math.random() < P.stutter) delay += 140 + Math.random() * 160;
      if (P.hesitate && c === ' ' && idx < 12) delay += P.hesitate * 0.4;
      timer = setTimeout(step, delay);
    };
    timer = setTimeout(step, (P.hesitate || 0) + (o.delay || 0));
    return ctl;
  }

  SRS.TextFX = { play, emotionOf, PROFILES };
})(typeof window !== 'undefined' ? window : globalThis);
