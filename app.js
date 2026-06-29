/* =========================================================
   IF HISTORY · app orchestration
   ========================================================= */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const els = {
    html: document.documentElement,
    body: document.body,
    form: $("#promptForm"),
    input: $("#promptInput"),
    intro: $("#intro"),
    declassify: $("#declassify"),
    dlog: $("#declassifyLog"),
    dbar: $("#declassifyBar"),
    dossier: $("#dossier"),
    topnav: $("#topnav"),
  };

  /* ---- auto-grow textarea ---- */
  function grow() {
    els.input.style.height = "auto";
    els.input.style.height = Math.min(els.input.scrollHeight, 220) + "px";
  }
  els.input.addEventListener("input", grow);

  /* ---- hints ---- */
  $$("#hints button").forEach((b) =>
    b.addEventListener("click", () => {
      els.input.value = b.dataset.seed;
      grow();
      els.input.focus();
    })
  );

  /* ---- submit ---- */
  els.form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = els.input.value.trim();
    if (!v) {
      els.input.focus();
      els.input.placeholder = "请先说出一句不存在的历史……";
      return;
    }
    run(v);
  });

  /* Enter to submit (Shift+Enter = newline) */
  els.input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      els.form.requestSubmit();
    }
  });

  /* =========================================================
     RUN
     ========================================================= */
  let DATA = null;
  function run(text) {
    DATA = window.IFHistory.generate(text);
    els.html.dataset.state = "dossier";
    startHum();
    declassify(text, () => {
      render(DATA);
      els.intro.hidden = true;
      els.declassify.hidden = true;
      els.dossier.hidden = false;
      els.topnav.hidden = false;
      els.body.dataset.state = "dossier";
      window.scrollTo(0, 0);
      observeReveals();
    });
  }

  /* ---- declassify sequence ---- */
  function declassify(text, done) {
    els.intro.hidden = true;
    els.declassify.hidden = false;
    els.dlog.innerHTML = "";
    const lines = [
      "接收命题 …",
      `> ${text.length > 46 ? text.slice(0, 46) + "…" : text}`,
      "比对平行档案 …",
      "重建时间线 …",
      "冲洗影像底片 …",
      "采集证言 …",
      "登记文物 …",
      "<b>档案建立完成。</b>",
    ];
    let i = 0;
    const total = lines.length;
    const step = () => {
      if (i < total) {
        const d = document.createElement("div");
        d.innerHTML = lines[i];
        els.dlog.appendChild(d);
        els.dbar.style.transition = "width .5s linear";
        els.dbar.style.width = Math.round(((i + 1) / total) * 100) + "%";
        i++;
        setTimeout(step, i === 2 ? 520 : 360 + Math.random() * 220);
      } else {
        setTimeout(done, 620);
      }
    };
    step();
  }

  /* =========================================================
     RENDER
     ========================================================= */
  function render(d) {
    // hero
    $("#heroRef").textContent = "REF — " + d.ref;
    $("#heroTitle").innerHTML = esc(d.title);
    $("#heroTag").textContent = d.tag;
    $("#heroMeta").innerHTML = d.meta
      .map((m) => `<div><b>${esc(m.k)}</b>${esc(m.v)}</div>`)
      .join("");
    $("#colophonRef").textContent = "档案编号 " + d.ref;

    // worldview
    const w = d.worldview;
    $("#worldviewBody").innerHTML =
      `<p class="lead">${w.lead}</p>` +
      w.paras.map((p) => `<p>${esc(p)}</p>`).join("") +
      `<div class="pull">${w.pull.map((x) => `<span>${esc(x.k)}<b>${esc(x.v)}</b></span>`).join("")}</div>`;

    // timeline
    $("#timelineBody").innerHTML = d.timeline
      .map(
        (e) => `<li>
          <span class="dot"></span>
          <span class="yr">${esc(e.year)}</span>
          <div class="ev">
            <h4>${esc(e.title)}</h4>
            <p>${esc(e.desc)}</p>
            <span class="src">${esc(e.src)}</span>
          </div>
        </li>`
      )
      .join("");

    // photos
    $("#photosBody").innerHTML = d.photos
      .map(
        (p) => `<figure class="plate">
          <div class="plate__frame">
            <div class="plate__sprocket plate__sprocket--t">${sprockets()}</div>
            ${p.svg}
            <div class="plate__sprocket plate__sprocket--b">${sprockets()}</div>
            <span class="plate__stamp">${esc(p.ref)}</span>
          </div>
          <figcaption class="plate__cap">
            <h4>${esc(p.title)}</h4>
            <p>${esc(p.cap)}</p>
            <div class="plate__meta"><span>${esc(p.loc)}</span><span>${esc(p.year)} 年</span></div>
          </figcaption>
        </figure>`
      )
      .join("");

    // interviews
    $("#interviewsBody").innerHTML = d.interviews
      .map(
        (v) => `<div class="intv">
          <div class="intv__portrait">${v.svg}</div>
          <div>
            <blockquote>${esc(v.quote)}</blockquote>
            <div class="intv__who"><b>${esc(v.name)}</b><span>${esc(v.role)} · ${esc(v.meta)}</span></div>
          </div>
        </div>`
      )
      .join("");

    // artifacts
    $("#artifactsBody").innerHTML = d.artifacts
      .map(
        (a) => `<div class="arti">
          <div class="arti__obj">${a.svg}</div>
          <span class="arti__cat">${esc(a.cat)}</span>
          <h4>${esc(a.name)}</h4>
          <p>${esc(a.desc)}</p>
          <div class="arti__prov">
            <b>材质</b> ${esc(a.material)}<br>
            <b>状态</b> ${esc(a.state)}<br>
            <b>出处</b> ${esc(a.from)}
          </div>
        </div>`
      )
      .join("");

    setupTrailer(d.trailer);
  }

  function sprockets() {
    let s = "";
    for (let i = 0; i < 22; i++) s += "<i></i>";
    return s;
  }

  /* =========================================================
     SCROLL REVEALS
     ========================================================= */
  let io = null;
  function observeReveals() {
    const targets = $$(".reel, .plate, .intv, .arti, .timeline li");
    targets.forEach((t) => t.classList.add("reveal"));
    if (io) io.disconnect();
    if (!("IntersectionObserver" in window)) {
      targets.forEach((t) => t.classList.add("in"));
      return;
    }
    io = new IntersectionObserver(
      (ents) => {
        ents.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    targets.forEach((t) => io.observe(t));
  }

  /* =========================================================
     TRAILER
     ========================================================= */
  let trailerCards = [];
  function setupTrailer(cards) {
    trailerCards = cards;
    const stage = $("#trailerCards");
    stage.innerHTML = cards
      .map((c) => `<div class="tcard ${c.type}"><p>${c.html}</p></div>`)
      .join("");
  }

  const screen = $("#trailerScreen");
  const playBtn = $("#trailerPlay");
  const skipBtn = $("#trailerSkip");
  const tcEl = $("#trailerTimecode");
  let trailerTimer = null, tcTimer = null;

  // local grain layer for trailer
  (function () {
    const g = document.createElement("div");
    g.className = "grain-local";
    screen.appendChild(g);
    // lift the fullscreen overlay out of #dossier's stacking context so it
    // covers the masthead (otherwise the fixed nav bleeds through)
    document.body.appendChild(screen);
  })();

  playBtn.addEventListener("click", playTrailer);
  skipBtn.addEventListener("click", stopTrailer);

  function playTrailer() {
    screen.hidden = false;
    document.body.classList.add("cinema");
    document.body.style.overflow = "hidden";
    swellHum(true);
    const cards = $$(".tcard", screen);
    cards.forEach((c) => c.classList.remove("show", "out"));
    let i = 0;
    const durs = trailerCards.map((c) =>
      c.type === "title" ? 2600 : c.type === "kicker" ? 1700 : 2100
    );
    let t0 = Date.now();
    if (tcTimer) clearInterval(tcTimer);
    tcTimer = setInterval(() => {
      const s = Math.floor((Date.now() - t0) / 1000);
      tcEl.textContent =
        String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
    }, 250);

    function next() {
      if (i > 0) {
        cards[i - 1].classList.add("out");
        cards[i - 1].classList.remove("show");
      }
      if (i >= cards.length) {
        trailerTimer = setTimeout(stopTrailer, 900);
        return;
      }
      cards[i].classList.add("show");
      const d = durs[i];
      i++;
      trailerTimer = setTimeout(next, d);
    }
    next();
  }

  function stopTrailer() {
    if (trailerTimer) clearTimeout(trailerTimer);
    if (tcTimer) clearInterval(tcTimer);
    $$(".tcard", screen).forEach((c) => c.classList.remove("show", "out"));
    screen.hidden = true;
    document.body.classList.remove("cinema");
    document.body.style.overflow = "";
    swellHum(false);
    tcEl.textContent = "00:00";
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !screen.hidden) stopTrailer();
  });

  /* =========================================================
     PROCEDURAL AMBIENT HUM  (WebAudio — no external file)
     ========================================================= */
  let actx = null, humGain = null, humNodes = [];
  function startHum() {
    if (actx) return;
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      humGain = actx.createGain();
      humGain.gain.value = 0.0;
      humGain.connect(actx.destination);
      [55, 82.4, 110].forEach((f, idx) => {
        const o = actx.createOscillator();
        o.type = "sine";
        o.frequency.value = f;
        const g = actx.createGain();
        g.gain.value = idx === 0 ? 0.5 : 0.18;
        o.connect(g).connect(humGain);
        o.start();
        humNodes.push(o);
      });
      // faint noise bed
      const buf = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.04;
      const noise = actx.createBufferSource();
      noise.buffer = buf; noise.loop = true;
      const nf = actx.createBiquadFilter();
      nf.type = "lowpass"; nf.frequency.value = 320;
      const ng = actx.createGain(); ng.gain.value = 0.5;
      noise.connect(nf).connect(ng).connect(humGain);
      noise.start();
      ramp(0.05, 2);
    } catch (e) { /* audio optional */ }
  }
  function ramp(to, secs) {
    if (!actx || !humGain) return;
    humGain.gain.cancelScheduledValues(actx.currentTime);
    humGain.gain.setValueAtTime(humGain.gain.value, actx.currentTime);
    humGain.gain.linearRampToValueAtTime(to, actx.currentTime + secs);
  }
  function swellHum(on) {
    if (actx && actx.state === "suspended") actx.resume();
    ramp(on ? 0.14 : 0.05, on ? 1.2 : 1.5);
  }

  /* =========================================================
     RESET
     ========================================================= */
  function reset() {
    stopTrailer();
    els.dossier.hidden = true;
    els.topnav.hidden = true;
    els.intro.hidden = false;
    els.html.dataset.state = "intro";
    els.body.dataset.state = "intro";
    ramp(0.03, 1);
    els.input.value = "";
    grow();
    window.scrollTo(0, 0);
    els.input.focus();
  }
  $("#resetBtn").addEventListener("click", reset);
  $("#againBtn").addEventListener("click", reset);

  // smooth nav offset handled by CSS scroll-behavior; nav links work via anchors
})();
