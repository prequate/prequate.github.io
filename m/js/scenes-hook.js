// owner: C2
// Bespoke scenes for stops 0 to 14, and the states of those scenes used at 39, 42 and 44 (plan 2.10, 3).
//   hallFloor (join 0, one 1, raise 6)   hookGrew (3)   hookWall (wall 4, through 5, three 42, open 44)
//   costBut (12)   wordDots (live 13, top 39)   rings (14)
// Every scene draws its finished picture first, then animates from it (7.3). The hall's dots keep one place each for
// the whole talk (PQ.kit.hall), and before stop 46 the orange line never closes round them (2.1 rule 6a).
// Text from attendees (typed words) is set with textContent only.
(function (PQ) {
  'use strict';
  PQ.S = PQ.S || {};
  var K = PQ.kit, TAU = Math.PI * 2;
  if (!K) return;

  function stopOf(host) { return host.closest ? host.closest('.dk-stop, section') : null; }
  function leakLabel() { var m = PQ.MOMENTS && PQ.MOMENTS.leak; return (m && m.label) || ''; }
  function thin(c) { // fewer answers than PQ.META.thinLeak: show phones, not rupees (stop 1)
    if (!c) return true;
    if (c.leak_n != null) return c.leak_n < ((PQ.META && PQ.META.thinLeak) || 50);
    return !(+c.leak > 0);
  }
  function address() { var b = (PQ.META && PQ.META.base) || ''; return b.replace(/^https?:\/\//, '').replace(/\/$/, '') + '/join'; }
  // the same phones raise in the same order on every screen (no identities are known, only the count)
  function order(n, seed) { var a = [], r = K.rng(seed || 6), i; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { var j = r() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function joinBox(b) { // the hall's dots at stops 0 and 1: the right of the free band, a line of room under it for the count
    var A = K.area(b, 'hall'), B = A.port ? { x: A.x, y: A.y, w: A.w, h: A.h * .52, port: true } : { x: A.x, y: A.y, w: A.w, h: A.h - b.H * .26 };
    B.cx = B.x + B.w / 2; B.cy = B.y + B.h / 2; return B;
  }

  // ====================================================================== hallFloor: 0 join, 1 one, 6 raise
  PQ.S.hallFloor = function (host, api) {
    host.classList.add('sh-hall');
    return K.scene(host, api, function (c) {
      var b = c.b, st = c.state, cn = K.counters() || {}, joined = Math.max(0, K.val('{joined}', cn) || 0);
      return st === 'one' ? one(c, cn, joined) : st === 'raise' ? raise(c, cn, joined) : join(c, cn, joined);
    });
  };

  // Stop 0: the wet floor at dawn, close. The QR on a pale panel with a frame of flour dots, the short address in large
  // type. Each phone that joins drops one dot with a small puff. A count bottom-right. Top-right: the hall's number.
  function join(c, cn, joined) {
    var b = c.b, A = joinBox(b), H = K.hall(joined, 0, A), ds = [], top = 0;
    var r = K.hallR(b, H.unit);
    H.pts.forEach(function (p) { ds.push(b.dot(p[0], p[1], { ink: 'fg', r: r })); });
    // the QR panel (one file, drawn by G; shown only once PQ.META.qr names it) and the address. Not on a phone:
    // whoever reads this on a phone is already here.
    var Lf = K.area(b, 'left'), port = A.port, qs = Math.min(Lf.h * .44, Lf.w * .5), qx = Lf.x + qs * .07, qy = Lf.y + qs * .07;
    if (!port) {
    var panel = K.el('div', 'sh-qr', c.host); panel.style.left = qx + 'px'; panel.style.top = qy + 'px'; panel.style.width = panel.style.height = qs + 'px';
    c.labels.push(panel);
    if (PQ.META && PQ.META.qr) { var img = K.el('img', '', panel); img.src = PQ.META.qr; img.alt = 'QR code to join'; }
    else K.el('div', 'sh-qr-wait', panel, 'QR');
    var fr = Math.max(6, qs / 18), step = qs / 9; // the frame of flour dots round the panel
    for (var k = 0; k <= 9; k++) { b.dot(qx + k * step, qy - fr * 1.6, { ink: 'flour', r: fr * .45 }); b.dot(qx + k * step, qy + qs + fr * 1.6, { ink: 'flour', r: fr * .45 }); if (k > 0 && k < 9) { b.dot(qx - fr * 1.6, qy + k * step, { ink: 'flour', r: fr * .45 }); b.dot(qx + qs + fr * 1.6, qy + k * step, { ink: 'flour', r: fr * .45 }); } }
    c.lbl(address(), qx - qs * .07, qy + qs + qs * .07 + b.H * .05, 'sh-addr');
    }
    var count = c.lbl('', A.cx, A.y + A.h + b.H * .04, 'kt-center sh-count kt-num');
    var numBox = K.el('div', 'sh-leak', c.host); c.labels.push(numBox);
    numBox.style.top = (A.y + A.h + b.H * .085) + 'px'; numBox.style.left = A.x + 'px'; numBox.style.width = A.w + 'px'; numBox.style.textAlign = 'center';
    var num = K.el('div', 'sh-leak-n kt-num', numBox), lab = K.el('div', 'sh-leak-l', numBox, leakLabel());
    function show(x, animate) {
      var j = Math.max(0, K.val('{joined}', x) || 0);
      count.textContent = K.num(j) + (j === 1 ? ' phone' : ' phones');
      numBox.hidden = thin(x);
      var lk = Math.max(top, +((x || {}).leak) || 0); if (lk !== top || !num.textContent) { top = lk; K.count(num, lk, { fmt: 'inr', now: !animate }); }
      if (j > ds.length && j <= 3000) { // new phones: one dot each, dropped in with a puff, nothing else moves
        var H2 = K.hall(j, 0, A);
        for (var i = ds.length; i < j && i < H2.pts.length; i++) {
          var d = b.dot(H2.pts[i][0], H2.pts[i][1], { ink: 'fg', r: r }); ds.push(d);
          if (animate && window.gsap && !c.reduce && i - ds.length > -40) { gsap.from(d, { s: 0, y: d.y - 18, duration: .45, ease: 'back.out(2.4)', delay: (i % 40) * .03 }); b.puff(d.x, d.y, 'flour'); }
        }
      }
      b.draw();
    }
    show(cn, false);
    return { play: function (tl) { K.arrive(tl, ds, 0, { from: 'center', each: Math.min(.012, 1 / Math.max(1, ds.length)) }); }, live: function (x) { show(x, true); } };
  }

  // Stop 1: the floor goes quiet. Every dot fades but one: a small heap of flour. Above it, at hero size, the hall's
  // number (its label is the stop's small line). It rises as late phones answer and never falls. A pale line starts
  // at the dot and runs off the right edge, where the thread takes it on.
  function one(c, cn, joined) {
    var b = c.b, A = joinBox(b), H = K.hall(Math.max(1, joined), 0, A), slide = c.slide, out = (slide.edge && slide.edge.out) || [1, .65];
    var tx = A.port ? b.W * .5 : b.W * .58, ty = out[1] * b.H, rest = [], top = 0;
    H.pts.forEach(function (p, i) { if (i) rest.push(b.dot(p[0], p[1], { ink: 'fg', r: K.hallR(b, H.unit), a: 0 })); });
    var me = b.dot(tx, ty, { ink: 'flour', r: b.dotR() * 2.4 });
    var line = b.line(K.smooth([[tx + me.r * 2.2, ty], [b.W * .8, ty + 2], [b.W + 10, ty]], 6), { ink: 'flour', w: 4.5 });
    var num = c.lbl('', tx, ty - b.H * .2, 'kt-center sh-hero kt-num');
    function show(x, animate) {
      if (thin(x)) { num.textContent = K.fill(slide.thin || '{joined} phones in this hall.', x); num.classList.add('sh-hero-thin'); return; }
      num.classList.remove('sh-hero-thin');
      var lk = Math.max(top, +((x || {}).leak) || 0); top = lk; K.count(num, lk, { fmt: 'inr', now: !animate, dur: animate === 'first' ? 1.8 : 1 });
    }
    show(cn, false);
    var start = H.pts[0] || [tx, ty];
    return { idle: .03, play: function (tl) {
      num.setAttribute('data-v', 0); show(K.counters(), 'first');
      rest.forEach(function (d) { d.a = 0; });
      if (rest.length) tl.fromTo(rest, { a: .8 }, { a: 0, duration: .9, ease: 'power1.in', stagger: { each: Math.min(.004, 1.2 / Math.max(1, rest.length)), from: 'random' } }, 0);
      tl.from(me, { x: start[0], y: start[1], r: K.hallR(b, H.unit), duration: 1.4, ease: 'power3.inOut' }, .5);
      tl.fromTo(line, { p1: 0 }, { p1: 1, duration: K.drawTime(line, 1.4, 700), ease: 'none' }, 1.9);
    }, live: function (x) { show(x, true); } };
  }

  // Stop 6: the floor from above. Each phone that taps "I am here" turns its dot orange. A count climbs.
  function raise(c, cn, joined) {
    var b = c.b, A0 = K.area(b, 'hall'), A = A0.port ? { x: A0.x, y: A0.y, w: A0.w, h: A0.h * .7, port: true } : A0, Lf = K.area(b, 'left'), H = K.hall(joined, 0, A), r = K.hallR(b, H.unit), ds = H.pts.map(function (p) { return b.dot(p[0], p[1], { ink: 'fg', r: r, a: .55 }); });
    var ord = order(ds.length), lit = 0, lx = A.port ? b.W * .5 : Lf.x, ly = A.port ? A.y + A.h + b.H * .07 : Lf.cy, cls = A.port ? 'kt-center ' : '';
    var big = c.lbl('', lx, ly, cls + 'kt-big kt-num'), sm = c.lbl('tapped "I am here"', lx, ly + b.H * (A.port ? .06 : .09), cls + 'kt-sm');
    function show(x, animate) {
      var d = Math.min(ds.length, (x && x.done && +x.done.raise) || 0), fresh = 0;
      for (var i = 0; i < ds.length; i++) {
        var on = i < d, dot = ds[ord[i]];
        if (on && dot.ink !== 'line') { dot.ink = 'line'; dot.a = 1; if (animate && fresh++ < 40) { b.puff(dot.x, dot.y, 'line'); if (window.gsap && !c.reduce) gsap.from(dot, { s: 1.8, duration: .5, ease: 'back.out(3)' }); } }
        if (!on && dot.ink === 'line') { dot.ink = 'fg'; dot.a = .55; }
      }
      lit = d; K.count(big, d, { now: !animate });
    }
    show(cn, false);
    return { play: function (tl) { K.arrive(tl, ds, 0, { from: 'center', each: Math.min(.008, .8 / Math.max(1, ds.length)) }); }, live: function (x) { show(x, true); } };
  }

  // ====================================================================== hookGrew (3)
  // The forty dots multiply outward in rings: hundreds. The white line tries to follow, thins, and stops short. Dots
  // beyond it go hollow. One cluster wears a ring of colour (Suresh). It slides off the edge and goes dark. Illustration.
  PQ.S.hookGrew = function (host, api) {
    return K.scene(host, api, function (c) {
      var b = c.b, A = c.A, G = K.grid(A, 40); if (!G) return {};
      var u = G.unit, cols = G.cols, rows = G.rows, x0 = G.x0, y0 = G.y0, zs = A.port ? .5 : .4, zx = A.cx, zy = A.cy, i, j;
      var rDot = Math.max(b.dotR(), u * .085), inner = G.cells.map(function (p) { return b.dot(p[0], p[1], { ink: 'flour', r: rDot }); });
      var grid = b.line(G.pts, { ink: 'flour' });
      // rings of new dots round the forty, kept to what the zoomed-out frame shows above the words
      var vis = function (x, y) { var sx = zx + (x - zx) * zs, sy = zy + (y - zy) * zs; return sx > b.W * .03 && sx < b.W * .97 && sy > A.y - A.h * .02 && sy < A.y + A.h * 1.02; };
      var more = [], R = 0;
      for (var k = 1; k < 40; k++) {
        var any = false;
        for (i = -k; i < cols + k; i++) for (j = -k; j < rows + k; j++) {
          if (Math.max(i < 0 ? -i : i >= cols ? i - cols + 1 : 0, j < 0 ? -j : j >= rows ? j - rows + 1 : 0) !== k) continue;
          var x = x0 + (i + .5) * u, y = y0 + (j + .5) * u; if (!vis(x, y)) continue;
          more.push({ d: b.dot(x, y, { ink: 'flour', r: rDot }), k: k }); any = true;
        }
        if (!any) break; R = k;
      }
      // the white line tries to follow: a rectangular spiral outward, thinning, and it stops short
      var fitV = 0; for (k = 1; k < 40; k++) { var top = zy + (y0 - k * u - zy) * zs, bot = zy + (y0 + (rows + k) * u - zy) * zs; if (top < b.H * .05 || bot > (A.port ? b.H * .58 : A.y + A.h)) break; fitV = k; }
      var sp = [], reach = Math.max(2, Math.min(Math.round(R * .42), fitV - 1));
      for (k = 0; k <= reach; k++) { var e = (k + .5) * u; sp.push([x0 - e, y0 - e], [x0 + cols * u + e, y0 - e], [x0 + cols * u + e, y0 + rows * u + e], [x0 - e - u, y0 + rows * u + e]); }
      var follow = b.line(K.smooth(sp, 6), { ink: 'flour', w: 8, min: 7, max: 9, taper: .6, p1: .86 });
      more.forEach(function (m) { if (m.k > reach) { m.d.fill = 0; m.d.a = .75; } });
      // Suresh's cluster: the dots nearest a point at the right of the frame, with a ring of colour round them
      var sx = zx + (b.W * .86 - zx) / zs, sy = zy + (b.H * .3 - zy) / zs, cl = more.map(function (m) { return m.d; }).filter(function (d) { return Math.hypot(d.x - sx, d.y - sy) < u * 2.6; });
      var ringPts = []; for (i = 0; i <= 48; i++) { var a = i / 48 * TAU; ringPts.push([sx + Math.cos(a) * u * 3.1, sy + Math.sin(a) * u * 3.1]); }
      var ring = b.line(ringPts, { ink: 'line', w: 5, top: true });
      var off = (b.W * 1.25 - (zx + (sx - zx) * zs)) / zs;
      cl.forEach(function (d) { d.x += off; d.a = 0; }); ring.pts.forEach(function (p) { p[0] += off; }); ring.a = 0;
      b.view = { s: zs, x: zx, y: zy };
      return { play: function (tl) {
        tl.fromTo(b.view, { s: 1 }, { s: zs, duration: 3, ease: 'power2.inOut' }, .2);
        tl.from(more.map(function (m) { return m.d; }), { s: 0, duration: .45, ease: 'back.out(2)', stagger: { each: 2.2 / Math.max(1, more.length) } }, .4);
        tl.fromTo(follow, { p1: 0 }, { p1: .86, duration: 2.6, ease: 'power1.out' }, 1.2);
        more.forEach(function (m) { if (m.k > reach) tl.from(m.d, { fill: 1, a: 1, duration: .01 }, 3.6 + (m.k - reach) * .06); });
        tl.fromTo(ring, { a: 0, p1: 0 }, { a: 1, p1: 1, duration: .6, ease: 'none' }, 4.2);
        tl.from(ring.pts, { 0: '-=' + off, duration: 1.5, ease: 'power2.in' }, 5.2);
        tl.from(cl, { x: '-=' + off, a: 1, duration: 1.5, ease: 'power2.in' }, 5.2);
        tl.to(ring, { a: 0, duration: .6, ease: 'power1.in' }, 6.1);
      } };
    });
  };

  // ====================================================================== hookWall: 4 wall, 5 through, 42 three, 44 open
  PQ.S.hookWall = function (host, api) {
    host.classList.add('sh-wall');
    return K.scene(host, api, function (c) {
      var st = c.state;
      if (st === 'three') return three(c);
      if (st === 'open') return open(c);
      return wall(c, st === 'through');
    });
  };
  function farLattice(b, box) { // far off behind the wall: a large finished lattice in orange, smaller and dimmer
    if (!window.Lattice) return null;
    var cm = Lattice.communal(113, 5), loop = cm.lattice.trace()[0], r = (cm.size - 1) / 2, u = Math.min(box.w, box.h) / cm.size;
    var ox = box.x + box.w / 2 - (r + .5) * u, oy = box.y + box.h / 2 - (r + .5) * u, ds = [];
    for (var i = 0; i < 113; i++) ds.push(b.dot(ox + (cm.order[i][0] + .5) * u, oy + (cm.order[i][1] + .5) * u, { ink: 'line', r: Math.max(b.stage ? 5 : 3, u * .12), a: .55, heap: false }));
    return { ds: ds, line: b.line(K.loopPts(loop, u, ox, oy), { ink: 'line', a: .55, w: 4, min: 4, max: 4.5, far: true }), box: box }; // someone else's finished line, not the hall's
  }
  function wall(c, through) {
    var b = c.b, port = c.A.port, wx = port ? null : b.W * .44, wy = port ? b.H * .3 : null;
    var A = c.A, Lf = K.area(b, 'left'), Hb = K.area(b, 'hall');
    var far = farLattice(b, port ? { x: b.W * .2, y: A.y, w: b.W * .6, h: A.h * .3 } : { x: Lf.x, y: Lf.y, w: Lf.w * .9, h: Lf.h });
    var box = port ? { x: b.W * .08, y: A.y + A.h * .4, w: b.W * .84, h: A.h * .4 } : { x: Hb.x + Hb.w * .04, y: Hb.y, w: Hb.w * .96, h: Hb.h - b.H * .15 };
    if (!port) wx = (Lf.x + Lf.w + box.x) / 2; else wy = A.y + A.h * .34;
    var joined = Math.max(6, K.val('{joined}') || 0), H = K.hall(joined, 0, box), rnd = K.rng(4), r = K.hallR(b, H.unit);
    var ds = H.pts.map(function (p, i) { return b.dot(p[0] + (rnd() - .5) * H.unit * .9, p[1] + (rnd() - .5) * H.unit * .9, { ink: i < 6 ? 'flour' : 'fg', r: i < 6 ? r * 1.35 : r, a: i < 6 ? 1 : .55 }); });
    var wallLine = b.line(port ? [[-10, wy], [b.W + 10, wy]] : [[wx, A.y - b.H * .06], [wx, A.y + A.h]], { ink: 'oxide', w: 14, min: 12, max: 16, grain: false });
    var gfc = [], names = ['Good', 'Fast', 'Cheap'];
    var gy = port ? A.y + A.h * .9 : box.y + box.h + b.H * .06, gx = port ? [b.W * .25, b.W * .5, b.W * .75] : [box.x + box.w * .25, box.x + box.w * .5, box.x + box.w * .75];
    names.forEach(function (nm, i) { gfc.push(b.dot(gx[i], gy, { ink: 'flour', fill: 0, r: b.dotR() * 2.6 })); c.lbl(nm, gx[i] + b.dotR() * 5.4, gy, 'sh-gfc'); });
    var cycle = null;
    if (!through) {
      gfc[0].fill = 1; gfc[1].fill = 1; gfc[2].fill = 0; // the finished picture: two filled, the third hollow
      return { play: function (tl) {
        tl.fromTo(wallLine, { p1: 0 }, { p1: 1, duration: .9, ease: 'power2.inOut' }, 0);
        if (far) { tl.from(far.ds, { s: 0, duration: .4, stagger: .004 }, .3); tl.fromTo(far.line, { p1: 0 }, { p1: 1, duration: 1.2, ease: 'none' }, .5); }
        K.arrive(tl, ds, .4, { each: Math.min(.006, .8 / ds.length), from: 'random' });
        K.arrive(tl, gfc, 1.6, { each: .12 });
        gfc.forEach(function (d) { tl.set(d, { fill: 0 }, 1.6); });
        // the presenter's rule, shown three times: pick two, the third goes hollow
        var pairs = [[0, 1], [1, 2], [0, 2]], t = 2.6;
        pairs.forEach(function (p) { gfc.forEach(function (d, i) { tl.set(d, { fill: p.indexOf(i) >= 0 ? 1 : 0 }, t); tl.from(d, { s: p.indexOf(i) >= 0 ? 1.35 : .8, duration: .35, ease: 'back.out(3)' }, t); }); t += 1.7; });
        tl.set(gfc[0], { fill: 1 }, t); tl.set(gfc[1], { fill: 1 }, t); tl.set(gfc[2], { fill: 0 }, t);
      } };
    }
    // stop 5: the orange line comes through the wall like water, crosses the floor, settles the hall's own dots and
    // goes round five or six of them. Then it stops, unfinished.
    gfc.forEach(function (d) { d.a = 0; }); c.labels.forEach(function (e) { if (e.classList.contains('sh-gfc')) e.style.opacity = '0'; });
    ds.forEach(function (d, i) { d.x = H.pts[i][0]; d.y = H.pts[i][1]; });
    var six = PQ.kit.sixLoop(H), start = far ? K.pointAt(far.line, .02) : [b.W * .2, b.H * .3];
    var path = port ? [start, [b.W * .5, wy - 30], [b.W * .5, wy + 30], [H.cx, H.cy - H.unit * 3]] : [start, [wx - 60, b.H * .34], [wx + 70, b.H * .4], [H.cx - H.unit * 4, H.cy - H.unit * 5]];
    var water = b.line(K.smooth(path.concat(six ? six.slice(1, 3) : []), 5).concat(six ? six.slice(1) : []), { ink: 'line', w: 5 });
    return { play: function (tl) {
      tl.from(ds, { x: function (i) { return ds[i].x + (rnd() - .5) * H.unit * .9; }, y: function (i) { return ds[i].y + (rnd() - .5) * H.unit * .9; }, duration: 1.4, ease: 'power2.inOut', stagger: { each: .001, from: 'center' } }, .6);
      tl.fromTo(water, { p1: 0 }, { p1: 1, duration: 3.2, ease: 'power1.inOut' }, .2);
      tl.fromTo(wallLine, { a: 1 }, { a: .55, duration: .4, yoyo: true, repeat: 1 }, .9); // the wall gives way like a bank to water
    } };
  }
  // Stop 42: the three dots from stop 4. The hollow one fills. All three are full.
  function three(c) {
    var b = c.b, A = c.A, gap = Math.min(A.w / 4, A.h * .9), y = A.cy - A.h * .04, ds = [], r = b.dotR() * 3.4;
    ['Good', 'Fast', 'Cheap'].forEach(function (nm, i) { var x = A.cx + (i - 1) * gap; ds.push(b.dot(x, y, { ink: 'line', r: r })); c.lbl(nm, x, y + r * 2.4, 'kt-center sh-gfc'); });
    var pts = []; for (var i = 0; i <= 200; i++) { var t = i / 200, x = A.cx - gap * 1.5 + t * gap * 3; pts.push([x, y + Math.sin(t * Math.PI * 3) * r * 2.1]); }
    var line = b.line(pts, { ink: 'line' });
    return { play: function (tl) {
      K.arrive(tl, ds, 0, { each: .12 });
      tl.set(ds[2], { fill: 0 }, 0); tl.set(ds[2], { fill: 1 }, 1.7); tl.from(ds[2], { s: 1.5, duration: .5, ease: 'back.out(3)' }, 1.7);
      tl.fromTo(line, { p1: 0 }, { p1: 1, duration: 1.2, ease: 'none' }, .6);
    } };
  }
  // Stop 44: the wall from stop 4, now seen from the inside. It has an opening. The hall's dots are on the inside.
  function open(c) {
    var b = c.b, A = K.area(b, 'hall'), joined = Math.max(6, K.val('{joined}') || 0), H = K.hall(joined, 0, A), r = K.hallR(b, H.unit);
    var ds = H.pts.map(function (p) { return b.dot(p[0], p[1], { ink: 'fg', r: r, a: .85 }); });
    var R = (H.r + 1.2) * H.unit, gap = { g: .42 }, segs = [];
    function arc(a0, a1) { var p = []; for (var i = 0; i <= 64; i++) { var a = a0 + (a1 - a0) * i / 64; p.push([H.cx + Math.cos(a) * R, H.cy + Math.sin(a) * R]); } return p; }
    var w = b.line(arc(gap.g, TAU - gap.g), { ink: 'oxide', w: 14, min: 12, max: 16, grain: false });
    b.before = function () { var p = arc(gap.g, TAU - gap.g); w.pts = p; var f = PQ.kit.flour(p, { stage: b.stage, ink: 'oxide', w: 14, min: 12, max: 16, grain: false }); w.cum = f.cum; w.wd = f.wd; w.len = f.len; };
    return { play: function (tl) {
      K.arrive(tl, ds, 0, { from: 'center', each: Math.min(.006, .8 / ds.length) });
      tl.from(gap, { g: .001, duration: 1.4, ease: 'power3.inOut' }, .8);
    } };
  }

  // ====================================================================== costBut (12)
  // "But". The dots return to their places; the line goes round the same five or six again and stops, still
  // unfinished. Then the floor sweeps to the ledger page and seven empty dots draw in a row.
  PQ.S.costBut = function (host, api) {
    var sec = stopOf(host), flip = null;
    function surface(to) {
      if (!sec) return;
      sec.classList.remove('floor', 'page'); sec.classList.add(to);
      if (document.documentElement.getAttribute('data-mode') === 'stage') { document.body.classList.remove('floor', 'page'); document.body.classList.add(to); }
      if (PQ.bus) PQ.bus.emit('theme:change', { to: to });
    }
    var sc = K.scene(host, api, function (c) {
      var b = c.b, A = K.area(b, 'hall'), joined = Math.max(6, K.val('{joined}') || 0), H = K.hall(joined, 0, A), rnd = K.rng(11);
      var ds = H.pts.map(function (p, i) { return b.dot(p[0], p[1], { ink: i < 6 ? 'flour' : 'fg', a: i < 6 ? 1 : .42, r: K.hallR(b, H.unit, i < 6 ? 1.35 : 1) }); });
      var six = PQ.kit.sixLoop(H), line = six ? b.line(six, { ink: 'line' }) : null;
      // the page: seven empty dots in a row (the tray). Six will fill as we go; the seventh is yours.
      var P = K.area(b), gap = Math.min(P.w / 9, P.h / 2.4), y = P.cy, seven = [];
      for (var i = 0; i < 7; i++) seven.push(b.dot(P.cx + (i - 3) * gap, y, { ink: 'ink', fill: 0, r: Math.max(b.dotR() * 2.2, gap * .16), heap: false }));
      var sweep = { t: 1 }, page = b.ink.page;
      b.after = function (x) {
        if (sweep.t <= 0 || sweep.t >= 1) return;
        var px = -b.W * .18, py = b.H * 1.45, R = Math.hypot(b.W - px, py) * 1.04, a0 = -Math.PI * .62, a1 = Math.atan2(-py * .02, b.W * 1.2 - px), lead = a0 + (a1 - a0) * Math.min(1, sweep.t * 1.08);
        x.fillStyle = page; x.beginPath(); x.moveTo(px, py);
        for (var k = 0; k <= 24; k++) { var rr = R * k / 24, A2 = lead + .07 * Math.sin(rr / R * Math.PI); x.lineTo(px + Math.cos(A2) * rr, py + Math.sin(A2) * rr); }
        x.arc(px, py, R, lead, a0, true); x.closePath(); x.fill();
      };
      ds.forEach(function (d) { d.a0 = d.a; });
      function onPage(v) { ds.forEach(function (d) { d.a = v ? 0 : d.a0; }); if (line) line.show = !v; seven.forEach(function (d) { d.a = v ? 1 : 0; }); }
      onPage(true);
      return { idle: .03, play: function (tl) {
        if (c.reduce || !sec) return;
        surface('floor'); b.restyle();
        onPage(false); seven.forEach(function (d) { d.a = 0; });
        for (var i = 0; i < 6; i++) { var d = ds[i]; tl.fromTo(d, { x: d.x + (rnd() - .5) * H.unit * 1.6, y: d.y + (rnd() - .2) * H.unit * 1.4, fill: 0 }, { x: d.x, y: d.y, fill: 1, duration: .9, ease: 'power3.out' }, .2 + i * .12); }
        if (line) tl.fromTo(line, { p1: 0 }, { p1: 1, duration: 1.6, ease: 'none' }, 1);
        tl.fromTo(sweep, { t: 0 }, { t: 1, duration: 1, ease: 'power2.inOut' }, 3.6);
        tl.call(function () { surface('page'); b.restyle(); page = b.ink.page; onPage(true); seven.forEach(function (d) { d.a = 0; }); }, null, 4.6);
        tl.to(seven, { a: 1, duration: .01, stagger: .12 }, 4.7);
        tl.from(seven, { s: 0, duration: .45, ease: 'back.out(2.4)', stagger: .12 }, 4.7);
      }, leave: function () { if (sec && !sec.classList.contains('page')) surface('page'); } };
    });
    var enter0 = sc.enter; // reduced motion plays nothing, so the stop goes straight to its finished page
    sc.enter = function () { var r = enter0.apply(sc, arguments); if (sec && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches && !sec.classList.contains('page')) { surface('page'); var cv = host.querySelector('.kt-cv'); if (cv && cv.pqBoard) cv.pqBoard.restyle(); } return r; };
    return sc;
  };

  // ====================================================================== wordDots: 13 live, 39 top
  // Each chip is a dot with its label. Dots with the same label merge and grow. The top five drift to the centre.
  // Typed words reach the stage only after the desk releases them (the server tallies only shown words).
  var words = function (t) { return K.words(t); };
  PQ.S.wordDots = function (host, api) {
    host.classList.add('sh-words');
    return K.scene(host, api, function (c) {
      var b = c.b, A = c.A, st = c.state, items = {}, M = PQ.MOMENTS && PQ.MOMENTS['rules-word'];
      var maxR = Math.min(A.h * .15, A.w * .05), minR = b.dotR() * 1.4, TOPR = Math.min(A.h * .3, A.w * (A.port ? .3 : .11)); // big enough to hold its count on a phone
      function key(w) { return w.chip >= 0 ? '#' + w.chip : 't:' + w.t; }
      function layout(list) {
        list.sort(function (a, b2) { return b2.c - a.c; });
        var top = list[0] ? list[0].c : 1, n = list.length;
        list.forEach(function (w, i) {
          var it = items[key(w)];
          if (!it) { it = items[key(w)] = { d: b.dot(A.cx, A.cy, { ink: 'line', r: minR, s: 0, heap: false }), l: c.lbl('', A.cx, A.cy, 'kt-center sh-word'), w: w }; }
          it.w = w; it.l.textContent = w.t; it.i = i;
          var r = Math.max(minR, maxR * Math.sqrt(w.c / top)), tx, ty;
          var rest = Math.max(1, n - 5), slot = (i - 5 + .5) / rest;
          if (st === 'top') { r = i === 0 ? TOPR : minR; tx = i === 0 ? A.cx : A.x + A.w * (i < 5 ? (i - .5) / 4 * .5 + (i % 2 ? 0 : .5) : slot); ty = i === 0 ? A.cy - A.h * .08 : A.y + A.h * (i < 5 ? .02 : .98); }
          else if (i < 5) { tx = A.x + A.w * (.1 + i * .2); ty = A.cy - A.h * .12; }
          else { tx = A.x + A.w * (.04 + slot * .92); ty = A.y + A.h * .9; } // the rest, small and quiet along the bottom
          it.tx = tx; it.ty = ty; it.tr = r; it.top = i < 5;
          it.l.classList.toggle('sh-word-top', st === 'top' && i === 0);
          it.l.style.opacity = st !== 'top' && i < 5 ? '1' : '0'; // at 39 the top word is the headline itself
          it.d.ink = i < 5 || st !== 'top' ? 'line' : 'fg2'; it.d.fill = 1; it.d.a = i < 5 ? 1 : .45;
        });
        Object.keys(items).forEach(function (k) { if (!list.some(function (w) { return key(w) === k; })) { items[k].d.s = 0; items[k].l.style.opacity = '0'; } });
      }
      function place(animate) {
        Object.keys(items).forEach(function (k) {
          var it = items[k], d = it.d, lb = it.l;
          var go = { x: it.tx, y: it.ty, r: it.tr, s: 1, duration: animate ? .9 : 0, ease: 'power3.inOut', onUpdate: function () { lb.style.left = d.x + 'px'; lb.style.top = (d.y + d.r + b.dotR() * 3.4) + 'px'; } };
          if (window.gsap && animate && !c.reduce) gsap.to(d, go); else { d.x = it.tx; d.y = it.ty; d.r = it.tr; d.s = 1; go.onUpdate(); }
        });
        b.draw();
      }
      var tl0 = K.tally('rules-word'), list = words(tl0);
      if (!list.length && M && st !== 'top') list = []; // nothing yet: the floor waits (the question is the stop's words)
      layout(list); place(false);
      var waiting = []; // no words yet: the twelve choices wait as empty dots in a ring
      if (!list.length && st !== 'top') for (var w0 = 0; w0 < 12; w0++) { var an = w0 / 12 * TAU - Math.PI / 2; waiting.push(b.dot(A.cx + Math.cos(an) * Math.min(A.w, A.h) * .34, A.cy + Math.sin(an) * Math.min(A.w, A.h) * .34, { ink: 'line', fill: 0, r: b.dotR() * 1.6, heap: false })); }
      if (st === 'top' && list[0]) { // the word itself is the stop's headline; the dot carries only its count
        c.lbl(K.num(list[0].c) + (list[0].c === 1 ? ' person' : ' people'), A.cx, A.cy - A.h * .08, 'kt-center sh-topn kt-num'); }
      var big = st === 'top' && list[0] ? items[key(list[0])] : null;
      return { idle: .03, play: function (tl) {
        var ds = Object.keys(items).map(function (k) { return items[k].d; });
        if (big) { tl.from(big.d, { r: minR, duration: 1.6, ease: 'power3.inOut' }, .3); ds = ds.filter(function (d) { return d !== big.d; }); }
        K.arrive(tl, ds, 0, { each: .03 }); K.arrive(tl, waiting, .2, { each: .05 });
      }, live: function (cn, env) {
        var t = (env && (env.tally || env.results)) || K.tally('rules-word'), l2 = words(t); if (!l2.length) return;
        waiting.forEach(function (d) { d.s = 0; });
        layout(l2); place(true);
      } };
    });
  };

  // ====================================================================== rings (14)
  // Five rings draw outward from one dot: Capture (dots only), Build (the first loop), Automate (the loop repeats),
  // Use AI (the line crosses), Buy (the full lattice). Tap a ring: every ring outside it falls apart. Tap again: they return.
  PQ.S.rings = function (host, api) {
    host.classList.add('sh-rings');
    var broken = -1, sc;
    sc = K.scene(host, api, function (c) {
      // landscape: a tall square right of the words, labels in a column to its right, each tied to the top of its ring
      var b = c.b, A = K.area(b, 'hall'), port = A.port, L = PQ.LADDER || [];
      var Rmax = port ? Math.min(A.w, A.h * .8) * .46 : Math.min(A.h * .56, b.W * .2), cx = port ? A.cx : b.W * .58, cy = port ? A.y + Rmax : A.cy + A.h * .02;
      var R0 = Rmax * .24, step = (Rmax - R0) / 4;
      var centre = b.dot(cx, cy, { ink: 'line', r: b.dotR() * 2.2 }), rings = [];
      for (var k = 0; k < 5; k++) {
        var R = R0 + step * k, n = 8 + k * 4, ds = [], lines = [], home = [];
        for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + (i + k * .5) / n * TAU, p = [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; home.push(p); ds.push(b.dot(p[0], p[1], { ink: k === 0 ? 'fg' : 'line', r: b.dotR() * 1.25 })); }
        var amp = step * .28, pts = [], q;
        if (k === 1) for (q = 0; q <= 40; q++) { var t = q / 40 * TAU; pts.push([home[0][0] + Math.cos(t) * amp, home[0][1] + Math.sin(t) * amp]); } // the first loop: round one dot
        if (k === 2) for (q = 0; q <= 160; q++) { t = q / 160 * TAU; var rr = R + Math.sin(t * n) * amp; pts.push([cx + Math.cos(t - Math.PI / 2 + .5 / n * TAU) * rr, cy + Math.sin(t - Math.PI / 2 + .5 / n * TAU) * rr]); } // the loop repeats
        if (k === 3) for (q = 0; q <= 220; q++) { t = q / 220 * TAU * 2; rr = R + Math.sin(t * n / 2 + (q > 110 ? Math.PI : 0)) * amp; pts.push([cx + Math.cos(t / 2 * 2 - Math.PI / 2) * rr, cy + Math.sin(t / 2 * 2 - Math.PI / 2) * rr]); } // the line crosses
        if (k === 4) for (q = 0; q <= 260; q++) { t = q / 260 * TAU; rr = R + Math.sin(t * n) * amp * .9 + Math.sin(t * n * 2) * amp * .25; pts.push([cx + Math.cos(t - Math.PI / 2) * rr, cy + Math.sin(t - Math.PI / 2) * rr]); } // the full lattice
        if (pts.length) lines.push(b.line(pts, { ink: 'line', w: 4, min: 4, max: 5 }));
        var lx = port ? A.x + A.w * .5 : cx + Rmax + step * .9, ly = port ? cy + Rmax + b.H * .035 + k * b.H * .045 : cy - R;
        if (!port) b.line([[cx + step * .3, ly], [lx - step * .25, ly]], { ink: 'fg2', w: 4, min: 4, max: 4, a: .3, grain: false });
        var lab = K.el('button', 'sh-ring' + (port ? ' sh-ring-list' : ''), c.host, (L[k] && L[k].label) || ''); lab.type = 'button'; lab.style.left = lx + 'px'; lab.style.top = ly + 'px'; c.labels.push(lab);
        lab.setAttribute('aria-pressed', 'false');
        (function (k) { lab.addEventListener('click', function (e) { e.stopPropagation(); toggle(k); }); lab.addEventListener('pointerdown', function (e) { e.stopPropagation(); }); })(k);
        rings.push({ ds: ds, lines: lines, home: home, lab: lab });
      }
      function fall(k, on, animate) { // rings outside k fall apart (dots drift down and go hollow, lines draw back); or return
        rings.forEach(function (rg, j) {
          var out = on && j > k, rnd = K.rng(j + 7);
          rg.lab.setAttribute('aria-pressed', String(on && j === k)); rg.lab.classList.toggle('sh-ring-off', out);
          rg.ds.forEach(function (d, i) {
            var to = out ? { x: rg.home[i][0] + (rnd() - .5) * step * 1.4, y: rg.home[i][1] + step * (.6 + rnd() * 1.6), fill: 0 } : { x: rg.home[i][0], y: rg.home[i][1], fill: 1 };
            if (animate && window.gsap && !c.reduce) gsap.to(d, Object.assign({ duration: out ? .9 : .7, ease: out ? 'power2.in' : 'power3.out', delay: i * .01 }, to)); else Object.assign(d, to);
          });
          rg.lines.forEach(function (L2) { if (animate && window.gsap && !c.reduce) gsap.to(L2, { p1: out ? 0 : 1, duration: .6, ease: 'power2.inOut' }); else L2.p1 = out ? 0 : 1; });
        });
        b.draw();
      }
      function toggle(k) { broken = broken === k ? -1 : k; fall(broken, broken >= 0, true); }
      c.toggle = toggle;
      return { idle: .03, play: function (tl) {
        rings.forEach(function (rg, k) { K.arrive(tl, rg.ds, .2 + k * .35, { each: .015 }); rg.lines.forEach(function (L2) { tl.fromTo(L2, { p1: 0 }, { p1: 1, duration: .9, ease: 'none' }, .4 + k * .35); }); tl.fromTo(rg.lab, { opacity: 0 }, { opacity: 1, duration: .3, clearProps: 'opacity' }, .2 + k * .35); });
        tl.from(centre, { s: 0, duration: .5, ease: 'back.out(2)' }, 0);
        // shown once without a tap: take step one away and the four above it fall; put it back and they return
        tl.call(function () { broken = 0; fall(0, true, true); }, null, 4.6);
        tl.call(function () { broken = -1; fall(0, false, true); }, null, 7.2);
      } };
    });
    return sc;
  };
})(window.PQ = window.PQ || {});
