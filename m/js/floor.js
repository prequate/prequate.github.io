// owner: C1
// The one WebGL floor (plan 2.6): wet stone at dawn. Stage only, raw WebGL, one fragment shader under 80 lines.
// Everywhere else (phones, free scroll, no WebGL, reduced motion) the canvas wears the CSS floor (fx.css .fx-floor-css).
// It runs at 30 frames a second at DPR 1.25 or less, pauses when the tab is hidden, fades out on the page surface,
// and holds still on a `still` stop. Self-mounts on #floor. PQ.floor(canvas) -> {draw, wet, tilt, stop}.
(function (PQ) {
  'use strict';
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = [
    'precision mediump float;',
    'uniform vec2 R;uniform float T,W,Tl;uniform vec3 cF,cF2,cO,cL,cA;',
    'float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);',
    '  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'float fb(vec2 p){float v=0.,a=.5;for(int k=0;k<4;k++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}',
    'void main(){',
    '  vec2 uv=gl_FragCoord.xy/R, q=(gl_FragCoord.xy-.5*R)/R.y;',
    '  q.y+=Tl*.08;',
    '  float g=fb(q*7.),g2=fb(q*26.+3.1),slab=fb(q*1.6+.4);',               // stone: big slabs, grain, fine pores
    '  vec3 col=mix(cF,cF2,smoothstep(.35,.8,slab)*.55+g*.25);',
    '  col*=.9+.18*g2;',
    '  float wet=smoothstep(.42,.62,fb(q*2.2+vec2(T*.012,-T*.008)))*W;',      // where the floor is wet (drifts slowly)
    '  vec2 e=vec2(.004,0.);',
    '  vec3 nr=normalize(vec3(fb(q*7.+e.xy)-g,fb(q*7.+e.yx)-g,.06));',        // a normal from the grain
    '  vec3 L=normalize(vec3(-.55,.6,.6)),V=vec3(0,0,1),H=normalize(L+V);',
    '  float sp=pow(max(dot(nr,H),0.),38.)*wet;',
    '  float sheen=smoothstep(.9,.0,length(q-vec2(-.25+sin(T*.03)*.05,.32)))*wet;', // dawn light caught in the wet patch
    '  col=mix(col,col*.72,wet*.5);',                                         // wet stone is darker
    '  col+=cA*sp*.35+cA*sheen*.06;',
    '  col+=cA*.035*smoothstep(.5,0.,length(q-vec2(-.28,-.12)));',            // two soft pools of light
    '  col+=cL*.02*smoothstep(.45,0.,length(q-vec2(.5,.22)));',
    '  float band=smoothstep(.06,.0,uv.y+(g-.5)*.02);',                        // the red oxide band at the edge
    '  col=mix(col,cO*(.8+.3*g),band*.75);',
    '  col*=1.-.32*pow(length(uv-.5)*1.25,2.2);',                             // a finite patch, darker at the edges
    '  gl_FragColor=vec4(col,1.);',
    '}'
  ].join('\n');

  function rgb(v) {
    var c = document.createElement('canvas').getContext('2d'); c.fillStyle = v || '#000'; c.fillRect(0, 0, 1, 1);
    var d = c.getImageData(0, 0, 1, 1).data; return [d[0] / 255, d[1] / 255, d[2] / 255];
  }
  function tok(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

  function software() { // asked on a throwaway canvas, so the floor canvas never holds a context it will not use
    try {
      var g = document.createElement('canvas').getContext('webgl'); if (!g) return true;
      var d = g.getExtension('WEBGL_debug_renderer_info'), rn = d ? String(g.getParameter(d.UNMASKED_RENDERER_WEBGL)) : '';
      var l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext();
      return /swiftshader|llvmpipe|software|basic render/i.test(rn);
    } catch (e) { return true; }
  }

  PQ.floor = function (canvas) {
    var api = { draw: function () {}, wet: function () {}, tilt: function () {}, stop: function () {}, ok: false };
    canvas.classList.add('fx-floor', 'fx-floor-css');
    if (software()) return api; // no GPU: the shader would eat the frame budget, so the CSS floor stays
    var gl = null;
    try { gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); } catch (e) { gl = null; }
    if (!gl) return api;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
    var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS); if (!vs || !fs) return api;
    var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return api;
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['R', 'T', 'W', 'Tl', 'cF', 'cF2', 'cO', 'cL', 'cA'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    function colours() {
      gl.uniform3fv(U.cF, rgb(tok('--floor') || '#17110F')); gl.uniform3fv(U.cF2, rgb(tok('--floor-2') || '#241815'));
      gl.uniform3fv(U.cO, rgb(tok('--oxide') || '#7A2E22')); gl.uniform3fv(U.cL, rgb(tok('--line') || '#FF8A1F')); gl.uniform3fv(U.cA, rgb(tok('--flour') || '#F4EFE4'));
    }
    colours();
    var st = { wet: 1, tilt: 0, t0: performance.now(), frozen: 0, held: 0, raf: 0, on: false, last: 0 };
    function size() {
      var d = Math.min(window.devicePixelRatio || 1, 1.25), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    }
    function draw(t) {
      size();
      var sec = st.frozen ? st.held : (t - st.t0) / 1000;
      gl.uniform2f(U.R, canvas.width, canvas.height); gl.uniform1f(U.T, sec); gl.uniform1f(U.W, st.wet); gl.uniform1f(U.Tl, st.tilt);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function loop(t) {
      if (!st.on) return;
      st.raf = requestAnimationFrame(loop);
      if (document.hidden || t - st.last < 31) return; // 30 frames a second is plenty for drifting water
      st.last = t; draw(t);
    }
    api.ok = true;
    api.draw = function (t) { draw(t == null ? performance.now() : t); };
    api.wet = function (v) { st.wet = Math.max(0, Math.min(1, +v || 0)); };
    api.tilt = function (v) { st.tilt = +v || 0; };
    api.freeze = function (on) { if (on && !st.frozen) st.held = (performance.now() - st.t0) / 1000; st.frozen = on ? 1 : 0; if (on) draw(performance.now()); };
    api.start = function () { if (st.on) return; st.on = true; canvas.classList.remove('fx-floor-css'); st.raf = requestAnimationFrame(loop); };
    api.stop = function () { st.on = false; cancelAnimationFrame(st.raf); canvas.classList.add('fx-floor-css'); };
    api.colours = colours;
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); api.stop(); api.ok = false; });
    return api;
  };

  // Self-mount: stage mode with WebGL runs the shader; everything else keeps the CSS floor.
  function mount() {
    var cv = document.getElementById('floor'); if (!cv || cv.pqMounted) return; cv.pqMounted = true;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function stage() { return document.documentElement.getAttribute('data-mode') === 'stage'; }
    var F = null;
    cv.classList.add('fx-floor', 'fx-floor-css');
    function apply() { // the WebGL context is made only on the stage
      if (!F && stage()) F = cv.pqFloor = PQ.floor(cv);
      if (!F) return;
      if (F.ok && stage() && !reduce) F.start(); else { F.stop(); if (F.ok && stage()) F.draw(); }
    }
    apply();
    if (!PQ.bus) return;
    PQ.bus.on('mode:change', apply);
    PQ.bus.on('theme:change', function (d) { cv.classList.toggle('fx-off', !!d && d.to === 'page'); });
    PQ.bus.on('deck:enter', function (d) {
      var s = d && (PQ.SLIDES || []).find(function (x) { return x.n === d.n; }); if (!s) return;
      cv.classList.toggle('fx-off', s.theme === 'page' && !s.then);
      if (F && F.freeze) F.freeze(s.fx === 'still');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})(window.PQ = window.PQ || {});
