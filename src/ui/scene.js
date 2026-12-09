/* Scene renderer: pixel-art room / town / night backgrounds on canvas, decorations, and the animated Mini Shaman actor. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});

  const SKY = {
    morning: { sky: ['#0b1a2e', '#16314a'], light: 'rgba(200,255,240,0.08)' },
    afternoon: { sky: ['#1a1630', '#3a2a3e'], light: 'rgba(255,200,140,0.10)' },
    evening: { sky: ['#020807', '#05140f'], light: 'rgba(0,20,10,0.30)' },
  };

  function px(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function glowAt(ctx, x, y, r, rgb, a) {
    const g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.45, `rgba(${rgb},${a * 0.35})`); g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const Painter = {
    // Crew quarters on a research station: riveted wall panels, a ceiling light strip, a viewport onto space,
    // a hanging light pod, a wall rack, a terminal desk (left), a sleep bunk (right) and a holo-pad on the deck.
    // Same anchors as before (floor line at 64%, window at 55%/11%) so the decor slots still line up.
    room(ctx, W, H, period) {
      const eve = period === 'evening', aft = period === 'afternoon';
      const floorY = Math.round(H * 0.64);
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const WALL = eve ? ['#101b19', '#0e1816', '#0c1513'] : aft ? ['#2c3634', '#283230', '#242e2c'] : ['#2a3a38', '#263533', '#223130'];
      const PANEL = eve ? '#09110f' : aft ? '#1d2624' : '#1b2625';
      const DARK = '#070d0c', MID = eve ? '#1a2a26' : '#3a4c48', HI = eve ? 'rgba(60,240,143,0.18)' : 'rgba(200,255,235,0.14)';
      const NEON = eve ? '#3cf08f' : '#7dffc0', CYAN = '#5ff2ff';

      // ---- wall: horizontal hull panels with seams, ribs and rivets
      for (let y = 0; y < floorY; y += 12) {
        px(ctx, 0, y, W, 12, WALL[(y / 12) % 3]);
        px(ctx, 0, y, W, 1, 'rgba(0,0,0,0.35)'); px(ctx, 0, y + 1, W, 1, HI);
      }
      for (let x = 10; x < W; x += 38) {
        px(ctx, x, 0, 5, floorY, MID); px(ctx, x, 0, 1, floorY, HI); px(ctx, x + 4, 0, 1, floorY, 'rgba(0,0,0,0.35)');
        for (let y = 16; y < floorY - 10; y += 12) px(ctx, x + 2, y, 1, 1, eve ? '#2d4a42' : '#6f8a84');
      }
      for (let k = 0; k < 26; k++) px(ctx, Math.floor(rnd() * W), Math.floor(rnd() * floorY), 2, 1, 'rgba(0,0,0,0.18)');
      // lower wall: dark service band with vent grilles and a glowing trim line
      const wy = Math.round(floorY - H * 0.17);
      px(ctx, 0, wy, W, floorY - wy, PANEL);
      for (let x = 4; x < W - 10; x += 24) { px(ctx, x, wy + 4, 18, floorY - wy - 8, 'rgba(0,0,0,0.25)'); for (let y = wy + 6; y < floorY - 5; y += 2) px(ctx, x + 2, y, 14, 1, 'rgba(255,255,255,0.05)'); }
      px(ctx, 0, wy - 2, W, 2, MID); px(ctx, 0, wy, W, 1, eve ? NEON : 'rgba(125,255,192,0.45)');
      // ceiling duct with a continuous light strip
      px(ctx, 0, 0, W, 8, eve ? '#0a1210' : '#1a2422'); px(ctx, 0, 8, W, 1, 'rgba(0,0,0,0.45)');
      for (let x = 0; x < W; x += 9) { px(ctx, x + 1, 2, 7, 3, eve ? '#1a5c3e' : '#cfeee6'); px(ctx, x + 2, 3, 5, 1, eve ? NEON : '#ffffff'); }

      // ---- viewport onto space (centre-right)
      const wx = Math.round(W * 0.55), wyy = Math.round(H * 0.11), ww = Math.round(W * 0.18), wh = Math.round(H * 0.27);
      px(ctx, wx - 5, wyy - 5, ww + 10, wh + 10, '#0a0f0f'); px(ctx, wx - 4, wyy - 4, ww + 8, wh + 8, MID);
      px(ctx, wx - 4, wyy - 4, ww + 8, 1, HI);
      const sky = (SKY[period] || SKY.morning).sky;
      for (let y = 0; y < wh; y++) px(ctx, wx, wyy + y, ww, 1, y < wh * 0.5 ? sky[0] : sky[1]);
      for (let i = 0; i < 14; i++) px(ctx, wx + ((i * 37) % ww), wyy + ((i * 23) % wh), 1, 1, i % 4 ? 'rgba(220,255,245,0.7)' : '#ffffff');
      // planet limb across the lower part of the view
      { const pcx = wx + ww * 0.3, pcy = wyy + wh * 1.75, R = wh * 1.15;
        const PL = eve ? ['#0b3a2a', '#0f5a3e', '#3cf08f'] : aft ? ['#5a3a4a', '#8a5a4e', '#ffb07a'] : ['#1d4a6a', '#2f7a8a', '#9ff3ff'];
        for (let y = 0; y < wh; y++) for (let x = 0; x < ww; x++) {
          const dx = wx + x - pcx, dy = wyy + y - pcy, d = Math.sqrt(dx * dx + dy * dy);
          if (d < R) px(ctx, wx + x, wyy + y, 1, 1, d > R - 1.2 ? PL[2] : d > R - 3 ? PL[1] : (Math.floor((dy + R) / 3) % 3 === 0 ? PL[1] : PL[0]));
        } }
      if (!eve) { const sx = wx + ww * (aft ? 0.8 : 0.72), sy = wyy + wh * (aft ? 0.32 : 0.2); px(ctx, sx, sy, 3, 3, aft ? '#ffd29a' : '#ffffff'); glowAt(ctx, sx + 1, sy + 1, 7, aft ? '255,190,120' : '220,255,250', 0.5); }
      else { for (let x = 0; x < ww; x++) { const y = wyy + wh * 0.25 + Math.sin(x / 3) * 2; px(ctx, wx + x, y, 1, 2, 'rgba(60,240,143,0.35)'); } }
      // frame struts + sill
      px(ctx, wx + ww / 2 - 1, wyy, 2, wh, '#0a0f0f'); px(ctx, wx, wyy + Math.round(wh * 0.45), ww, 1, 'rgba(10,15,15,0.8)');
      px(ctx, wx - 7, wyy + wh + 4, ww + 14, 3, MID); px(ctx, wx - 7, wyy + wh + 4, ww + 14, 1, HI);
      px(ctx, wx - 7, wyy + wh + 7, ww + 14, 1, eve ? NEON : 'rgba(125,255,192,0.5)');
      // side status lights on the frame
      [[wx - 8, '#ff5d6c'], [wx + ww + 6, NEON]].forEach(([x, c]) => { px(ctx, x, wyy + 3, 2, 2, c); px(ctx, x, wyy + 7, 2, 2, '#1a2a26'); });

      // ---- small wall screen between rack and viewport
      { const sx = W * 0.465, sy = H * 0.27;
        px(ctx, sx - 1, sy - 1, 9, 12, '#0a0f0f'); px(ctx, sx, sy, 7, 10, '#03140c');
        for (let i = 0; i < 4; i++) px(ctx, sx + 1, sy + 2 + i * 2, 2 + ((i * 3) % 4), 1, NEON);
        if (eve) glowAt(ctx, sx + 3, sy + 5, 10, '60,240,143', 0.25); }

      // ---- hanging light pod
      const lx = Math.round(W * 0.47), ly = Math.round(H * 0.17);
      px(ctx, lx, 8, 1, ly - 8, '#0a0f0f');
      px(ctx, lx - 6, ly, 13, 3, '#2a3a38'); px(ctx, lx - 6, ly, 13, 1, HI); px(ctx, lx - 5, ly + 3, 11, 2, CYAN); px(ctx, lx - 4, ly + 3, 9, 1, '#e8ffff');

      // ---- wall rack with data cartridges
      const sy = Math.round(H * 0.44);
      px(ctx, W * 0.19, sy, W * 0.27, 3, MID); px(ctx, W * 0.19, sy, W * 0.27, 1, HI); px(ctx, W * 0.19, sy + 3, W * 0.27, 1, 'rgba(0,0,0,0.4)');
      px(ctx, W * 0.19, sy + 3, W * 0.27, 1, eve ? 'rgba(60,240,143,0.5)' : 'rgba(0,0,0,0.3)');
      px(ctx, W * 0.21, sy + 3, 2, 5, '#1a2422'); px(ctx, W * 0.43, sy + 3, 2, 5, '#1a2422');
      const carts = ['#3cf08f', '#5ff2ff', '#ffd45c', '#ff8fc8', '#8ab8ff'];
      let bx = Math.round(W * 0.295);
      carts.forEach((c, i) => { const h = 7 + (i % 3) * 2; px(ctx, bx, sy - h, 2, h, '#1c2a28'); px(ctx, bx, sy - h + 1, 2, 2, c); bx += 2; });
      px(ctx, bx, sy - 7, 2, 7, '#1c2a28'); px(ctx, bx + 2, sy - 6, 3, 6, '#cfe8e0'); // slate tablet leaning
      px(ctx, W * 0.195, sy - 5, 3, 5, 'rgba(160,255,220,0.35)'); px(ctx, W * 0.195 + 1, sy - 4, 1, 3, '#5fbf7c'); // sprout in a tube

      // ---- deck plating
      px(ctx, 0, floorY - 3, W, 3, '#0a1210'); px(ctx, 0, floorY - 1, W, 1, eve ? NEON : 'rgba(125,255,192,0.4)');
      const FL = eve ? ['#0d1614', '#0b1311'] : aft ? ['#2a2f2c', '#262b28'] : ['#26302e', '#222b29'];
      for (let y = floorY; y < H; y += 8) {
        const row = (y - floorY) / 8;
        px(ctx, 0, y, W, 8, FL[row % 2]);
        px(ctx, 0, y, W, 1, 'rgba(0,0,0,0.4)'); px(ctx, 0, y + 1, W, 1, 'rgba(255,255,255,0.04)');
        for (let x = (row % 2) * 12; x < W; x += 24) { px(ctx, x, y, 1, 8, 'rgba(0,0,0,0.35)'); px(ctx, x + 3, y + 3, 1, 1, 'rgba(255,255,255,0.10)'); }
      }

      // ---- terminal desk (left): cabinet with LED rack, monitor and a mug on top
      const dx = Math.round(W * 0.025), dw = Math.round(W * 0.15), dh = Math.round(Math.min(H * 0.17, 26)), dy = floorY + 2 - dh;
      px(ctx, dx + 2, floorY, dw, 2, 'rgba(0,0,0,0.35)');
      px(ctx, dx, dy, dw, dh, '#1e2a28'); px(ctx, dx - 1, dy - 2, dw + 2, 3, '#34463f'); px(ctx, dx - 1, dy - 2, dw + 2, 1, HI);
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([c, r], i) => {
        const cx = dx + 2 + c * Math.floor((dw - 4) / 2), cy = dy + 3 + r * Math.floor((dh - 5) / 2), cw = Math.floor((dw - 6) / 2), ch = Math.floor((dh - 7) / 2);
        px(ctx, cx, cy, cw, ch, '#26332f'); px(ctx, cx, cy, cw, 1, 'rgba(255,255,255,0.06)');
        px(ctx, cx + 2, cy + 2, 1, 1, ['#3cf08f', '#ffd45c', '#3cf08f', '#5ff2ff'][i]); px(ctx, cx + 4, cy + 2, 1, 1, '#1a5c3e');
      });
      const tlx = dx + 4; // monitor on a stand
      px(ctx, tlx + 3, dy - 4, 1, 3, '#0a0f0f'); px(ctx, tlx, dy - 3, 7, 1, '#0a0f0f');
      px(ctx, tlx - 2, dy - 14, 12, 10, '#0a0f0f'); px(ctx, tlx - 1, dy - 13, 10, 8, '#03140c');
      for (let i = 0; i < 3; i++) px(ctx, tlx, dy - 12 + i * 2, 3 + ((i * 5) % 6), 1, NEON);
      px(ctx, tlx + 6, dy - 7, 2, 1, CYAN);
      px(ctx, dx + dw - 6, dy - 4, 3, 3, '#cfe8e0'); px(ctx, dx + dw - 3, dy - 3, 1, 1, '#cfe8e0'); // mug
      px(ctx, dx + dw - 12, dy - 2, 5, 1, '#5ff2ff'); // stylus

      // ---- sleep bunk (right): metal frame, mattress, thermal blanket, pillow and the ghost plushie
      const fx = Math.round(W * 0.73), fw = W - fx - 2, fy = floorY + 2, mh = 10;
      px(ctx, fx + 2, fy + mh, fw, 2, 'rgba(0,0,0,0.35)');
      px(ctx, fx, fy + mh - 2, fw, 4, '#34463f'); px(ctx, fx, fy + mh + 1, fw, 1, eve ? NEON : 'rgba(125,255,192,0.4)');
      px(ctx, fx + 1, fy, fw - 2, mh - 2, '#d4e2de'); px(ctx, fx + 1, fy, fw - 2, 1, '#eef7f4');
      const pw = 13, pX = fx + fw - pw - 2;
      px(ctx, pX + 1, fy - 4, pw - 2, 7, '#eef7f4'); px(ctx, pX, fy - 3, pw, 5, '#eef7f4'); px(ctx, pX + 2, fy, pw - 4, 1, 'rgba(0,0,0,0.12)');
      const qx = fx + 1, qw = Math.round(fw * 0.66);
      px(ctx, qx, fy - 1, qw, mh - 1, '#1f6b5a');
      for (let x = 1; x < qw - 1; x += 4) for (let y = 1; y < mh - 2; y += 3) px(ctx, qx + x + ((y / 3) % 2) * 2, fy - 1 + y, 2, 1, '#2a8f78');
      px(ctx, qx + qw - 5, fy - 2, 5, mh - 1, '#3fb39a'); px(ctx, qx + qw - 5, fy - 2, 1, mh - 1, '#16503f');
      px(ctx, qx, fy - 1, qw - 5, 1, '#5fd6bb');
      px(ctx, pX - 6, fy - 5, 5, 6, '#eef7f4'); px(ctx, pX - 5, fy - 6, 3, 1, '#eef7f4'); px(ctx, pX - 5, fy - 3, 1, 1, '#0a0f0f'); px(ctx, pX - 3, fy - 3, 1, 1, '#0a0f0f');

      // ---- holo-pad on the deck (where the rug was)
      const rx = Math.round(W * 0.27), ry = Math.round(floorY + (H - floorY) * 0.38), rw = Math.round(W * 0.46), rh = Math.round((H - floorY) * 0.5);
      px(ctx, rx, ry, rw, rh, eve ? '#08120f' : '#1a2321'); px(ctx, rx + 1, ry + 1, rw - 2, rh - 2, eve ? '#0b1714' : '#1e2927');
      px(ctx, rx, ry, rw, 1, eve ? NEON : 'rgba(125,255,192,0.6)'); px(ctx, rx, ry + rh - 1, rw, 1, eve ? NEON : 'rgba(125,255,192,0.6)');
      { const ecx = rx + rw / 2, ecy = ry + rh / 2, a = rw * 0.42, b = rh * 0.36;
        for (let t = 0; t < 360; t += 2) { const r = t * Math.PI / 180; px(ctx, ecx + Math.cos(r) * a, ecy + Math.sin(r) * b, 1, 1, eve ? NEON : 'rgba(125,255,192,0.75)'); px(ctx, ecx + Math.cos(r) * a * 0.62, ecy + Math.sin(r) * b * 0.62, 1, 1, eve ? 'rgba(60,240,143,0.55)' : 'rgba(125,255,192,0.35)'); } }
      for (let x = rx + 2; x < rx + rw - 2; x += 5) { px(ctx, x, ry + 2, 2, 1, 'rgba(95,242,255,0.45)'); px(ctx, x, ry + rh - 3, 2, 1, 'rgba(95,242,255,0.45)'); }

      // ---- low table with the teapot, two cups and a snack plate (some comforts survive any century)
      const tx = Math.round(W * 0.33), tw = Math.round(W * 0.19), ty = Math.round(ry + rh * 0.08);
      px(ctx, tx + 2, ty + 7, tw, 2, 'rgba(0,0,0,0.35)');
      px(ctx, tx, ty, tw, 4, '#34463f'); px(ctx, tx, ty, tw, 1, HI); px(ctx, tx, ty + 3, tw, 1, eve ? NEON : 'rgba(125,255,192,0.5)');
      px(ctx, tx + 2, ty + 4, 2, 5, '#1a2422'); px(ctx, tx + tw - 4, ty + 4, 2, 5, '#1a2422');
      px(ctx, tx + 4, ty - 5, 6, 5, '#e8f2ef'); px(ctx, tx + 5, ty - 6, 4, 1, '#bcd2cb'); px(ctx, tx + 10, ty - 4, 2, 1, '#e8f2ef'); px(ctx, tx + 6, ty - 7, 2, 1, '#8fb0a6');
      px(ctx, tx + 14, ty - 2, 3, 2, '#e8f2ef'); px(ctx, tx + 19, ty - 2, 3, 2, '#e8f2ef');
      px(ctx, tx + tw - 10, ty - 1, 7, 1, '#e8f2ef'); px(ctx, tx + tw - 9, ty - 2, 2, 1, '#f7b538'); px(ctx, tx + tw - 6, ty - 2, 2, 1, '#f7b538');
      px(ctx, tx + 7, ty - 10, 1, 2, 'rgba(255,255,255,0.4)'); px(ctx, tx + 6, ty - 13, 1, 2, 'rgba(255,255,255,0.3)');
      // floor seats either side
      [[tx - 13, '#1f6b5a'], [tx + tw + 3, '#2a3f5a']].forEach(([cx, c1]) => {
        px(ctx, cx + 1, ty + 8, 10, 2, 'rgba(0,0,0,0.3)');
        px(ctx, cx, ty + 3, 10, 6, c1); px(ctx, cx, ty + 3, 10, 1, 'rgba(255,255,255,0.18)'); px(ctx, cx + 4, ty + 5, 2, 1, NEON);
      });

      // ---- light
      if (!eve) {
        ctx.fillStyle = aft ? 'rgba(255,190,130,0.12)' : 'rgba(190,255,240,0.10)';
        const sh = aft ? 30 : 14;
        ctx.beginPath(); ctx.moveTo(wx, wyy + wh); ctx.lineTo(wx + ww, wyy + wh); ctx.lineTo(wx + ww + sh + 10, H); ctx.lineTo(wx + sh - 10, H); ctx.fill();
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        glowAt(ctx, lx, ly + 4, W * 0.3, '120,240,255', 0.16);
        glowAt(ctx, tlx + 4, dy - 9, W * 0.1, '60,240,143', 0.18);
        ctx.restore();
        ctx.fillStyle = aft ? 'rgba(255,170,100,0.06)' : 'rgba(160,255,230,0.04)'; ctx.fillRect(0, 0, W, H);
      } else {
        ctx.fillStyle = 'rgba(0,12,8,0.35)'; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        glowAt(ctx, lx, ly + 6, W * 0.38, '95,242,255', 0.30);        // light pod
        glowAt(ctx, tlx + 4, dy - 9, W * 0.2, '60,240,143', 0.45);     // monitor
        glowAt(ctx, rx + rw / 2, ry + rh / 2, W * 0.3, '60,240,143', 0.22); // holo-pad
        glowAt(ctx, wx + ww / 2, wyy + wh / 2, W * 0.16, '60,240,143', 0.12); // viewport aurora
        for (let x = 0; x < W; x += 18) glowAt(ctx, x + 5, 4, 8, '60,240,143', 0.22); // ceiling strip
        ctx.restore();
        ctx.fillStyle = 'rgba(95,242,255,0.08)'; ctx.beginPath(); ctx.moveTo(lx - 5, ly + 5); ctx.lineTo(lx + 6, ly + 5); ctx.lineTo(lx + 40, floorY + 10); ctx.lineTo(lx - 39, floorY + 10); ctx.fill();
        px(ctx, lx - 4, ly + 3, 9, 1, '#e8ffff');
        // a holographic spirit sigil hovering over the pad
        const ecx = rx + rw / 2, ecy = ry + rh / 2 - 14;
        for (let t = 0; t < 360; t += 10) { const r = t * Math.PI / 180; px(ctx, ecx + Math.cos(r) * 6, ecy + Math.sin(r) * 6, 1, 1, 'rgba(60,240,143,0.55)'); }
        px(ctx, ecx - 1, ecy - 3, 2, 6, 'rgba(60,240,143,0.55)'); px(ctx, ecx - 3, ecy - 1, 6, 2, 'rgba(60,240,143,0.45)');
      }
    },
    // Station market deck: towers with lit windows, neon stall awnings, holo signs and a lit walkway.
    town(ctx, W, H) {
      for (let y = 0; y < H * 0.6; y++) px(ctx, 0, y, W, 1, y < H * 0.3 ? '#061a1a' : '#0b2a28');
      for (let i = 0; i < 24; i++) px(ctx, (i * 41) % W, (i * 17) % (H * 0.3), 1, 1, i % 3 ? 'rgba(200,255,240,0.6)' : '#ffffff');
      // far towers
      for (let x = 0, i = 0; x < W; x += 14, i++) { const h = 22 + ((i * 37) % 26); px(ctx, x, H * 0.52 - h, 12, h + 2, '#0f2422'); for (let y = H * 0.52 - h + 3; y < H * 0.5; y += 4) for (let k = 2; k < 11; k += 3) if ((k + y + i) % 5) px(ctx, x + k, y, 1, 1, (i + k) % 4 ? 'rgba(60,240,143,0.55)' : 'rgba(95,242,255,0.6)'); }
      // near habitat blocks
      const hs = [[0.03, 0.2, '#3cf08f'], [0.26, 0.17, '#5ff2ff'], [0.47, 0.22, '#3cf08f'], [0.73, 0.19, '#ff8fc8']];
      hs.forEach(([x, w, neon]) => {
        const hx = W * x, hw = W * w, hy = H * 0.36, hh = H * 0.24;
        px(ctx, hx, hy, hw, hh, '#1c2e2b'); px(ctx, hx, hy, hw, 1, neon); px(ctx, hx, hy + 1, hw, 1, 'rgba(0,0,0,0.3)');
        px(ctx, hx + 2, hy - 4, hw - 4, 4, '#253b37'); px(ctx, hx + hw / 2 - 1, hy - 12, 1, 8, '#2f4a45'); px(ctx, hx + hw / 2 - 1, hy - 13, 2, 2, '#ff5d6c');
        px(ctx, hx + hw * 0.2, hy + hh * 0.35, hw * 0.18, hh * 0.3, '#03140c'); px(ctx, hx + hw * 0.2, hy + hh * 0.35, hw * 0.18, 1, neon);
        px(ctx, hx + hw * 0.6, hy + hh * 0.45, hw * 0.2, hh * 0.55, '#0a1513'); px(ctx, hx + hw * 0.6, hy + hh * 0.45, 1, hh * 0.55, neon);
      });
      px(ctx, 0, H * 0.6, W, H * 0.08, '#0f1d1b'); px(ctx, 0, H * 0.6, W, 1, 'rgba(255,255,255,0.06)');
      // neon market stalls
      [[0.1, '#3cf08f'], [0.42, '#ffd45c'], [0.7, '#5ff2ff']].forEach(([x, c]) => {
        const ax = W * x, aw = W * 0.18, ay = H * 0.6;
        px(ctx, ax, ay, aw, 4, '#16302b'); px(ctx, ax, ay + 4, aw, 1, c); px(ctx, ax, ay, aw, 1, c);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; glowAt(ctx, ax + aw / 2, ay + 6, aw * 0.6, c === '#ffd45c' ? '255,212,92' : c === '#5ff2ff' ? '95,242,255' : '60,240,143', 0.18); ctx.restore();
        px(ctx, ax, ay + 5, 2, 15, '#2f4a45'); px(ctx, ax + aw - 2, ay + 5, 2, 15, '#2f4a45');
        px(ctx, ax, ay + 16, aw, 4, '#24332f'); px(ctx, ax, ay + 16, aw, 1, 'rgba(255,255,255,0.12)');
        for (let i = 4; i < aw - 4; i += 5) px(ctx, ax + i, ay + 13, 3, 3, ['#f7b538', '#5fbf7c', '#ff8fc8'][(i / 5) % 3 | 0]);
      });
      // walkway with guide lights
      px(ctx, 0, H * 0.68, W, H * 0.32, '#1a2422');
      for (let y = H * 0.68 + 4; y < H; y += 6) px(ctx, 0, y, W, 1, 'rgba(0,0,0,0.3)');
      for (let x = 4; x < W; x += 12) px(ctx, x, H * 0.84, 5, 1, 'rgba(60,240,143,0.7)');
      px(ctx, 0, H * 0.68, W, 1, '#3cf08f');
    },
    // Outside the station at night: deep green-black sky, stars, a moon, a ridge and the station's lights.
    night(ctx, W, H) {
      for (let y = 0; y < H; y++) px(ctx, 0, y, W, 1, y < H * 0.5 ? '#020a07' : '#04140e');
      for (let x = 0; x < W; x++) { const y = H * 0.22 + Math.sin(x / 11) * H * 0.04 + Math.sin(x / 4) * 1.5; px(ctx, x, y, 1, 3, 'rgba(60,240,143,0.10)'); px(ctx, x, y + 3, 1, 4, 'rgba(60,240,143,0.05)'); }
      { const mx = Math.round(W * 0.78), my = Math.round(H * 0.16), R = 7;
        ctx.fillStyle = 'rgba(160,255,220,0.10)'; ctx.beginPath(); ctx.arc(mx, my, R + 5, 0, Math.PI * 2); ctx.fill();
        for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R) px(ctx, mx + x, my + y, 1, 1, x * x + y * y > (R - 1.5) * (R - 1.5) ? '#9fc9b8' : '#d6f2e6');
        px(ctx, mx - 3, my - 2, 2, 2, '#b4d8c9'); px(ctx, mx + 2, my + 2, 3, 2, '#b4d8c9'); px(ctx, mx + 1, my - 4, 1, 1, '#b4d8c9'); }
      for (let i = 0; i < 40; i++) px(ctx, (i * 53) % W, (i * 29) % (H * 0.55), 1, 1, i % 3 ? '#4f8f78' : '#e8fff5');
      for (let x = 0; x < W; x += 2) { const h = 14 + Math.sin(x / 9) * 6 + Math.sin(x / 3.3) * 2; px(ctx, x, H * 0.66 - h, 2, h + 1, '#03100b'); }
      // distant station towers with windows
      [[0.12, 10, 18], [0.2, 6, 26], [0.86, 8, 22], [0.93, 5, 30]].forEach(([x, w, h]) => { const sx = W * x; px(ctx, sx, H * 0.66 - h, w, h, '#06180f'); px(ctx, sx + w / 2, H * 0.66 - h - 4, 1, 4, '#06180f'); px(ctx, sx + w / 2, H * 0.66 - h - 5, 1, 1, '#ff5d6c'); for (let y = H * 0.66 - h + 3; y < H * 0.66 - 2; y += 4) px(ctx, sx + 2, y, 1, 1, 'rgba(60,240,143,0.7)'); });
      px(ctx, 0, H * 0.66, W, H * 0.34, '#061a12');
      for (let y = H * 0.7; y < H; y += 4) px(ctx, (y * 13) % W, y, 18, 1, 'rgba(60,240,143,0.14)');
    },
  };

  // ------------------------------------------------------------------ Scene
  function Scene(el, game, ui) {
    this.el = el; this.g = game; this.ui = ui;
    el.innerHTML = `<div class="shaker"><canvas class="bg" aria-hidden="true"></canvas><img class="bg-fade" alt="" aria-hidden="true"><div class="decor-layer"></div>
      <div class="actor" role="button" tabindex="0" aria-label="Talk to the Mini Shaman"><div class="shadow"></div><div class="sq"><div class="flip"><img alt="Mini Shaman" draggable="false"></div></div><div class="emote" aria-hidden="true"></div></div>
      <div class="vignette" aria-hidden="true"></div>
      <div class="bubble" role="status" aria-live="polite"><img alt=""><span></span></div><div class="floats" aria-hidden="true"></div><div class="cut" aria-hidden="true"></div></div>
      <div class="period-card" aria-hidden="true"></div><div class="day-curtain" aria-hidden="true"></div>`;
    this.canvas = el.querySelector('canvas.bg');
    this.fadeImg = el.querySelector('.bg-fade');
    this.decorLayer = el.querySelector('.decor-layer');
    this.actor = el.querySelector('.actor');
    this.sq = this.actor.querySelector('.sq');
    this.flipEl = this.actor.querySelector('.flip');
    this.img = this.actor.querySelector('img');
    this.emoteEl = this.actor.querySelector('.emote');
    this.bubbleEl = el.querySelector('.bubble');
    this.bubbleImg = this.bubbleEl.querySelector('img');
    this.bubbleText = this.bubbleEl.querySelector('span');
    this.floatsEl = el.querySelector('.floats');
    this.cutEl = el.querySelector('.cut');
    this.cardEl = el.querySelector('.period-card');
    this.curtainEl = el.querySelector('.day-curtain');
    this.x = 50; this.dir = -1; this.busy = false; this.pose = null; this.lastPeriod = null;
    this.timers = [];
    const open = () => { if (!this.busy) { this.ui.juice.squash(this.sq, 'pop'); this.ui.audio.sfx('boop'); this.ui.openScreen('character'); } };
    this.actor.addEventListener('click', open);
    this.actor.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    this.actor.addEventListener('pointerenter', () => { if (!this.busy && !this.ui.reduced()) this.ui.juice.squash(this.sq, 'wobble'); });
    this.ro = new ResizeObserver(() => this.draw(true));
    this.ro.observe(el);
    this.setPose('body_front');
    this.placeActor();
    this.scheduleIdle();
  }
  const S = Scene.prototype;
  S.period = function () { return this.g.run ? SRS.CONFIG.time.periods[this.g.run.period] : 'morning'; };
  // Redraw the room. When the period changed, crossfade from the previous picture.
  S.draw = function (instant) {
    const r = this.el.getBoundingClientRect();
    if (!r.width) return;
    const per = this.period();
    const c = this.canvas;
    if (!instant && this.lastPeriod && this.lastPeriod !== per && !this.ui.reduced()) {
      try { this.fadeImg.src = c.toDataURL(); this.fadeImg.classList.remove('go'); void this.fadeImg.offsetWidth; this.fadeImg.classList.add('on'); requestAnimationFrame(() => this.fadeImg.classList.add('go')); setTimeout(() => this.fadeImg.classList.remove('on', 'go'), 1300); } catch (e) { /* ignore */ }
    }
    const W = 200, H = Math.max(100, Math.round(200 * r.height / r.width));
    c.width = W; c.height = H;
    const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
    Painter.room(ctx, W, H, per);
    this.el.dataset.period = per;
    this.lastPeriod = per;
    this.renderDecor();
  };
  S.renderDecor = function () {
    const run = this.g.run;
    if (!run) { this.decorLayer.innerHTML = ''; return; }
    this.decorLayer.innerHTML = SRS.DECOR_SLOTS.map((s) => {
      const id = run.placed[s.id];
      if (!id) return '';
      const d = SRS.DECOR[id];
      return `<img class="deco deco-${s.type}" src="${SRS.UIH.art(d.art)}" alt="${SRS.U.esc(d.name)}" title="${SRS.U.esc(d.name)}" style="left:${s.x}%;top:${s.y}%;width:${s.w}%">`;
    }).join('');
  };
  S.setPose = function (id, flip) {
    const sp = SRS.SPRITES[id] || SRS.SPRITES.body_front;
    if (this.pose !== id) { this.img.src = sp.src; this.pose = id; }
    const bust = id.startsWith('face_');
    this.actor.classList.toggle('bust', bust);
    this.actor.classList.toggle('low', id === 'act_collapse');
    this.flipEl.style.transform = flip ? 'scaleX(-1)' : '';
  };
  S.placeActor = function () { this.actor.style.left = this.x + '%'; };
  S.clearTimers = function () { this.timers.forEach(clearTimeout); this.timers = []; clearInterval(this.walkInt); };
  S.later = function (fn, ms) { const t = setTimeout(fn, ms); this.timers.push(t); return t; };
  S.restPose = function () { return this.g.run ? this.g.character.condition().pose : 'body_front'; };
  S.rest = function () { this.setPose(this.restPose()); this.emote(''); };
  S.scheduleIdle = function () {
    clearTimeout(this.idleT);
    const cfg = SRS.CONFIG.ui;
    this.idleT = setTimeout(() => this.doIdle(), cfg.idleMinMs + Math.random() * (cfg.idleMaxMs - cfg.idleMinMs));
  };
  S.doIdle = function () {
    if (!this.g.run || this.busy || this.ui.modalOpen() || document.hidden) { this.scheduleIdle(); return; }
    const b = this.g.character.idle();
    const reduce = this.ui.reduced(), J = this.ui.juice;
    const done = (ms) => this.later(() => { this.rest(); this.scheduleIdle(); }, ms);
    if (b.line) this.say(b.line.text, b.line.face);
    switch (b.kind) {
      case 'walk': if (reduce) { done(10); break; } this.walkTo(15 + Math.random() * 70, () => { J.squash(this.sq, 'land'); this.rest(); this.scheduleIdle(); }); break;
      case 'turn': this.setPose('body_back'); J.squash(this.sq, 'pop'); done(1800); break;
      case 'look': this.setPose(Math.random() < 0.5 ? 'body_34' : 'body_side', this.x < 50); done(2200); break;
      case 'sit': this.setPose('pose_sit'); J.squash(this.sq, 'land'); this.emote('…'); done(4200); break;
      case 'collapse': this.setPose('act_collapse'); J.squash(this.sq, 'land'); this.emote('z'); J.burst('zzz', ...this.pt('head'), 3); done(4500); break;
      case 'read': this.setPose('pose_book'); J.burst('glyph', ...this.pt('chest'), 2, { spread: 0.4 }); done(4000); break;
      case 'arms': this.setPose('pose_arms'); J.squash(this.sq, 'pop'); done(3000); break;
      case 'back': this.setPose('body_back'); this.emote('…'); done(3000); break;
      case 'pocket': this.setPose('pose_pocket'); done(3000); break;
      case 'pray': this.setPose('act_pray2'); J.burst('spirit', ...this.pt('chest'), 3, { spread: 0.4 }); done(2800); break;
      case 'confused': this.setPose('body_34'); this.emote('?'); J.squash(this.sq, 'wobble'); done(2400); break;
      case 'flex': this.setPose('act_surprise'); this.emote('!'); J.squash(this.sq, 'hop'); J.burst('sweat', ...this.pt('head'), 2); done(1600); break;
      case 'heart': this.setPose('body_front'); this.emote('♥'); J.squash(this.sq, 'hop'); J.burst('heart', ...this.pt('head'), 3); done(2200); break;
      default: done(1000);
    }
  };
  S.pt = function (where) { const p = this.ui.juice.actorPoint(where === 'chest' ? undefined : where); return [p.x, p.y]; };
  S.walkTo = function (tx, cb) {
    const frames = ['walk_1', 'walk_2', 'walk_3', 'walk_4'];
    const dir = tx < this.x ? -1 : 1;
    let f = 0;
    clearInterval(this.walkInt);
    this.walkInt = setInterval(() => {
      this.setPose(frames[f++ % 4], dir > 0);
      if (f % 2 === 0) { const p = this.ui.juice.actorPoint('feet'); this.ui.juice.burst('dust', p.x, p.y, 1, { spread: 0.3 }); }
      this.x += dir * 0.9;
      this.placeActor();
      if ((dir < 0 && this.x <= tx) || (dir > 0 && this.x >= tx)) { clearInterval(this.walkInt); cb && cb(); }
    }, 130);
  };
  S.emote = function (s) {
    const map = { '♥': 'emo_heart', '?': 'emo_q', '!': 'emo_ex', '…': 'emo_dots', z: 'emo_z' }[s];
    this.emoteEl.innerHTML = map ? `<img src="${SRS.PixelArt.url(map, 4)}" alt="">` : '';
    this.emoteEl.classList.toggle('on', !!map);
  };
  // Speech bubble. Letters animate in the character's current mood; the bubble stays up a little after the line ends.
  S.say = function (text, face, voiced) {
    if (!text) return;
    // The integrated message box under the scene carries speech (reference: classic adventure-game text window).
    if (this.ui.msgSay && document.querySelector('.msgbox')) { if (!this.ui.dialogOpen) this.ui.msgSay(text, face || this.pose, voiced); return; }
    const b = this.bubbleEl;
    const sp = face && SRS.SPRITES[face] && face.startsWith('face_') ? SRS.SPRITES[face] : null;
    b.classList.toggle('has-face', !!sp);
    if (sp) this.bubbleImg.src = sp.src;
    b.style.left = SRS.U.clamp(this.x, 24, 76) + '%';
    clearTimeout(this.bubbleT);
    b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
    const emo = SRS.TextFX.emotionOf(face || this.pose);
    b.dataset.emo = emo;
    SRS.TextFX.play(this.bubbleText, text, {
      emotion: emo, mute: !voiced, delay: 120,
      onDone: () => { this.bubbleT = setTimeout(() => b.classList.remove('on'), SRS.CONFIG.ui.bubbleMs + text.length * 18); },
    });
    if (!voiced) this.ui.audio.sfx('blip');
  };
  // Floating text above the actor (used when there is no fly target, e.g. Energy on phones)
  S.float = function (text, cls) {
    const d = document.createElement('div');
    d.className = 'float ' + (cls || '');
    d.textContent = text;
    d.style.left = (this.x + (Math.random() * 14 - 7)) + '%';
    const n = this.floatsEl.childElementCount;
    d.style.animationDelay = n * 0.18 + 's';
    d.style.bottom = `calc(62% + ${(n % 4) * 30}px)`;
    this.floatsEl.appendChild(d);
    setTimeout(() => d.remove(), 2200 + n * 180);
  };
  // Activity cutscene with its own motion, particles and sound. Resolves when finished (or skipped).
  S.cutscene = function (action) {
    return new Promise((resolve) => {
      const J = this.ui.juice, A = this.ui.audio;
      if (this.ui.reduced() || this.g.sys.settings.fast) { resolve(); return; }
      this.busy = true;
      this.clearTimers();
      const cfg = {
        exercise: { pose: 'act_run', cls: 'run', label: 'Exercise', bg: 'room', frames: null },
        read: { pose: 'pose_book', cls: 'read', label: 'Reading', bg: 'room' },
        town: { pose: 'walk_2', cls: 'walk', label: 'Visiting town', bg: 'town', frames: ['walk_1', 'walk_2', 'walk_3', 'walk_4'] },
        help: { pose: 'act_pray2', cls: 'help', label: 'Helping villagers', bg: 'town' },
        sleep: { pose: 'act_collapse', cls: 'sleep', label: 'Sleeping', bg: 'night' },
      }[action];
      const cv = document.createElement('canvas');
      cv.width = 400; cv.height = 110;
      const ctx = cv.getContext('2d');
      // Paint double width so the background can scroll (parallax) during movement scenes
      const paint = (x) => { ctx.save(); ctx.translate(x, 0); if (cfg.bg === 'town') Painter.town(ctx, 200, 110); else if (cfg.bg === 'night') Painter.night(ctx, 200, 110); else Painter.room(ctx, 200, 110, this.period()); ctx.restore(); };
      paint(0); paint(200);
      this.cutEl.innerHTML = `<div class="cut-bg ${cfg.cls}" style="background-image:url(${cv.toDataURL()})"></div><div class="cut-fx ${cfg.cls}"></div><img class="cut-actor ${cfg.cls}" src="${SRS.SPRITES[cfg.pose].src}" alt=""><div class="cut-label"><b>${cfg.label}</b><i></i></div>`;
      this.cutEl.classList.add('on');
      const actorImg = this.cutEl.querySelector('.cut-actor');
      const rect = () => actorImg.getBoundingClientRect();
      const stops = [];
      let fi = 0, wi = null;
      if (cfg.frames) wi = setInterval(() => { actorImg.src = SRS.SPRITES[cfg.frames[fi++ % 4]].src; }, 130);
      // per-action particles and sounds
      const at = (fx, fy) => { const r = rect(); return [r.left + r.width * fx, r.top + r.height * fy]; };
      if (action === 'exercise') {
        stops.push(J.emit(() => { J.burst('speed', ...at(0.5, 0.2 + Math.random() * 0.6), 1); }, 0.06, 1.4));
        stops.push(J.emit(() => { J.burst('dust', ...at(0.3, 0.97), 2, { spread: 0.5 }); A.sfx('step'); }, 0.18, 1.4));
        setTimeout(() => J.burst('sweat', ...at(0.6, 0.1), 3), 700);
      } else if (action === 'read') {
        stops.push(J.emit(() => { J.burst('glyph', ...at(0.5, 0.4), 1, { spread: 0.5 }); }, 0.22, 1.4));
        stops.push(J.emit(() => A.sfx('page'), 0.45, 1.4));
        setTimeout(() => J.burst('sparkle', ...at(0.5, 0.15), 6), 1000);
      } else if (action === 'town') {
        stops.push(J.emit(() => { J.burst('petal', ...at(1.6, -0.2), 1); A.sfx('step'); }, 0.26, 1.4));
        setTimeout(() => A.sfx('bell'), 300);
      } else if (action === 'help') {
        stops.push(J.emit(() => J.burst('heart', ...at(0.5, 0.15), 1, { spread: 0.5 }), 0.25, 1.4));
        setTimeout(() => { J.burst('coin', ...at(0.8, 0.4), 4); A.sfx('coin'); }, 900);
      } else if (action === 'sleep') {
        stops.push(J.emit(() => J.burst('zzz', ...at(0.6, 0.2), 1), 0.4, 1.4));
        A.sfx('sleep');
      }
      let finished = false;
      const end = () => {
        if (finished) return; finished = true;
        clearInterval(wi); stops.forEach((f) => f());
        this.cutEl.classList.remove('on');
        this.cutEl.onclick = null;
        setTimeout(() => { this.cutEl.innerHTML = ''; }, 250);
        this.busy = false;
        resolve();
      };
      this.cutEl.onclick = end;
      setTimeout(end, 1500);
    });
  };
  S.periodCard = function (title, sub) {
    const c = this.cardEl;
    c.innerHTML = `<b>${SRS.U.esc(title)}</b><span>${SRS.U.esc(sub || '')}</span>`;
    c.classList.remove('on'); void c.offsetWidth; c.classList.add('on');
  };
  // New day: a quick curtain with a tear-off calendar page.
  S.dayCurtain = function (day, sub) {
    const c = this.curtainEl;
    if (this.ui.reduced()) { this.periodCard(`Day ${day}`, sub); return; }
    c.innerHTML = `<div class="cal"><i>DAY</i><b>${day}</b><small>of 100</small></div><span>${SRS.U.esc(sub || '')}</span>`;
    c.classList.remove('on'); void c.offsetWidth; c.classList.add('on');
    this.ui.audio.sfx('chime');
  };
  S.react = function (pose, ms, squash) {
    this.clearTimers();
    this.setPose(pose);
    this.ui.juice.squash(this.sq, squash || 'pop');
    this.later(() => { this.rest(); this.scheduleIdle(); }, ms || 2200);
  };

  SRS.Scene = Scene;
  SRS.Painter = Painter;
})(typeof window !== 'undefined' ? window : globalThis);
