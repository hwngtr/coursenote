/* Style lab renderers. Twenty principles, one palette, no dependencies. */
(() => {
  const C = {
    ink: '#e9e3d5',
    muted: 'rgba(233,227,213,0.56)',
    dim: 'rgba(233,227,213,0.30)',
    accent: '#e8a33d',
    accentSoft: 'rgba(232,163,61,0.28)',
    rule: 'rgba(232,222,200,0.12)',
    ruleStrong: 'rgba(232,222,200,0.26)',
    glass: '#0c120e',
  };
  const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, 'Andale Mono', monospace";
  const SERIF = "'Iowan Old Style', Palatino, Georgia, serif";

  const rng = (seed) => {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  const text = (ctx, str, x, y, o = {}) => {
    ctx.save();
    const size = o.size || 9;
    ctx.font = `${o.weight || 400} ${size}px ${o.font || MONO}`;
    ctx.fillStyle = o.color || C.muted;
    ctx.textAlign = o.align || 'left';
    ctx.textBaseline = o.baseline || 'alphabetic';
    if (o.spacing && 'letterSpacing' in ctx) ctx.letterSpacing = `${o.spacing}em`;
    ctx.fillText(str, x, y);
    ctx.restore();
  };

  const line = (ctx, x1, y1, x2, y2, color = C.rule, width = 1, dash = null) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();
  };

  const dot = (ctx, x, y, r, color) => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const P = 14; // plate padding

  /* 01 — oscilloscope trace ------------------------------------------------ */
  const oscilloscope = (ctx, w, h) => {
    const top = P + 10, bot = h - 26, left = P, right = w - P;
    const mid = (top + bot) / 2, amp = (bot - top) * 0.34;
    for (let i = 0; i <= 4; i += 1) line(ctx, left, top + ((bot - top) * i) / 4, right, top + ((bot - top) * i) / 4);
    for (let i = 0; i <= 6; i += 1) line(ctx, left + ((right - left) * i) / 6, top, left + ((right - left) * i) / 6, bot);
    const at = (t) => mid + amp * Math.exp(-t * 1.25) * Math.sin(t * 21);
    const path = () => {
      ctx.beginPath();
      for (let i = 0; i <= 160; i += 1) {
        const t = i / 160, x = left + (right - left) * t;
        if (i === 0) ctx.moveTo(x, at(t)); else ctx.lineTo(x, at(t));
      }
    };
    ctx.save();
    ctx.strokeStyle = C.accentSoft; ctx.lineWidth = 7; ctx.filter = 'blur(4px)'; path(); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.strokeStyle = C.accent; ctx.lineWidth = 1.3; path(); ctx.stroke(); ctx.restore();
    for (const s of [-1, 1]) {
      ctx.save(); ctx.setLineDash([3, 4]); ctx.strokeStyle = C.dim; ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i <= 60; i += 1) {
        const t = i / 60, x = left + (right - left) * t, y = mid + s * amp * Math.exp(-t * 1.25);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke(); ctx.restore();
    }
    text(ctx, 'CH1  0.5 mV/div', P, 16, { size: 8, color: C.dim, spacing: 0.08 });
    text(ctx, '4.00 ms', w - P, h - 8, { size: 8, color: C.dim, align: 'right', spacing: 0.08 });
    text(ctx, 't₀', left + (right - left) * 0.62, top - 3, { size: 8, color: C.accent });
  };

  /* 02 — sietch contours --------------------------------------------------- */
  const contours = (ctx, w, h) => {
    const cx = w * 0.2, cy = h * 0.55;
    for (let k = 1; k <= 10; k += 1) {
      const isIndex = k === 7;
      ctx.save();
      ctx.strokeStyle = isIndex ? C.accent : C.ruleStrong;
      ctx.lineWidth = isIndex ? 1.2 : 1;
      ctx.beginPath();
      for (let a = 0; a <= 100; a += 1) {
        const th = (a / 100) * Math.PI * 2;
        const r = k * (Math.min(w, h) * 0.085) * (1 + 0.08 * Math.sin(3 * th) + 0.04 * Math.sin(5 * th + 1.2));
        const x = cx + Math.cos(th) * r * 1.25, y = cy + Math.sin(th) * r * 0.72;
        if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.stroke(); ctx.restore();
      if (isIndex) text(ctx, '480', cx + k * Math.min(w, h) * 0.085 * 1.1, cy - 4, { size: 8, color: C.accent });
    }
    text(ctx, 'CONTOUR 20 m', P, 16, { size: 8, color: C.dim, spacing: 0.1 });
    text(ctx, 'N', w - P, 16, { size: 8, color: C.dim, align: 'right' });
  };

  /* 03 — sand column ------------------------------------------------------- */
  const column = (ctx, w, h) => {
    const rand = rng(7);
    const base = h - 26, top = 34, n = 14;
    const gap = 4, bw = (w - P * 2 - gap * (n - 1)) / n;
    let peak = 0;
    const vals = Array.from({ length: n }, () => 0.18 + rand() * 0.82);
    vals.forEach((v) => { peak = Math.max(peak, v); });
    vals.forEach((v, i) => {
      const bh = (base - top) * (v / peak);
      const x = P + i * (bw + gap);
      ctx.fillStyle = i === 9 ? 'rgba(232,163,61,0.55)' : 'rgba(233,227,213,0.16)';
      ctx.fillRect(x, base - bh, bw, bh);
      if (i === 9) { ctx.fillStyle = C.accent; ctx.fillRect(x, base - bh, bw, 3); }
    });
    line(ctx, P, base, w - P, base, C.ruleStrong);
    for (let i = 0; i < n; i += 3) text(ctx, String(i + 1).padStart(2, '0'), P + i * (bw + gap) + bw / 2, h - 12, { size: 8, color: C.dim, align: 'center' });
    text(ctx, '14 BINS · 09 PEAK', P, 20, { size: 8, color: C.dim, spacing: 0.1 });
  };

  /* 04 — raster line ------------------------------------------------------- */
  const raster = (ctx, w, h) => {
    const rand = rng(19);
    const top = 30, bot = h - 26, left = P, right = w - P;
    const pts = Array.from({ length: 28 }, (_, i) => 0.5 + 0.28 * Math.sin(i * 0.42) * (0.6 + rand() * 0.8) - i * 0.006);
    const y = (v) => bot - v * (bot - top);
    const x = (i) => left + (i / (pts.length - 1)) * (right - left);
    line(ctx, left, bot, right, bot, C.ruleStrong);
    line(ctx, left, top, left, bot, C.rule);
    ctx.save(); ctx.strokeStyle = C.accent; ctx.lineWidth = 2.2; ctx.beginPath();
    pts.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))));
    ctx.stroke(); ctx.restore();
    // raster mask: a line on a CRT is rows of light, not a vector
    ctx.save(); ctx.globalCompositeOperation = 'destination-out';
    for (let yy = top; yy < bot; yy += 3) ctx.fillRect(left, yy, right - left, 1.4);
    ctx.restore();
    for (let i = 0; i < pts.length; i += 4) dot(ctx, x(i), y(pts[i]), 1.6, C.muted);
    text(ctx, 'SCAN 3 px', P, 16, { size: 8, color: C.dim, spacing: 0.1 });
    text(ctx, '28 samples', w - P, h - 8, { size: 8, color: C.dim, align: 'right' });
  };

  /* 05 — terminal table ---------------------------------------------------- */
  const table = (ctx, w, h) => {
    const rows = [
      ['0', '59.2', '38.4', 'NOM'],
      ['1', '153.0', '77.4', 'OK'],
      ['2', '12.4', '03.1', 'IDLE'],
    ];
    const x0 = P, y0 = 26, cw = [26, 66, 62, 58], rh = 24;
    const totalW = cw.reduce((a, b) => a + b, 0);
    const totalH = rh * (rows.length + 1);
    const glyph = (g, x, y, color) => text(ctx, g, x, y, { size: 10, color: color || C.ruleStrong });
    // frame
    for (let i = 0; i <= cw.length; i += 1) {
      const x = x0 + cw.slice(0, i).reduce((a, b) => a + b, 0);
      line(ctx, x, y0, x, y0 + totalH, C.ruleStrong);
    }
    for (let r = 0; r <= rows.length + 1; r += 1) line(ctx, x0, y0 + r * rh, x0 + totalW, y0 + r * rh, C.ruleStrong);
    ['GPU', 'PWR', 'MEM', 'STATE'].forEach((label, i) => {
      const x = x0 + cw.slice(0, i).reduce((a, b) => a + b, 0);
      text(ctx, label, x + 7, y0 + 15, { size: 8, color: C.dim, spacing: 0.1 });
    });
    rows.forEach((row, r) => {
      row.forEach((cell, i) => {
        const x = x0 + cw.slice(0, i).reduce((a, b) => a + b, 0);
        const isNum = i > 0 && i < 3;
        text(ctx, cell, isNum ? x + cw[i] - 7 : x + 7, y0 + (r + 1) * rh + 16, {
          size: 9.5,
          align: isNum ? 'right' : 'left',
          color: r === 1 && i === 2 ? C.accent : C.muted,
        });
      });
    });
    text(ctx, 'nvitop — 12 remotes', x0, h - 8, { size: 8, color: C.dim, spacing: 0.06 });
  };

  /* 06 — telemetry rows ---------------------------------------------------- */
  const telemetry = (ctx, w, h) => {
    const rand = rng(31);
    const rows = 6, top = 24, left = P + 24, right = w - 56;
    for (let r = 0; r < rows; r += 1) {
      const y = top + r * ((h - top - 18) / rows);
      text(ctx, ['TMP', 'PWR', 'MEM', 'NET', 'CPU', 'FAN'][r], P, y + 3, { size: 8, color: C.dim });
      const pts = Array.from({ length: 26 }, () => rand());
      const yy = (v) => y + 6 - v * 12;
      ctx.save(); ctx.strokeStyle = C.ruleStrong; ctx.lineWidth = 1; ctx.beginPath();
      pts.forEach((v, i) => {
        const x = left + (i / (pts.length - 1)) * (right - left);
        if (i === 0) ctx.moveTo(x, yy(v)); else ctx.lineTo(x, yy(v));
      });
      ctx.stroke(); ctx.restore();
      dot(ctx, right, yy(pts[pts.length - 1]), 2, C.accent);
      text(ctx, (pts[pts.length - 1] * 100).toFixed(1), w - P, y + 3, { size: 8.5, color: C.muted, align: 'right' });
    }
  };

  /* 07 — radial gauge ------------------------------------------------------ */
  const gauge = (ctx, w, h) => {
    const cx = w * 0.42, cy = h * 0.56, R = Math.min(w, h) * 0.32;
    const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
    for (let i = 0; i <= 36; i += 1) {
      const a = a0 + ((a1 - a0) * i) / 36;
      const inner = i % 6 === 0 ? R * 0.78 : R * 0.86;
      line(ctx, cx + Math.cos(a) * inner, cy + Math.sin(a) * inner, cx + Math.cos(a) * R, cy + Math.sin(a) * R, i % 6 === 0 ? C.ruleStrong : C.rule);
    }
    for (const [rr, frac] of [[R * 0.62, 0.62], [R * 0.46, 0.38]]) {
      ctx.save(); ctx.strokeStyle = C.rule; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, rr, a0, a1); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.strokeStyle = rr === R * 0.62 ? C.accent : C.muted; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, rr, a0, a0 + (a1 - a0) * frac); ctx.stroke(); ctx.restore();
    }
    const na = a0 + (a1 - a0) * 0.62;
    line(ctx, cx, cy, cx + Math.cos(na) * R * 0.72, cy + Math.sin(na) * R * 0.72, C.ink, 1.2);
    dot(ctx, cx, cy, 2.5, C.ink);
    text(ctx, '0.62', cx + R + 6, cy + 4, { size: 10, color: C.ink });
    text(ctx, 'ARC A · DEGRADED', P, 16, { size: 8, color: C.dim, spacing: 0.1 });
  };

  /* 08 — ordered dither ---------------------------------------------------- */
  const dither = (ctx, w, h) => {
    const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
    const cell = 3;
    for (let y = 0; y < h; y += cell) {
      for (let x = 0; x < w; x += cell) {
        const u = x / w - 0.62, v = y / h - 0.5;
        const f = Math.max(0, 1 - Math.sqrt(u * u + v * v) * 2.1) * 0.85 + 0.12;
        const t = (bayer[(y / cell) % 4][(x / cell) % 4] + 0.5) / 16;
        if (f > t) {
          ctx.fillStyle = f > 0.72 ? C.accent : 'rgba(233,227,213,0.34)';
          ctx.fillRect(x, y, cell - 1, cell - 1);
        }
      }
    }
    text(ctx, 'BAYER 4×4', P, 16, { size: 8, color: C.dim, spacing: 0.1 });
    text(ctx, '2 levels', w - P, h - 8, { size: 8, color: C.dim, align: 'right' });
  };

  /* 09 — halftone plate ---------------------------------------------------- */
  const halftone = (ctx, w, h) => {
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-Math.PI / 12);
    const step = 9;
    for (let y = -h; y < h; y += step) {
      for (let x = -w; x < w; x += step) {
        const u = (x + w / 2) / w - 0.35, v = (y + h / 2) / h - 0.5;
        const f = Math.max(0, 1 - Math.abs(u * 2.2) - Math.abs(v * 1.6));
        const r = 0.6 + f * 3.4;
        ctx.fillStyle = f > 0.55 ? C.accent : 'rgba(233,227,213,0.4)';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
    text(ctx, 'SCREEN 15°', P, 16, { size: 8, color: C.dim, spacing: 0.1 });
  };

  /* 10 — blueprint --------------------------------------------------------- */
  const blueprint = (ctx, w, h) => {
    const x0 = 40, x1 = w - 40, y0 = 30, y1 = h - 42;
    const inner = 10;
    // bezel + inset screen + baselines
    line(ctx, x0, y0, x1, y0, C.ruleStrong); line(ctx, x1, y0, x1, y1, C.ruleStrong);
    line(ctx, x1, y1, x0, y1, C.ruleStrong); line(ctx, x0, y1, x0, y0, C.ruleStrong);
    ctx.save(); ctx.strokeStyle = C.rule; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(x0 + inner, y0 + inner, x1 - x0 - inner * 2, y1 - y0 - inner * 2, 4); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(x0 + inner * 2.2, y0 + inner * 1.8, x1 - x0 - inner * 4.4, (y1 - y0) * 0.56, 5); ctx.stroke();
    ctx.restore();
    // centrelines
    line(ctx, (x0 + x1) / 2, y0 - 6, (x0 + x1) / 2, y1 + 4, C.rule, 1, [7, 3, 2, 3]);
    line(ctx, x0 - 4, (y0 + y1) / 2, x1 + 4, (y0 + y1) / 2, C.rule, 1, [7, 3, 2, 3]);
    // keyway hatch
    ctx.save(); ctx.strokeStyle = 'rgba(233,227,213,0.18)'; ctx.lineWidth = 1;
    for (let i = 0; i < 4; i += 1) { const y = y1 - 6 - i * 4; line(ctx, x1 - 26, y, x1 - 12, y - 6, 'rgba(233,227,213,0.18)'); }
    ctx.restore();
    // dimension lines
    const dy = y1 + 16;
    line(ctx, x0, dy, x1, dy, C.accent, 1);
    line(ctx, x0, dy - 4, x0, dy + 4, C.accent); line(ctx, x1, dy - 4, x1, dy + 4, C.accent);
    text(ctx, '184', (x0 + x1) / 2, dy - 4, { size: 8, color: C.accent, align: 'center' });
    const dx = x0 - 14;
    line(ctx, dx, y0, dx, y1, C.accent, 1);
    line(ctx, dx - 4, y0, dx + 4, y0, C.accent); line(ctx, dx - 4, y1, dx + 4, y1, C.accent);
    // callouts
    for (const [cx, cy, label] of [[x0, y0, 'A'], [x1, y0, 'B'], [x0 + inner + 6, y1 - 8, 'C']]) {
      dot(ctx, cx, cy, 6, C.glass);
      ctx.save(); ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      text(ctx, label, cx, cy + 3, { size: 8, color: C.muted, align: 'center' });
    }
    text(ctx, 'BEZEL / FRONT 1:2', P, 16, { size: 8, color: C.dim, spacing: 0.1 });
  };

  /* 11 — vector field ------------------------------------------------------ */
  const field = (ctx, w, h) => {
    const cols = 9, rows = 5;
    for (let j = 0; j < rows; j += 1) {
      for (let i = 0; i < cols; i += 1) {
        const x = P + ((w - P * 2) * i) / (cols - 1);
        const y = 30 + ((h - 44) * j) / (rows - 1);
        const u = (x - w * 0.7) / w, v = (y - h * 0.5) / h;
        const ang = Math.atan2(v, u) + Math.PI / 2;
        const len = 9 + Math.min(1, Math.hypot(u, v) * 2) * 4;
        const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
        const alpha = 0.28 + Math.min(0.55, Math.hypot(u, v) * 1.2);
        line(ctx, x, y, x2, y2, `rgba(233,227,213,${alpha.toFixed(2)})`, 1);
        dot(ctx, x2, y2, 1.2, `rgba(233,227,213,${alpha.toFixed(2)})`);
      }
    }
    dot(ctx, w * 0.7, h * 0.5, 2, C.accent);
    text(ctx, '∇ × v = 1.4', P, 16, { size: 8, color: C.dim, spacing: 0.08 });
  };

  /* 12 — constellation graph ---------------------------------------------- */
  const graph = (ctx, w, h) => {
    const rand = rng(53);
    const nodes = Array.from({ length: 13 }, () => ({
      x: P + 22 + rand() * (w - P * 2 - 56),
      y: 34 + rand() * (h - 58),
    }));
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    nodes.forEach((a, i) => {
      const near = nodes.map((b, j) => ({ j, d: dist(a, b) })).filter((o) => o.j !== i).sort((p, q) => p.d - q.d).slice(0, 2);
      near.forEach(({ j }) => line(ctx, a.x, a.y, nodes[j].x, nodes[j].y, 'rgba(233,227,213,0.2)'));
    });
    nodes.forEach((n, i) => {
      const deg = nodes.filter((m, j) => j !== i && dist(n, m) < 90).length;
      dot(ctx, n.x, n.y, 2.4, i === 4 ? C.accent : C.muted);
      if (i === 4) {
        ctx.save(); ctx.strokeStyle = C.accent; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(n.x, n.y, 7, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        const lx = Math.min(w - P - 34, n.x + 9);
        text(ctx, `deg ${deg}`, lx, n.y + 3, { size: 8, color: C.accent });
      }
    });
    text(ctx, 'n = 13 · k = 2', P, 16, { size: 8, color: C.dim, spacing: 0.08 });
  };

  /* 13 — lattice heat ------------------------------------------------------ */
  const lattice = (ctx, w, h) => {
    const cols = 12, rows = 7, gap = 3;
    const cw = (w - P * 2 - gap * (cols - 1)) / cols;
    const ch = (h - 40 - gap * (rows - 1)) / rows;
    for (let j = 0; j < rows; j += 1) {
      for (let i = 0; i < cols; i += 1) {
        const v = (Math.sin(i * 0.7 + j * 0.5) + Math.cos(i * 0.28 - j * 0.9) + 2) / 4;
        const step = Math.round(v * 4) / 4;
        ctx.fillStyle = step >= 0.75 ? C.accent : `rgba(233,227,213,${(0.05 + step * 0.3).toFixed(2)})`;
        ctx.fillRect(P + i * (cw + gap), 30 + j * (ch + gap), cw, ch);
      }
    }
    text(ctx, '12 × 7 · 5 STEPS', P, 16, { size: 8, color: C.dim, spacing: 0.08 });
  };

  /* 14 — phase portrait ---------------------------------------------------- */
  const phase = (ctx, w, h) => {
    const cx = w / 2, cy = h / 2 + 4, sx = (w - P * 2) / 7.2, sy = (h - 46) / 3.4;
    const orbits = [
      [-3.0, 0], [-2.4, 0], [-1.8, 0], [-1.2, 0], [-0.7, 0], [1.1, 0], [2.2, 0],
    ];
    orbits.forEach(([x0, y0], oi) => {
      let x = x0, y = y0;
      const pts = [];
      for (let i = 0; i < 900; i += 1) {
        const dx = y, dy = -0.16 * y - Math.sin(x);
        x += dx * 0.012; y += dy * 0.012;
        pts.push([cx + x * sx, cy - y * sy]);
      }
      const accent = oi === 3;
      ctx.save();
      ctx.strokeStyle = accent ? C.accent : 'rgba(233,227,213,0.42)';
      ctx.lineWidth = accent ? 1.5 : 1;
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.stroke();
      ctx.restore();
    });
    line(ctx, P, cy, w - P, cy, C.rule);
    line(ctx, cx, 28, cx, h - 20, C.rule);
    dot(ctx, cx, cy, 1.8, C.ink);
    text(ctx, 'ẋ = y', P, 16, { size: 8, color: C.dim });
    text(ctx, 'ẏ = −0.16y − sin x', P, 27, { size: 8, color: C.dim });
  };

  /* 15 — stipple field ----------------------------------------------------- */
  const stipple = (ctx, w, h) => {
    const rand = rng(97);
    let kept = 0;
    for (let i = 0; i < 2600 && kept < 900; i += 1) {
      const x = rand() * w, y = rand() * h;
      const f = Math.exp(-(((x - w * 0.36) ** 2) / (2 * (w * 0.16) ** 2) + ((y - h * 0.48) ** 2) / (2 * (h * 0.2) ** 2)))
        + 0.7 * Math.exp(-(((x - w * 0.72) ** 2) / (2 * (w * 0.1) ** 2) + ((y - h * 0.6) ** 2) / (2 * (h * 0.14) ** 2)));
      if (rand() < f * 0.9) {
        dot(ctx, x, y, 0.9, 'rgba(233,227,213,0.5)');
        kept += 1;
        if (kept === 700) dot(ctx, x, y, 2.2, C.accent);
      }
    }
    text(ctx, `${kept} PTS · 1 / 2.4 mm`, P, 16, { size: 8, color: C.dim, spacing: 0.06 });
  };

  /* 16 — small multiples --------------------------------------------------- */
  const multiples = (ctx, w, h) => {
    const rand = rng(131);
    const cols = 4, rows = 2;
    const cw = (w - P * 2) / cols, ch = (h - 44) / rows;
    for (let j = 0; j < rows; j += 1) {
      for (let i = 0; i < cols; i += 1) {
        const x0 = P + i * cw, y0 = 30 + j * ch;
        line(ctx, x0, y0 + ch - 12, x0 + cw - 8, y0 + ch - 12, C.rule);
        const pts = Array.from({ length: 16 }, () => rand());
        const accent = i === 2 && j === 0;
        ctx.save(); ctx.strokeStyle = accent ? C.accent : 'rgba(233,227,213,0.4)'; ctx.lineWidth = 1; ctx.beginPath();
        pts.forEach((v, k) => {
          const px = x0 + 2 + (k / 15) * (cw - 14), py = y0 + ch - 18 - v * (ch - 26);
          if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        });
        ctx.stroke(); ctx.restore();
        text(ctx, String(j * cols + i + 1).padStart(2, '0'), x0 + 2, y0 + ch - 2, { size: 7.5, color: C.dim });
      }
    }
  };

  /* 17 — strata section ---------------------------------------------------- */
  const strata = (ctx, w, h) => {
    const layers = [
      { top: 0.0, fill: 'rgba(233,227,213,0.05)' },
      { top: 0.22, fill: 'rgba(233,227,213,0.09)' },
      { top: 0.4, fill: 'rgba(233,227,213,0.14)' },
      { top: 0.62, fill: 'rgba(232,163,61,0.18)' },
      { top: 0.8, fill: 'rgba(233,227,213,0.06)' },
    ];
    const top = 30, bot = h - 30, left = 42, right = w - P;
    layers.forEach((layer, i) => {
      const y = top + (bot - top) * layer.top;
      const yNext = i < layers.length - 1 ? top + (bot - top) * layers[i + 1].top : bot;
      ctx.fillStyle = layer.fill;
      ctx.fillRect(left, y, right - left, yNext - y);
      ctx.save();
      ctx.strokeStyle = i === 3 ? C.accent : C.ruleStrong;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = left; x <= right; x += 6) {
        const wob = Math.sin(x * 0.06 + i) * 2 + Math.sin(x * 0.17) * 1;
        if (x === left) ctx.moveTo(x, y + wob); else ctx.lineTo(x, y + wob);
      }
      ctx.stroke(); ctx.restore();
      text(ctx, `−${(i * 4 + 2).toString().padStart(2, '0')} m`, left - 8, y + 4, { size: 7.5, color: C.dim, align: 'right' });
    });
    line(ctx, left, top, left, bot, C.ruleStrong);
    text(ctx, 'SECTION A–A′', P, 16, { size: 8, color: C.dim, spacing: 0.1 });
  };

  /* 18 — pixel map --------------------------------------------------------- */
  const pixels = (ctx, w, h) => {
    const cols = 16, rows = 9, gap = 2;
    const cw = (w - P * 2 - gap * (cols - 1)) / cols;
    const ch = (h - 52 - gap * (rows - 1)) / rows;
    for (let j = 0; j < rows; j += 1) {
      for (let i = 0; i < cols; i += 1) {
        const v = Math.abs(Math.sin(i * 0.5 + j * 0.9) * Math.cos(i * 0.2 - j * 0.4));
        const level = Math.floor(v * 4);
        ctx.fillStyle = level === 3 ? C.accent : `rgba(233,227,213,${(0.06 + level * 0.09).toFixed(2)})`;
        ctx.fillRect(P + i * (cw + gap), 30 + j * (ch + gap), cw, ch);
      }
    }
    for (let l = 0; l < 4; l += 1) {
      ctx.fillStyle = l === 3 ? C.accent : `rgba(233,227,213,${(0.06 + l * 0.09).toFixed(2)})`;
      ctx.fillRect(P + l * 12, h - 14, 9, 7);
    }
    text(ctx, '0 → 3', P + 50, h - 7, { size: 7.5, color: C.dim });
  };

  /* 19 — reticle ----------------------------------------------------------- */
  const reticle = (ctx, w, h) => {
    const cx = w * 0.5, cy = h * 0.5, R = Math.min(w, h) * 0.36;
    for (let k = 1; k <= 3; k += 1) {
      ctx.save(); ctx.strokeStyle = k === 3 ? C.ruleStrong : C.rule; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, (R * k) / 3, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    for (let i = 0; i < 60; i += 1) {
      const a = (i / 60) * Math.PI * 2;
      const inner = i % 5 === 0 ? R * 0.86 : R * 0.93;
      line(ctx, cx + Math.cos(a) * inner, cy + Math.sin(a) * inner, cx + Math.cos(a) * R, cy + Math.sin(a) * R, i % 5 === 0 ? C.ruleStrong : C.rule);
    }
    line(ctx, cx - R * 1.12, cy, cx - 5, cy, C.rule); line(ctx, cx + 5, cy, cx + R * 1.12, cy, C.rule);
    line(ctx, cx, cy - R * 1.12, cx, cy - 5, C.rule); line(ctx, cx, cy + 5, cx, cy + R * 1.12, C.rule);
    const a = -0.7;
    line(ctx, cx, cy, cx + Math.cos(a) * R * 0.66, cy + Math.sin(a) * R * 0.66, C.accent, 1.2);
    dot(ctx, cx + Math.cos(a) * R * 0.66, cy + Math.sin(a) * R * 0.66, 2, C.accent);
    text(ctx, '142°', cx + 8, cy - R * 0.72, { size: 8.5, color: C.accent });
    text(ctx, 'R 0.66', cx - 8, cy + R * 0.3, { size: 7.5, color: C.dim, align: 'right' });
  };

  /* 20 — text bars --------------------------------------------------------- */
  const textbars = (ctx, w, h) => {
    const rows = [
      ['MEM', 0.86], ['CPU', 0.62], ['NET', 0.41], ['PWR', 0.34], ['TMP', 0.21], ['FAN', 0.12],
    ];
    const blocks = ['▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'];
    const top = 30, rh = (h - top - 20) / rows.length;
    rows.forEach(([label, v], i) => {
      const y = top + i * rh;
      const n = Math.max(1, Math.round(v * 18));
      const bar = blocks[Math.min(7, Math.floor(v * 8))].repeat(n);
      text(ctx, label, P, y + 8, { size: 8.5, color: C.dim, spacing: 0.08 });
      text(ctx, bar, P + 34, y + 8, { size: 9, color: i === 0 ? C.accent : 'rgba(233,227,213,0.42)' });
      text(ctx, v.toFixed(2), w - P, y + 8, { size: 8.5, color: i === 0 ? C.accent : C.muted, align: 'right' });
    });
  };

  const TILES = [
    ['Phosphor trace', 'An oscilloscope envelope. Distill draws the truth; the instrument’s own bloom does the emphasis.', oscilloscope],
    ['Sietch contours', 'Survey-map iso-lines. Index contour in the accent, the way a topographic sheet marks every fifth.', contours],
    ['Sand column', 'A histogram with one cap lit. Data in the ground tone, a single bin in the accent.', column],
    ['Raster line', 'A plot drawn as rows of light, not a vector. The scanline is part of the mark.', raster],
    ['Terminal table', 'Box-drawing readouts. Numbers right-aligned, one degraded value in amber.', table],
    ['Telemetry rows', 'Sparklines with live deltas. Six channels, no axes, labels in the margin.', telemetry],
    ['Radial gauge', 'A 270° instrument. Ticks every 5°, arc fills, needle at the last reading.', gauge],
    ['Ordered dither', 'Bayer 4×4 quantisation. Two levels, no gradient — the CRT’s own posterisation.', dither],
    ['Halftone plate', 'A rotated dot screen. Dot area carries value, the accent marks the hot core.', halftone],
    ['Blueprint', 'Draughting geometry: centrelines, a dimension line, callout balloons.', blueprint],
    ['Vector field', 'A swirl sampled on a grid. Length by magnitude, a single stagnation point.', field],
    ['Constellation', 'A graph, k-nearest edges, degree by ring. One node carries the accent.', graph],
    ['Heat lattice', 'A matrix of discrete steps. Five levels, the top step is the only colour.', lattice],
    ['Phase portrait', 'Trajectories of a damped pendulum. One orbit in amber, the rest in graphite.', phase],
    ['Stipple field', 'Density by rejection sampling. Two kernels, one marked point.', stipple],
    ['Small multiples', 'Eight strips, one condition highlighted. The workhorse of a paper figure.', multiples],
    ['Strata', 'A cross-section with a wobbled boundary. Depth ticks in the margin.', strata],
    ['Pixel map', 'A coarse grid with a four-step legend. Values quantised before colour.', pixels],
    ['Reticle', 'Concentric rings, bearing ticks, a single vector. Instrument, not chart.', reticle],
    ['Text bars', 'Bars made of block glyphs. The most terminal-native mark there is.', textbars],
  ];

  const mount = (tile, draw) => {
    const canvas = tile.querySelector('canvas');
    const render = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = C.glass;
      ctx.fillRect(0, 0, w, h);
      draw(ctx, w, h);
    };
    render();
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(render).observe(canvas);
  };

  const grid = document.getElementById('grid');
  TILES.forEach(([title, note, draw], i) => {
    const tile = document.createElement('article');
    tile.className = 'tile';
    tile.innerHTML = `
      <div class="tile-head"><span class="num">${String(i + 1).padStart(2, '0')}</span><h3></h3></div>
      <canvas role="img"></canvas>
      <p><b>principle</b> — <span class="note"></span></p>
    `;
    tile.querySelector('h3').textContent = title;
    tile.querySelector('.note').textContent = note;
    tile.querySelector('canvas').setAttribute('aria-label', `${title}: ${note}`);
    grid.appendChild(tile);
    mount(tile, draw);
  });
})();
