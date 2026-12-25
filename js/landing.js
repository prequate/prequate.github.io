/* Landing pages until 27 Dec: the countdown, one-tap calendar, the orb, and stepping aside when the masterclass opens. Shared by both sites. */
(() => {
  const D = document.body.dataset, START = Date.parse(D.start), END = Date.parse(D.end), OPEN = Date.parse(D.open), $ = s => document.querySelector(s), born = Date.now();
  const set = (k, v) => { const e = $(`[data-${k}]`), t = String(v).padStart(k === "d" ? 1 : 2, "0"); if (e && e.textContent !== t) e.textContent = t; };
  const word = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  let said = "";
  function tick() {
    const now = Date.now(), s = Math.max(0, Math.floor((START - now) / 1000)), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
    set("d", d); set("h", h); set("m", m); set("s", s % 60);
    const u = $(".u-d i"); if (u) u.textContent = d === 1 ? "day" : "days";
    const t = now > END ? "The masterclass has finished." : s ? `Starts in ${word(d, "day")}, ${word(h, "hour")} and ${word(m, "minute")}.` : "The masterclass has started."; if (t !== said) $("[data-say]").textContent = said = t;
    // the server decides when the site opens; a phone whose clock runs fast asks at most once a minute
    if (now >= OPEN && now - born > 60000 + (Math.random() * 20000 | 0)) return location.replace("/");
    setTimeout(tick, 1000 - now % 1000);
  }
  tick();
  if (location.pathname !== "/" && Date.now() >= OPEN) location.replace("/");

  // one tap: iPhones and Macs open the calendar file, everything else opens Google Calendar with it filled in
  const alt = $("[data-cal-alt]"), apple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
  if (alt && !apple) { const g = alt.href; document.querySelectorAll("[data-cal]").forEach(a => { a.href = g; a.target = "_blank"; a.rel = "noopener"; }); alt.href = "/masterclass.ics"; alt.removeAttribute("target"); alt.textContent = "Use another calendar"; }

  // the film: a silent loop on the button while it is on screen, the whole film with sound in a lightbox
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, touch = !matchMedia("(hover:hover)").matches, box = $(".box"), film = box && box.querySelector("video"), loop = $(".reel video");
  if (loop && !calm && !(navigator.connection && navigator.connection.saveData)) new IntersectionObserver(([e]) => { if (!e.isIntersecting) return loop.pause(); if (!loop.src) loop.src = loop.dataset.src; loop.play().catch(() => {}); }).observe(loop);
  if (box) { $("[data-film]").addEventListener("click", () => { box.showModal(); film.play().catch(() => {}); }); box.addEventListener("close", () => film.pause()); box.addEventListener("click", e => { if (e.target === box) box.close(); }); }

  // the report fans open under the pointer or keyboard; with no pointer it opens itself as it reaches the middle of the screen, and so do the faces
  const fan = $(".stack"), mid = (els, cls, m) => { const o = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle(cls, e.isIntersecting)), {rootMargin: m}); els.forEach(e => e && o.observe(e)); };
  if (fan) { if (touch) mid([fan], "fan", "-28% 0px -22% 0px"); else ["pointerenter", "focus"].forEach(t => fan.addEventListener(t, () => fan.classList.add("fan"))), ["pointerleave", "blur"].forEach(t => fan.addEventListener(t, () => fan.classList.remove("fan"))); fan.addEventListener("click", () => fan.classList.toggle("fan", !touch || !fan.classList.contains("fan"))); }
  if (touch) mid([...document.querySelectorAll(".team li")], "near", "-45% 0px -45% 0px");

  // the team's way in: three quick taps on the name at the top ask for the code. The server checks it (middleware.js), not this file
  const key = $(".key"); let taps = [];
  if (key) { $(".top .lk").addEventListener("click", () => { const t = Date.now(); taps = [...taps.filter(x => t - x < 1500), t]; if (taps.length >= 3) { taps = []; key.showModal(); } });
    key.querySelector("[data-no]").addEventListener("click", () => key.close());
    if (new URLSearchParams(location.search).has("code")) { history.replaceState(null, "", location.pathname); key.querySelector("p").textContent = "That code did not work. Try again."; key.showModal(); } }

  // the real tools, live: scroll anywhere, but any tap on something says when it opens
  const KIT = "a,button,input,select,textarea,summary,label,[role=button],[data-open]";
  document.querySelectorAll(".live").forEach(el => { const f = el.querySelector("iframe"), card = el.querySelector(".lock"), home = f.dataset.src.startsWith("/");
    const shut = on => { card.hidden = !on; el.classList.toggle("shut", on); if (on) card.querySelector(".go").focus({preventScroll: true}); };
    el.querySelector("[data-shut]").addEventListener("click", () => shut(false));
    const arm = () => { const w = f.contentWindow; let d; try { d = w.document; } catch (e) { return; }
      if (w.pqArmed || !d.head || d.URL === "about:blank") return; w.pqArmed = true;
      const css = d.createElement("style"); css.textContent = "canvas,svg{filter:grayscale(1) sepia(1) saturate(4) hue-rotate(-14deg)}:root,body,body *{--k-trad:#8a3200!important;--k-alt:#ffb37a!important;--k-emg:#c24600!important;--k-aid:#ff9633!important;--kc:#e05a00!important;--fx-l-k-alternate:#ff9633!important;--fx-l-k-emerging:#c24600!important;--fx-l-good:#b34400!important}.fm-sea{background:#1a0c05!important;filter:grayscale(1) sepia(1) saturate(3) hue-rotate(-14deg)}.fm-sea svg{filter:none}"; d.head.append(css); // orange and its shades only (owner)
      const stop = e => { if (!e.target.closest || !e.target.closest(KIT)) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.type === "click" || e.type === "submit" || (e.type === "mousedown" && e.target.closest("select"))) shut(true); };
      ["click", "mousedown", "submit"].forEach(t => w.addEventListener(t, stop, true));
      w.addEventListener("keydown", e => { if (!["Tab", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(e.key) && e.target.closest(KIT)) { e.preventDefault(); e.stopImmediatePropagation(); if (e.key === "Enter" || e.key === " ") shut(true); } }, true); };
    if (home) f.addEventListener("load", arm); // and from its first moments, so an early tap on a slow phone is caught too
    else addEventListener("message", e => { if (e.source === f.contentWindow && e.origin === new URL(f.dataset.src).origin && e.data === "prequate:locked") shut(true); });
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); f.src = f.dataset.src; if (home) { const t = setInterval(arm, 60); f.addEventListener("load", () => clearInterval(t)); } } }, {rootMargin: "700px"}).observe(el); });

  const cv = $(".orb"); if (cv) orb(cv);
  /* The AINS orb (prequate-ains, design/directions/d-liquid/well.js) in orange only: a lattice of dots bends round a ball of dark glass. */
  function orb(cv) {
    const FRAG = `precision highp float;uniform vec2 size,c,tilt;uniform float px,r,t,mass,phone;
vec3 hue(float a){vec3 k[5];k[0]=vec3(1.,.41,.0);k[1]=vec3(1.,.62,.30);k[2]=vec3(.85,.30,.0);k[3]=vec3(1.,.80,.58);k[4]=vec3(1.,.41,.0);float x=fract(a)*4.;vec3 o=k[0];for(int i=0;i<4;i++)o=mix(o,k[i+1],smoothstep(0.,1.,clamp(x-float(i),0.,1.)));return o;}
float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float dotg(vec2 g,float rad){vec2 u=vec2(g.x+g.y,g.x-g.y)/18.;return length((fract(u)-.5)*18./1.4142);}
void main(){vec2 p=vec2(gl_FragCoord.x,size.y*px-gl_FragCoord.y)/px,d=p-c;float R=r*max(mass,.02),L=length(d),q=max(L,R),a=atan(d.y,d.x),x=R/q;
 float s=q-R*x*.93,tw=a+1.15*x*x*mass+.12*sin(t*.23)*x*x;vec2 g=c+s*vec2(cos(tw),sin(tw))+vec2(cos(t*.05),sin(t*.05))*4.*x;
 float near=pow(x,1.5)*mass,rad=mix(.75,2.5,near),f=dotg(g,rad),dv=smoothstep(rad+.75,rad-.35,f),sf=exp(-f*f/(rad*rad*7.))*near;
 vec3 col=hue(a/6.28318+t*.012);float left=mix(smoothstep(.10,.60,p.x/size.x),1.,phone),quiet=mix(mix(1.,.2,1.-smoothstep(.40,.56,p.x/size.x)),mix(.07,1.,exp(-max(L-R,0.)/22.)),phone);
 vec3 o=vec3(1.,.72,.5)*dv*.16*quiet;o+=(mix(col,vec3(1.,.9,.8),.4)*dv*1.5+col*sf*.9)*near*1.25*quiet*mix(.35,1.,left);
 float h=max(L-R,0.);o+=col*(exp(-h/(r*.13))*.6+exp(-h/(r*.42))*.28*(1.-.6*phone))*mass*left;
 if(L<R){vec2 n=d/R+tilt*.05;float z=sqrt(max(0.,1.-dot(d,d)/(R*R))),e=pow(1.-z,2.6);vec2 b=c+d*(.55+.75*z*z)*1.25+vec2(t*5.,0.);float bf=dotg(b,1.);
  o=vec3(.050,.020,.007);o+=hue(a/6.28318+.12+t*.015)*e*1.15;                                   // the rim gathers light
  o+=vec3(1.,.42,.05)*pow(max(0.,n.y),2.2)*pow(1.-z,.75)*1.15;                                    // light coming up through the base
  o+=vec3(1.,.55,.2)*smoothstep(1.7,.5,bf)*(.10+.55*e);                                           // the lattice, seen through the glass
  vec2 k=n-vec2(-.46,-.62);k=vec2(k.x*.8+k.y*-.6,k.x*.6+k.y*.8);o+=vec3(1.,.93,.86)*exp(-(k.x*k.x/.045+k.y*k.y/.0055))*.62; // window
  vec2 w=n-vec2(.55,.60);o+=vec3(1.,.8,.6)*exp(-dot(w,w)/.004)*.55;}
 o+=vec3(1.,.86,.72)*exp(-pow((L-R)/(r*.007+.6),2.))*.8*mass;
 o=1.-exp(-o*1.25);o+=(rnd(p+fract(t))-.5)*.03*smoothstep(0.,.12,o.r);gl_FragColor=vec4(o+vec3(.043,.020,.008)*(1.-o),1.);}`;
    const gl = cv.getContext("webgl", {antialias: false, alpha: false}); if (!gl) return;
    const pr = gl.createProgram(); for (const [k, src] of [[gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); }
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn("orb", gl.getShaderInfoLog(gl.getAttachedShaders(pr)[1])); return; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n), u = {}; ["size", "c", "tilt", "px", "r", "t", "mass", "phone"].forEach(n => { u[n] = U(n); });
    const still = matchMedia("(prefers-reduced-motion:reduce)").matches, tilt = [0, 0], want = [0, 0]; let on = true, raf = 0, t0 = 0, slow = 0, last = 0, dens = Math.min(devicePixelRatio || 1, 1.5);
    function draw(now) {
      raf = 0; if (!t0) t0 = now; const t = (now - t0) / 1000, box = cv.getBoundingClientRect(), k = $(".clock").getBoundingClientRect(), w = Math.round(box.width * dens), h = Math.round(box.height * dens);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      tilt.forEach((v, i) => { tilt[i] += (want[i] - v) * .06; });
      gl.uniform2f(u.size, box.width, h / dens); gl.uniform2f(u.c, k.left - box.left + k.width / 2, k.top - box.top + k.height / 2); gl.uniform2f(u.tilt, tilt[0], tilt[1]);
      gl.uniform1f(u.px, dens); gl.uniform1f(u.r, k.width / 2 * .97); gl.uniform1f(u.t, still ? 8 : t + 8); gl.uniform1f(u.mass, still ? 1 : 1 - Math.pow(1 - Math.min(1, t / 1.5), 4)); gl.uniform1f(u.phone, innerWidth <= 760 ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3); cv.classList.add("is-on");
      if (last && now - last > 40 && now - last < 400 && ++slow > 20 && dens > .75) { dens = Math.max(.75, dens * .75); slow = 0; } last = now; // a slow phone gets a softer picture, not a stutter
      if (on && !still) go();
    }
    const go = () => { if (!raf) raf = requestAnimationFrame(draw); };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; last = 0; if (on) go(); }).observe(cv);
    addEventListener("resize", go); if (matchMedia("(hover:hover)").matches) addEventListener("pointermove", e => { want[0] = e.clientX / innerWidth * 2 - 1; want[1] = e.clientY / innerHeight * 2 - 1; }, {passive: true});
    if (document.fonts) document.fonts.ready.then(go); go();
  }
})();
