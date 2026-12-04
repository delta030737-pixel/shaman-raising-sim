/* Scene renderer: pixel-art room / town / night backgrounds on canvas, decorations, and the animated Mini Shaman actor. */
(function (root) {
  const SRS = (root.SRS = root.SRS || {});

  const SKY = {
    morning: { wall: ['#d9a877', '#c99766', '#b98757'], sky: ['#a9dcf5', '#c8ebfa'], light: 'rgba(255,240,200,0.10)', floor: ['#8a5a36', '#7b4e2e'] },
    afternoon: { wall: ['#d49a63', '#c48a55', '#b27a48'], sky: ['#f6c27a', '#f9dca5'], light: 'rgba(255,190,120,0.14)', floor: ['#865332', '#77482a'] },
    evening: { wall: ['#6e4d6a', '#634560', '#563b55'], sky: ['#241f48', '#3a2f63'], light: 'rgba(20,10,50,0.28)', floor: ['#4f3546', '#452e3e'] },
  };

  function px(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }

  const Painter = {
    // Cosy lived-in room: framed teak walls, beam with string lights, curtained window, pendant lamp,
    // dresser with lamp, futon, low tea table with cushions and a woven rug. Layout anchors to the floor
    // line so it holds up at any aspect ratio. Decoration slots sit in the gaps between built-in furniture.
    room(ctx, W, H, period) {
      const eve = period === 'evening', aft = period === 'afternoon';
      const floorY = Math.round(H * 0.64);
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const WALL = eve ? ['#8a5a44', '#7f523e', '#744a38'] : aft ? ['#d29a62', '#c78f58', '#bb844f'] : ['#dcac78', '#d1a06d', '#c59462'];
      const PANEL = eve ? '#6a432f' : aft ? '#ad7646' : '#b9844f';
      const DARK = '#3b2518', MID = '#5a3a24';

      // ---- wall: vertical teak planks with grain
      for (let x = 0; x < W; x += 6) {
        px(ctx, x, 0, 6, floorY, WALL[(x / 6) % 3]);
        px(ctx, x, 0, 1, floorY, 'rgba(0,0,0,0.10)');
        for (let k = 0; k < 3; k++) px(ctx, x + 2 + Math.floor(rnd() * 3), Math.floor(rnd() * floorY), 1, 3 + Math.floor(rnd() * 5), 'rgba(80,40,20,0.12)');
      }
      // lower wainscot with raised panels + chair rail
      const wy = Math.round(floorY - H * 0.17);
      px(ctx, 0, wy, W, floorY - wy, PANEL);
      for (let x = 4; x < W - 10; x += 24) { px(ctx, x, wy + 4, 18, floorY - wy - 8, 'rgba(0,0,0,0.12)'); px(ctx, x + 1, wy + 5, 16, 1, 'rgba(255,230,190,0.18)'); }
      px(ctx, 0, wy - 2, W, 3, MID); px(ctx, 0, wy - 2, W, 1, 'rgba(255,230,190,0.25)');
      // ceiling beam + rafters
      px(ctx, 0, 0, W, 7, '#4a2f20'); px(ctx, 0, 7, W, 1, 'rgba(0,0,0,0.3)'); px(ctx, 0, 1, W, 1, 'rgba(255,220,180,0.15)');
      for (let x = 10; x < W; x += 38) px(ctx, x, 0, 4, 10, DARK);

      // ---- window with curtains (centre-right)
      const wx = Math.round(W * 0.55), wyy = Math.round(H * 0.11), ww = Math.round(W * 0.18), wh = Math.round(H * 0.27);
      px(ctx, wx - 4, wyy - 4, ww + 8, wh + 8, DARK);
      const sky = SKY[period] ? SKY[period].sky : SKY.morning.sky;
      for (let y = 0; y < wh; y++) px(ctx, wx, wyy + y, ww, 1, y < wh * 0.55 ? sky[0] : sky[1]);
      // view: distant trees and a neighbour's roof
      const hz = wyy + Math.round(wh * 0.7);
      for (let x = 0; x < ww; x += 2) { const h = 4 + Math.round(Math.sin((x + 3) / 4) * 2 + Math.sin(x / 1.7)); px(ctx, wx + x, hz - h, 2, h + 2, eve ? '#1b2a33' : aft ? '#7c8f4a' : '#6fa86a'); }
      px(ctx, wx + ww * 0.15, hz - 2, ww * 0.35, wyy + wh - hz + 2, eve ? '#2a2a3a' : '#c8a27a');
      for (let i = 0; i < 6; i++) px(ctx, wx + ww * 0.12 + i, hz - 2 - i, ww * 0.41 - i * 2, 1, eve ? '#3a2030' : '#b5523f');
      if (period === 'morning') { px(ctx, wx + ww * 0.7, wyy + 4, 5, 5, '#fff3b0'); px(ctx, wx + 3, wyy + wh * 0.3, 10, 2, '#fff'); px(ctx, wx + 5, wyy + wh * 0.3 - 2, 5, 2, '#fff'); }
      if (aft) px(ctx, wx + ww * 0.72, wyy + wh * 0.45, 6, 6, '#ff9e4a');
      if (eve) { px(ctx, wx + ww * 0.72, wyy + 4, 5, 5, '#f4efd2'); px(ctx, wx + ww * 0.72 + 2, wyy + 4, 3, 3, sky[0]); [[0.15, 0.2], [0.4, 0.1], [0.55, 0.35], [0.88, 0.5], [0.25, 0.45]].forEach(([a, b]) => px(ctx, wx + ww * a, wyy + wh * b, 1, 1, '#fff')); if (true) px(ctx, wx + ww * 0.22, hz + 1, 2, 2, '#ffd27a'); }
      px(ctx, wx + ww / 2 - 1, wyy, 2, wh, DARK); px(ctx, wx, wyy + Math.round(wh * 0.45), ww, 2, DARK);
      px(ctx, wx - 7, wyy + wh + 4, ww + 14, 3, MID); px(ctx, wx - 7, wyy + wh + 4, ww + 14, 1, 'rgba(255,230,190,0.3)');
      // curtain rod + gathered curtains with tie-backs
      const CUR = eve ? ['#a8763a', '#8e622f'] : ['#f2cf7a', '#dfb45c'];
      px(ctx, wx - 12, wyy - 7, ww + 24, 2, DARK); px(ctx, wx - 13, wyy - 8, 3, 4, '#c99a2e'); px(ctx, wx + ww + 10, wyy - 8, 3, 4, '#c99a2e');
      [[wx - 11, 1], [wx + ww + 2, -1]].forEach(([cx, d]) => {
        for (let y = 0; y < wh + 10; y++) {
          const pinch = y > wh * 0.55 && y < wh * 0.65 ? 3 : y > wh * 0.65 ? Math.min(6, 3 + (y - wh * 0.65) / 4) : Math.max(4, 9 - y / 6);
          const w = Math.round(pinch);
          const x0 = d > 0 ? cx : cx + 9 - w;
          px(ctx, x0, wyy - 5 + y, w, 1, CUR[(y >> 2) % 2 ? 0 : 1]);
          px(ctx, d > 0 ? x0 + w - 1 : x0, wyy - 5 + y, 1, 1, 'rgba(0,0,0,0.12)');
        }
        px(ctx, d > 0 ? cx - 1 : cx + 5, wyy - 5 + Math.round(wh * 0.58), 5, 2, '#c8423a');
      });

      // ---- small framed paper talisman + wall calendar between shelf and window
      px(ctx, W * 0.465, H * 0.27, 7, 10, DARK); px(ctx, W * 0.465 + 1, H * 0.27 + 1, 5, 8, '#efe0b8'); px(ctx, W * 0.465 + 3, H * 0.27 + 2, 1, 6, '#c8423a');

      // ---- pendant lamp (hangs between shelf and window)
      const lx = Math.round(W * 0.47), ly = Math.round(H * 0.17);
      px(ctx, lx, 7, 1, ly - 7, '#2a1a12');
      px(ctx, lx - 5, ly, 11, 2, '#c8423a'); px(ctx, lx - 6, ly + 2, 13, 3, '#b5352f'); px(ctx, lx - 6, ly + 4, 13, 1, '#8a2a2a');
      px(ctx, lx - 1, ly + 5, 3, 2, eve ? '#fff2c0' : '#f2e2b0');

      // ---- shelf with built-in books in the gap between its two decoration spots
      const sy = Math.round(H * 0.44);
      px(ctx, W * 0.19, sy, W * 0.27, 3, MID); px(ctx, W * 0.19, sy, W * 0.27, 1, 'rgba(255,230,190,0.3)'); px(ctx, W * 0.19, sy + 3, W * 0.27, 1, 'rgba(0,0,0,0.25)');
      px(ctx, W * 0.21, sy + 3, 2, 5, '#4a2f20'); px(ctx, W * 0.43, sy + 3, 2, 5, '#4a2f20');
      const books = ['#c8423a', '#3f8f8a', '#f2c84b', '#5b3f8f', '#8a5a36'];
      let bx = Math.round(W * 0.295);
      books.forEach((c, i) => { const h = 7 + (i % 3) * 2; px(ctx, bx, sy - h, 2, h, c); px(ctx, bx, sy - h + 1, 2, 1, 'rgba(255,255,255,0.25)'); bx += 2; });
      px(ctx, bx, sy - 7, 2, 7, '#3f8f8a'); px(ctx, bx + 2, sy - 6, 3, 6, '#efe0b8'); // leaning book + paper
      // tiny jar at the left end
      px(ctx, W * 0.195, sy - 4, 3, 4, '#a8d68a'); px(ctx, W * 0.195, sy - 5, 3, 1, '#5a3a24');

      // ---- string lights along the beam
      for (let x = 6, i = 0; x < W; x += 9, i++) {
        const y = 9 + Math.round(Math.sin(x / 9) * 1.5) + 1;
        px(ctx, x, y - 1, 9, 1, 'rgba(40,25,15,0.55)');
        const col = ['#ffd27a', '#ff9e7a', '#fff2c0', '#ffb3c6'][i % 4];
        px(ctx, x + 4, y, 2, 2, eve ? col : 'rgba(255,240,210,0.55)');
      }

      // ---- baseboard + polished floor boards
      px(ctx, 0, floorY - 3, W, 3, DARK);
      const FL = eve ? ['#5e3d2b', '#553626'] : aft ? ['#9a6238', '#8e5932'] : ['#9a643a', '#8d5a33'];
      for (let y = floorY; y < H; y += 5) {
        const row = (y - floorY) / 5;
        px(ctx, 0, y, W, 5, FL[row % 2]);
        px(ctx, 0, y, W, 1, 'rgba(0,0,0,0.16)');
        px(ctx, 0, y + 1, W, 1, 'rgba(255,230,190,0.06)');
        for (let x = (row * 17) % 31; x < W; x += 31) px(ctx, x, y, 1, 5, 'rgba(0,0,0,0.16)');
      }

      // ---- dresser (left, below the left wall spot) with lamp, cactus and books on top
      const dx = Math.round(W * 0.025), dw = Math.round(W * 0.15), dh = Math.round(Math.min(H * 0.17, 26)), dy = floorY + 2 - dh;
      px(ctx, dx + 2, floorY, dw, 2, 'rgba(0,0,0,0.25)');
      px(ctx, dx, dy, dw, dh, '#7a4c2c'); px(ctx, dx - 1, dy - 2, dw + 2, 3, '#5a3a24'); px(ctx, dx - 1, dy - 2, dw + 2, 1, 'rgba(255,230,190,0.3)');
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([c, r]) => {
        const cx = dx + 2 + c * Math.floor((dw - 4) / 2), cy = dy + 3 + r * Math.floor((dh - 5) / 2), cw = Math.floor((dw - 6) / 2), ch = Math.floor((dh - 7) / 2);
        px(ctx, cx, cy, cw, ch, '#8a5a36'); px(ctx, cx, cy, cw, 1, 'rgba(255,230,190,0.2)'); px(ctx, cx + cw / 2 - 1, cy + ch / 2, 2, 1, '#e2b04a');
      });
      const tlx = dx + 4; // table lamp
      px(ctx, tlx + 2, dy - 8, 1, 6, '#3b2518'); px(ctx, tlx, dy - 3, 5, 1, '#3b2518');
      px(ctx, tlx - 2, dy - 13, 9, 2, '#f4e3bb'); px(ctx, tlx - 3, dy - 11, 11, 3, eve ? '#ffe7a8' : '#efd9a8');
      px(ctx, dx + dw - 6, dy - 5, 4, 3, '#b5523f'); px(ctx, dx + dw - 5, dy - 9, 2, 4, '#5fa055'); px(ctx, dx + dw - 6, dy - 7, 1, 2, '#5fa055'); // cactus
      px(ctx, dx + dw - 13, dy - 3, 6, 1, '#3f8f8a'); px(ctx, dx + dw - 12, dy - 4, 5, 1, '#c8423a'); // books

      // ---- futon (right, under the right wall spot): thick mattress, draped quilt, plump pillow
      const fx = Math.round(W * 0.73), fw = W - fx - 2, fy = floorY + 2, mh = 10;
      px(ctx, fx + 2, fy + mh, fw, 2, 'rgba(0,0,0,0.28)');
      px(ctx, fx + 1, fy, fw - 2, mh, '#efe6d2'); px(ctx, fx, fy + 1, fw, mh - 2, '#efe6d2');
      px(ctx, fx, fy + mh - 3, fw, 2, '#d6c8aa'); px(ctx, fx + 1, fy, fw - 2, 1, '#fffaf0');
      for (let x = fx + 3; x < fx + fw - 2; x += 6) px(ctx, x, fy + mh - 3, 1, 2, 'rgba(120,90,60,0.25)'); // tufting
      // pillow at the far end
      const pw = 13, pX = fx + fw - pw - 2;
      px(ctx, pX + 1, fy - 4, pw - 2, 7, '#fffaf0'); px(ctx, pX, fy - 3, pw, 5, '#fffaf0');
      px(ctx, pX + 2, fy, pw - 4, 1, 'rgba(0,0,0,0.12)'); px(ctx, pX + 3, fy - 3, 4, 1, '#ffffff');
      // quilt: teal with a checked pattern, folded back at the top, hanging over the front edge
      const qx = fx + 1, qw = Math.round(fw * 0.66);
      px(ctx, qx, fy - 1, qw, mh - 1, '#3f8f8a');
      for (let x = 1; x < qw - 1; x += 4) for (let y = 1; y < mh - 1; y += 3) px(ctx, qx + x, fy - 1 + y, 2, 1, '#2f6f73');
      px(ctx, qx + qw - 5, fy - 2, 5, mh, '#5fb0aa'); px(ctx, qx + qw - 5, fy - 2, 1, mh, '#2f6f73'); // folded corner
      px(ctx, qx, fy - 1, qw - 5, 1, '#6cc0b9');
      px(ctx, qx, fy + mh - 2, qw, 3, '#2f6f73'); px(ctx, qx, fy + mh - 2, qw, 1, '#c8423a'); // hangs over the edge
      // a little ghost plushie keeping the pillow company
      px(ctx, pX - 6, fy - 5, 5, 6, '#f4efe6'); px(ctx, pX - 5, fy - 6, 3, 1, '#f4efe6'); px(ctx, pX - 5, fy - 3, 1, 1, '#1f1a24'); px(ctx, pX - 3, fy - 3, 1, 1, '#1f1a24');

      // ---- woven rug in the centre
      const rx = Math.round(W * 0.27), ry = Math.round(floorY + (H - floorY) * 0.38), rw = Math.round(W * 0.46), rh = Math.round((H - floorY) * 0.5);
      px(ctx, rx, ry, rw, rh, '#c99a5a');
      px(ctx, rx + 2, ry + 2, rw - 4, rh - 4, '#d9b46f');
      for (let x = 4; x < rw - 4; x += 4) for (let y = 4; y < rh - 4; y += 4) if (((x + y) / 4) % 2 === 0) px(ctx, rx + x, ry + y, 2, 2, '#c48e4e');
      px(ctx, rx + 3, ry + 3, rw - 6, 1, '#c8423a'); px(ctx, rx + 3, ry + rh - 4, rw - 6, 1, '#c8423a');
      px(ctx, rx + 3, ry + 5, rw - 6, 1, '#2f6f73'); px(ctx, rx + 3, ry + rh - 6, rw - 6, 1, '#2f6f73');
      for (let x = rx + 1; x < rx + rw; x += 3) { px(ctx, x, ry - 1, 1, 1, '#e8d3a8'); px(ctx, x, ry + rh, 1, 1, '#e8d3a8'); }

      // ---- low tea table on the rug with a pot, two cups and a plate of mango
      const tx = Math.round(W * 0.33), tw = Math.round(W * 0.19), ty = Math.round(ry + rh * 0.08);
      px(ctx, tx + 2, ty + 7, tw, 2, 'rgba(0,0,0,0.25)');
      px(ctx, tx, ty, tw, 4, '#6b4128'); px(ctx, tx, ty, tw, 1, 'rgba(255,230,190,0.35)'); px(ctx, tx, ty + 4, tw, 1, '#4a2f20');
      px(ctx, tx + 2, ty + 5, 2, 4, '#4a2f20'); px(ctx, tx + tw - 4, ty + 5, 2, 4, '#4a2f20');
      px(ctx, tx + 4, ty - 5, 6, 5, '#e8efe6'); px(ctx, tx + 5, ty - 6, 4, 1, '#c8d6cc'); px(ctx, tx + 10, ty - 4, 2, 1, '#e8efe6'); px(ctx, tx + 6, ty - 7, 2, 1, '#9fb5a8'); // teapot
      px(ctx, tx + 14, ty - 2, 3, 2, '#e8efe6'); px(ctx, tx + 19, ty - 2, 3, 2, '#e8efe6'); // cups
      px(ctx, tx + tw - 10, ty - 1, 7, 1, '#fff8ea'); px(ctx, tx + tw - 9, ty - 2, 2, 1, '#f7b538'); px(ctx, tx + tw - 6, ty - 2, 2, 1, '#f7b538');
      if (eve) { px(ctx, tx + 7, ty - 10, 1, 2, 'rgba(255,255,255,0.4)'); px(ctx, tx + 8, ty - 13, 1, 2, 'rgba(255,255,255,0.3)'); }
      else { px(ctx, tx + 7, ty - 10, 1, 2, 'rgba(255,255,255,0.5)'); px(ctx, tx + 6, ty - 13, 1, 2, 'rgba(255,255,255,0.35)'); }
      // floor cushions either side of the table
      [[tx - 13, '#c8423a', '#f2c84b'], [tx + tw + 3, '#5b3f8f', '#f2c84b']].forEach(([cx, c1, c2]) => {
        px(ctx, cx + 1, ty + 8, 10, 2, 'rgba(0,0,0,0.2)');
        px(ctx, cx, ty + 3, 10, 6, c1); px(ctx, cx, ty + 3, 10, 1, 'rgba(255,255,255,0.25)');
        px(ctx, cx + 4, ty + 5, 2, 2, c2);
      });

      // ---- light
      if (!eve) {
        // sun beam through the window onto the floor
        ctx.fillStyle = aft ? 'rgba(255,190,110,0.16)' : 'rgba(255,244,210,0.16)';
        const sh = aft ? 30 : 14;
        ctx.beginPath(); ctx.moveTo(wx, wyy + wh); ctx.lineTo(wx + ww, wyy + wh); ctx.lineTo(wx + ww + sh + 10, H); ctx.lineTo(wx + sh - 10, H); ctx.fill();
        ctx.fillStyle = aft ? 'rgba(255,150,70,0.10)' : 'rgba(255,240,200,0.06)'; ctx.fillRect(0, 0, W, H);
      } else {
        // night: cool shade overall, then warm pools of lamp light
        ctx.fillStyle = 'rgba(30,20,60,0.30)'; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const glow = (x, y, r, a) => { const g = ctx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(255,170,80,${a})`); g.addColorStop(0.5, `rgba(255,140,60,${a * 0.35})`); g.addColorStop(1, 'rgba(255,140,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
        glow(lx, ly + 8, W * 0.42, 0.42);            // pendant lamp
        glow(tlx + 2, dy - 9, W * 0.2, 0.5);         // dresser lamp
        glow(W * 0.45, ry + rh / 2, W * 0.32, 0.16);  // warm pool on the rug
        for (let x = 6; x < W; x += 9) glow(x + 5, 10, 5, 0.35); // string lights
        ctx.restore();
        // a cone of lamplight under the pendant
        ctx.fillStyle = 'rgba(255,214,140,0.10)'; ctx.beginPath(); ctx.moveTo(lx - 6, ly + 5); ctx.lineTo(lx + 7, ly + 5); ctx.lineTo(lx + 40, floorY + 10); ctx.lineTo(lx - 39, floorY + 10); ctx.fill();
        px(ctx, lx - 1, ly + 5, 3, 2, '#fff6d0');
        px(ctx, tlx - 3, dy - 11, 11, 3, '#ffe7a8');
      }
    },
    town(ctx, W, H) {
      for (let y = 0; y < H * 0.6; y++) px(ctx, 0, y, W, 1, y < H * 0.3 ? '#9fd6f2' : '#c4e7f7');
      px(ctx, W * 0.8, H * 0.08, 8, 8, '#fff2a8');
      // distant hills
      for (let x = 0; x < W; x += 2) { const h = 10 + Math.sin(x / 13) * 4 + Math.sin(x / 5) * 1.5; px(ctx, x, H * 0.48 - h, 2, h + 2, '#7fb27a'); }
      // houses with pointed Thai-style roofs
      const hs = [[0.03, 0.2, '#c8423a'], [0.26, 0.17, '#8a5a36'], [0.47, 0.22, '#c8423a'], [0.73, 0.19, '#5a7a3a']];
      hs.forEach(([x, w, roof]) => {
        const hx = W * x, hw = W * w, hy = H * 0.36, hh = H * 0.24;
        px(ctx, hx, hy, hw, hh, '#e8d3a8'); px(ctx, hx, hy, hw, 1, 'rgba(0,0,0,0.2)');
        for (let i = 0; i < 12; i++) px(ctx, hx - 3 + i * 0.6, hy - i, hw + 6 - i * 1.2, 1, roof);
        px(ctx, hx + hw / 2 - 1, hy - 16, 2, 5, roof);
        px(ctx, hx + hw * 0.2, hy + hh * 0.35, hw * 0.18, hh * 0.3, '#3b2518');
        px(ctx, hx + hw * 0.6, hy + hh * 0.45, hw * 0.2, hh * 0.55, '#5a3a24');
      });
      // market awnings
      [[0.1, '#c8423a'], [0.42, '#f2c84b'], [0.7, '#3f8f8a']].forEach(([x, c]) => {
        const ax = W * x, aw = W * 0.18, ay = H * 0.6;
        for (let i = 0; i < aw; i += 6) px(ctx, ax + i, ay, 3, 6, c), px(ctx, ax + i + 3, ay, 3, 6, '#f4efe6');
        px(ctx, ax, ay + 6, 2, 14, '#5a3a24'); px(ctx, ax + aw - 2, ay + 6, 2, 14, '#5a3a24');
        px(ctx, ax, ay + 16, aw, 4, '#8a5a36');
        for (let i = 4; i < aw - 4; i += 5) px(ctx, ax + i, ay + 13, 3, 3, ['#f7b538', '#5fa055', '#c8423a'][(i / 5) % 3 | 0]);
      });
      // road
      px(ctx, 0, H * 0.68, W, H * 0.32, '#cdb88a');
      for (let x = 0; x < W; x += 9) px(ctx, x, H * 0.68 + ((x * 7) % 11), 3, 1, '#b39d6c');
      px(ctx, 0, H * 0.68, W, 1, '#a8905e');
    },
    night(ctx, W, H) {
      for (let y = 0; y < H; y++) px(ctx, 0, y, W, 1, y < H * 0.5 ? '#1c1838' : '#262049');
      // pixel moon with a soft halo and a few craters
      { const mx = Math.round(W * 0.78), my = Math.round(H * 0.16), R = 7;
        ctx.fillStyle = 'rgba(244,239,210,0.10)'; ctx.beginPath(); ctx.arc(mx, my, R + 5, 0, Math.PI * 2); ctx.fill();
        for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R) px(ctx, mx + x, my + y, 1, 1, x * x + y * y > (R - 1.5) * (R - 1.5) ? '#d9d2b0' : '#f4efd2');
        px(ctx, mx - 3, my - 2, 2, 2, '#ddd5b2'); px(ctx, mx + 2, my + 2, 3, 2, '#ddd5b2'); px(ctx, mx + 1, my - 4, 1, 1, '#ddd5b2'); }
      for (let i = 0; i < 40; i++) px(ctx, (i * 53) % W, (i * 29) % (H * 0.55), 1, 1, i % 3 ? '#8f88c0' : '#ffffff');
      for (let x = 0; x < W; x += 2) { const h = 14 + Math.sin(x / 9) * 6 + Math.sin(x / 3.3) * 2; px(ctx, x, H * 0.66 - h, 2, h + 1, '#141029'); }
      px(ctx, 0, H * 0.66, W, H * 0.34, '#1a2a3a');
      for (let y = H * 0.7; y < H; y += 4) px(ctx, (y * 13) % W, y, 18, 1, 'rgba(244,239,210,0.18)');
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
