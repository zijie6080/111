/* =========================================================
   IF HISTORY · content engine
   Turns one counterfactual sentence into a documentary dossier.
   Deterministic per-input (same sentence → same archive).
   ========================================================= */
(function (global) {
  "use strict";

  /* ---------- seeded RNG ---------- */
  function hashStr(s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeR(seed) {
    const rnd = mulberry32(seed);
    return {
      f: rnd,
      i: (a, b) => a + Math.floor(rnd() * (b - a + 1)),
      pick: (arr) => arr[Math.floor(rnd() * arr.length)],
      chance: (p) => rnd() < p,
      shuffle: (arr) => {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(rnd() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      },
      sample: (arr, n) => {
        const a = arr.slice();
        const out = [];
        for (let k = 0; k < n && a.length; k++) {
          out.push(a.splice(Math.floor(rnd() * a.length), 1)[0]);
        }
        return out;
      },
    };
  }

  /* ---------- input analysis ---------- */
  const THEMES = {
    space:   { kw: ["火星","月球","太空","宇宙","星","卫星","登月","飞船","轨道","行星","mars","moon","space","star","rocket","orbit"], hue: 210, label: "星际纪元", domain: "深空" },
    empire:  { kw: ["帝国","王朝","君士坦丁","罗马","王国","皇帝","拜占庭","殖民","帝","empire","rome","king","dynasty","throne"], hue: 30, label: "帝国残响", domain: "都城" },
    tech:    { kw: ["印刷","机器","电","蒸汽","计算","互联网","人工智能","发明","科技","机械","print","steam","machine","computer","ai","engine"], hue: 150, label: "机械世纪", domain: "工坊" },
    nature:  { kw: ["深海","海洋","森林","冰","气候","洪水","地球","自然","物种","ocean","sea","forest","ice","climate","flood"], hue: 185, label: "潮汐之下", domain: "海域" },
    war:     { kw: ["战争","战","革命","军队","核","起义","冲突","war","revolution","army","nuclear","battle","empirefall"], hue: 0, label: "灰烬编年", domain: "前线" },
    culture: { kw: ["语言","宗教","音乐","诗","艺术","文字","神","信仰","language","music","poem","art","god","faith"], hue: 280, label: "回声世代", domain: "圣所" },
  };

  function analyze(raw) {
    const text = (raw || "").toLowerCase();
    let best = null, bestScore = 0;
    for (const key in THEMES) {
      let score = 0;
      for (const k of THEMES[key].kw) if (text.includes(k)) score += 1;
      if (score > bestScore) { bestScore = score; best = key; }
    }
    const themeKey = best || "empire";
    // year
    const ym = raw.match(/(\d{3,4})\s*(?:年|s|AD|CE)?/i);
    let baseYear = ym ? parseInt(ym[1], 10) : null;
    if (!baseYear || baseYear < 1 || baseYear > 2999) baseYear = null;
    // subject phrase: first 14 chars trimmed, or detected nouns
    return { themeKey, theme: THEMES[themeKey], baseYear, raw: raw.trim() };
  }

  /* ---------- vocab pools ---------- */
  const PLACES = ["奥斯特兰","北纬港","新拜占庭","灰湾","子午城","赭石高原","落雪边境","第七环带","静默海岸","铜门关","琥珀盆地","西经废墟","白盐谷","长夜群岛"];
  const INSTS = ["中央档案院","记忆保存局","第三纪事委员会","环带博物馆","沉默纪念馆","时序研究所","公共影像馆","遗址登记处"];
  const SURNAMES = ["林","沈","Vael","Aro","Demir","Lindqvist","河野","Marek","Okonkwo","Sá","伊万诺娃","Brandt"];
  const GIVEN = ["以撒","Mira","奥兰","Theo","Haldóra","József","岚","Selin","Cosmo","Ines","Tariq","薇拉"];
  const ROLES_BASE = ["最后的见证者","档案管理员","退役工程师","边境历史学家","口述史记录人","遗址守护人","前政务官","流亡诗人"];

  function name(R) {
    return R.pick(GIVEN) + "·" + R.pick(SURNAMES);
  }

  function ref(R) {
    const a = "ABCDEFGHJKLMNPRTUVWXY";
    return a[R.i(0,a.length-1)] + a[R.i(0,a.length-1)] + "-" + R.i(100,999) + "/" + R.i(10,99);
  }

  /* ---------- worldview ---------- */
  function buildWorldview(R, A) {
    const place = R.pick(PLACES);
    const era = A.theme.label;
    const divergeYear = A.baseYear || R.i(1100, 1980);
    const verbs = ["改写了","推翻了","悄然抹去了","永远封存了","重新缝合了","倒转了"];
    const conseq = {
      space: ["人类的目光从未离开过星空","地表的城市学会了仰望","引力成为最后的边界"],
      empire: ["权力的版图从未真正合拢","王座的阴影笼罩了每一代人","边境与中心的界线被反复涂改"],
      tech: ["每一件工具都成了一种信仰","机器先于人理解了时间","进步的代价被悄悄归档"],
      nature: ["人类学会了在水位线下生活","季节本身成为政治","土地与潮汐重新谈判了边界"],
      war: ["和平成了需要被考证的传说","每一代人都在清点灰烬","纪念取代了庆祝"],
      culture: ["记忆只能口耳相传","文字成为奢侈的禁术","声音是唯一可信的档案"],
    }[A.themeKey];

    const lead = `如果——<em>${A.raw || "那一刻"}</em>——那么我们今天所站立的世界，将不再是同一个世界。`;
    const p1 = `${divergeYear} 年，历史在 ${place} 出现了一道几乎无人察觉的裂缝。它 ${R.pick(verbs)} 此后数个世纪的走向，开启了一段被后世称为「${era}」的漫长岁月。`;
    const p2 = `在这条分岔的时间线里，${R.pick(conseq)}。${R.pick(INSTS)} 用了三代人的时间，才把散落的碎片重新拼成一份可供阅读的档案——也就是你正在翻阅的这一份。`;
    const p3 = `本馆不评判这段历史的真伪。我们只负责保存：保存那些本不该存在、却又如此完整的证据。`;

    return {
      lead, paras: [p1, p2, p3],
      pull: [
        { k: "分岔之年", v: divergeYear + " 年" },
        { k: "纪元", v: era },
        { k: "首要现场", v: place },
        { k: "档案来源", v: R.pick(INSTS) },
      ],
      place, divergeYear, era,
    };
  }

  /* ---------- timeline ---------- */
  function buildTimeline(R, A, W) {
    const start = W.divergeYear;
    const span = R.pick([8, 15, 22, 40, 70]);
    const n = R.i(6, 7);
    const titlePools = {
      space: ["第一束信号","失重的议会","红土上的旗","归航者条约","深空移民潮","引力的终结","星图重绘","最后一次仰望"],
      empire: ["未陷落的城墙","双王并立","边境的沉默","紫袍诏令","长治的代价","继承之争","版图合拢之夜","残响纪元开启"],
      tech: ["第一台原型","禁止的图纸","工坊大火","机械公会成立","进步法案","被归档的发明","齿轮之春","机器的沉默"],
      nature: ["水位线越过堤坝","下沉的首都","潮汐议会","深海聚落","咸水迁徙","新的海岸线","季节的政变","水下纪元"],
      war: ["第一声警报","停战的废墟","灰烬清点","纪念法令","沉默的一代","重建的裂缝","和平之疑","编年终章"],
      culture: ["禁字令","吟游者公会","口述大典","失传的字母","声音档案馆","记忆世代","回声协定","无字之书"],
    }[A.themeKey];

    const titles = R.shuffle(titlePools).slice(0, n);
    const out = [];
    let y = start;
    for (let i = 0; i < n; i++) {
      const ev = {
        year: y,
        title: titles[i],
        desc: timelineDesc(R, A, titles[i], W),
        src: `档案 ${ref(R)} · ${R.pick(INSTS)}`,
      };
      out.push(ev);
      y += R.i(Math.max(1, Math.floor(span / n / 2)), Math.ceil(span / n) + R.i(1, 4));
    }
    return out;
  }
  function timelineDesc(R, A, title, W) {
    const actors = [name(R), `${W.place} 议会`, R.pick(INSTS), "无名的目击者群体", `${R.pick(PLACES)} 的居民`];
    const moods = ["在毫无预兆的情况下", "经过长达数年的酝酿", "几乎被同代人忽略", "在一片争议声中", "悄无声息地"];
    const acts = ["改变了官方记载的口径", "促成了一份至今仍被引用的协定", "留下了第一批可供考证的影像", "重新定义了人们对时间的感受", "被后世反复重述、却从未被证实"];
    return `${R.pick(moods)}，${R.pick(actors)} ${R.pick(acts)}。这一事件被视为「${title}」的核心节点。`;
  }

  /* ---------- documentary photos (procedural SVG) ---------- */
  function buildPhotos(R, A, W) {
    const kinds = R.shuffle(["crowd", "monument", "landscape", "machine"]).slice(0, 3);
    const titles = {
      crowd: ["人群，无名","集会，未署日期","等待的队列","广场，黄昏"],
      monument: ["纪念碑，残存","门，已封","塔的剪影","界碑"],
      landscape: ["边境，远眺","地平线档案","荒原，第七区","海岸线"],
      machine: ["装置，编号缺失","机器，停摆","原型，残件","引擎室"],
    };
    return kinds.map((k) => {
      const yr = R.i(W.divergeYear, W.divergeYear + 60);
      return {
        kind: k,
        svg: scene(R, A, k),
        title: R.pick(titles[k]),
        cap: photoCap(R, A, k),
        loc: R.pick(PLACES),
        year: yr,
        ref: ref(R),
      };
    });
  }
  function photoCap(R, A, k) {
    const c = {
      crowd: ["未能确认在场者身份。底片边缘有水渍。", "据信摄于纪元中期。声音已遗失。", "人群朝向画面之外的某物。原因不明。"],
      monument: ["结构现已不存。仅余此影像。", "铭文经数次涂改，已无法辨认。", "守护者拒绝说明其用途。"],
      landscape: ["地平线之外的区域未列入档案。", "该地貌在后续地图中消失。", "拍摄者徒步七日方抵此处。"],
      machine: ["运转原理至今无人复原。", "随附图纸已被列为禁阅。", "停摆于某个无人记录的清晨。"],
    }[k];
    return R.pick(c);
  }

  /* ---------- interviews ---------- */
  function buildInterviews(R, A, W) {
    const n = R.i(2, 3);
    const roles = R.shuffle(ROLES_BASE).slice(0, n);
    const quotes = {
      space: ["我们抬头的时候，地面已经不重要了。","他们说星星是终点，可对我们来说那只是门廊。","失重让人诚实——没有什么能藏在桌底。"],
      empire: ["城墙没有倒，倒的是我们以为它会倒的那种想象。","我侍奉过三位君主，却从未见过真正的边境。","权力像潮水，退去时才看清谁站在哪里。"],
      tech: ["那台机器比我们都先学会了耐心。","他们烧掉图纸的那天，我闻到了未来的味道。","进步不疼，归档才疼。"],
      nature: ["我们没有失去土地，我们学会了和水分享它。","潮水涨到议会门口那天，争论才真正开始。","在水下，城市说话的方式变了。"],
      war: ["和平这个词，我得查档案才敢用。","我们清点灰烬，是为了记住它曾经是房子。","沉默的一代不是不说话，是没人记录。"],
      culture: ["禁止文字之后，我们开始用旋律记账。","一首歌能装下一整个王朝，只要你唱得够慢。","遗忘是会传染的，所以我们才唱。"],
    }[A.themeKey];
    const qs = R.shuffle(quotes);
    return roles.map((role, i) => {
      const nm = name(R);
      return {
        name: nm,
        role: role + " · " + R.pick(PLACES),
        quote: qs[i % qs.length],
        svg: portrait(R, A, i),
        meta: `采访编号 ${ref(R)}`,
      };
    });
  }

  /* ---------- artifacts ---------- */
  function buildArtifacts(R, A, W) {
    const n = R.i(3, 4);
    const objs = {
      space: ["返航者徽章","失重时钟","星图残片","深空配给罐"],
      empire: ["紫袍残片","双王印玺","边境界碑拓本","未发出的诏书"],
      tech: ["禁阅图纸卷","齿轮原型","工坊门牌","机械公会徽记"],
      nature: ["咸水迁徙图","下沉首都的门钥","潮汐议会木牌","防水信函匣"],
      war: ["停战哨钟","灰烬样本瓶","纪念法令拓片","无名者名录册"],
      culture: ["禁字令石板","吟游者乐谱","口述大典残卷","失传字母表"],
    }[A.themeKey];
    const chosen = R.shuffle(objs).slice(0, n);
    const mats = ["黄铜与陶","炭化木","盐结晶与纸","氧化银","未知合金","羊皮与蜡"];
    const states = ["完整，表面有磨痕","残缺约三成","经修复，接缝可见","风化严重","保存极佳，原因不明"];
    const descPool = R.sample(
      ["出处不明，被认为属于纪元早期的日常用具。","其功能在当代文献中有截然相反的两种记载。","入藏时附有一行手写注记，墨迹已无法辨认。","曾长期被误认为赝品，后经比对确认为同期遗物。","与同批出土的其余物件风格迥异，疑为外来。","表面残留的符号尚未被任何学者破译。"],
      n
    );
    return chosen.map((nm, i) => ({
      cat: "藏品 No. " + R.i(1000, 9999) + "·" + String.fromCharCode(65 + R.i(0, 5)),
      name: nm,
      svg: artifactArt(R, A, i),
      desc: `${nm}：${descPool[i]}`,
      material: R.pick(mats),
      state: R.pick(states),
      from: `${R.pick(PLACES)} · ${R.i(W.divergeYear, W.divergeYear + 80)} 年`,
    }));
  }

  /* ---------- trailer ---------- */
  function buildTrailer(R, A, W) {
    const cards = [];
    cards.push({ type: "kicker", html: `${R.pick(INSTS)} · 呈现` });
    cards.push({ type: "line", html: `如果历史<br>在 <em>${W.divergeYear}</em> 年转向——` });
    cards.push({ type: "line", html: A.raw ? `「${A.raw}」` : "那一句从未发生的话" });
    cards.push({ type: "kicker", html: "于是，一个世界被记录下来" });
    cards.push({ type: "line", html: `<em>${W.era}</em>` });
    cards.push({ type: "line", html: "证据仍在。<br>记忆尚存。" });
    cards.push({ type: "title", html: "IF HISTORY" });
    cards.push({ type: "kicker", html: "不曾发生 · 却已归档" });
    return cards;
  }

  /* =========================================================
     PROCEDURAL SVG ART  (duotone, archival)
     ========================================================= */
  function palette(R, A, shift) {
    const h = (A.theme.hue + (shift || 0) + R.i(-12, 12) + 360) % 360;
    return {
      dark: `hsl(${h},14%,7%)`,
      mid: `hsl(${h},16%,${R.i(20, 30)}%)`,
      hi: `hsl(${h},22%,${R.i(55, 70)}%)`,
      sky: `hsl(${h},10%,${R.i(12, 22)}%)`,
    };
  }
  function svgWrap(inner, id) {
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1">
          ${inner.grad}
        </linearGradient>
        <radialGradient id="v${id}" cx="50%" cy="42%" r="75%">
          <stop offset="55%" stop-color="rgba(0,0,0,0)"/><stop offset="100%" stop-color="rgba(0,0,0,.65)"/>
        </radialGradient>
      </defs>
      ${inner.body}
      <rect width="400" height="300" fill="url(#v${id})"/>
    </svg>`;
  }
  let _id = 0;

  function scene(R, A, kind) {
    const p = palette(R, A);
    const id = ++_id;
    const grad = `<stop offset="0" stop-color="${p.sky}"/><stop offset="1" stop-color="${p.dark}"/>`;
    let body = `<rect width="400" height="300" fill="url(#g${id})"/>`;
    // soft sun/haze
    const sx = R.i(60, 340), sy = R.i(40, 110);
    body += `<circle cx="${sx}" cy="${sy}" r="${R.i(30,70)}" fill="${p.hi}" opacity="0.12"/>`;

    if (kind === "landscape") {
      let path = `M0 ${R.i(150,200)}`;
      for (let x = 0; x <= 400; x += 40) path += ` L${x} ${R.i(150,210)}`;
      path += ` L400 300 L0 300 Z`;
      body += `<path d="${path}" fill="${p.mid}" opacity="0.8"/>`;
      body += `<path d="${path}" fill="${p.dark}" opacity="0.5" transform="translate(0,40)"/>`;
    } else if (kind === "monument") {
      const bw = R.i(40, 70), bx = 200 - bw / 2, bh = R.i(130, 200);
      body += `<rect x="${bx}" y="${300 - bh}" width="${bw}" height="${bh}" fill="${p.dark}"/>`;
      body += `<polygon points="${bx},${300-bh} ${bx+bw},${300-bh} 200,${300-bh-40}" fill="${p.mid}"/>`;
      body += `<rect x="0" y="250" width="400" height="50" fill="${p.dark}"/>`;
    } else if (kind === "machine") {
      for (let i = 0; i < R.i(3, 5); i++) {
        const cx = R.i(70, 330), cy = R.i(120, 220), r = R.i(18, 46);
        body += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${p.hi}" stroke-width="${R.i(2,5)}" opacity="0.55"/>`;
        body += `<circle cx="${cx}" cy="${cy}" r="${r*0.4}" fill="${p.mid}"/>`;
      }
      body += `<rect x="0" y="255" width="400" height="45" fill="${p.dark}"/>`;
    } else { // crowd
      body += `<rect x="0" y="235" width="400" height="65" fill="${p.dark}"/>`;
      for (let i = 0; i < R.i(28, 46); i++) {
        const x = R.i(0, 400), h = R.i(18, 40), w = R.i(5, 9);
        body += `<rect x="${x}" y="${236 - h}" width="${w}" height="${h}" rx="${w/2}" fill="${p.dark}" opacity="${(R.f()*0.5+0.4).toFixed(2)}"/>`;
        body += `<circle cx="${x + w/2}" cy="${236 - h}" r="${w*0.7}" fill="${p.dark}" opacity="0.7"/>`;
      }
    }
    // scratches
    for (let i = 0; i < R.i(2, 5); i++) {
      const x = R.i(0, 400);
      body += `<line x1="${x}" y1="0" x2="${x + R.i(-8,8)}" y2="300" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>`;
    }
    return svgWrap({ grad, body }, id);
  }

  function portrait(R, A, i) {
    const p = palette(R, A, 40);
    const id = ++_id;
    const grad = `<stop offset="0" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.dark}"/>`;
    let body = `<rect width="400" height="300" fill="url(#g${id})"/>`;
    // shoulders + head silhouette
    const cx = 200;
    body += `<path d="M${cx-120} 300 Q${cx} 150 ${cx+120} 300 Z" fill="${p.dark}"/>`;
    body += `<ellipse cx="${cx}" cy="135" rx="${R.i(48,60)}" ry="${R.i(58,70)}" fill="${p.dark}"/>`;
    // rim light
    body += `<path d="M${cx+10} 80 Q${cx+58} 120 ${cx+48} 190" fill="none" stroke="${p.hi}" stroke-width="3" opacity="0.4"/>`;
    body += `<line x1="40" y1="0" x2="60" y2="300" stroke="rgba(255,255,255,0.05)"/>`;
    return svgWrap({ grad, body }, id);
  }

  function artifactArt(R, A, i) {
    const p = palette(R, A, -30);
    const id = ++_id;
    const grad = `<stop offset="0" stop-color="${p.sky}"/><stop offset="1" stop-color="#050505"/>`;
    let body = `<rect width="400" height="300" fill="url(#g${id})"/>`;
    const cx = 200, cy = 150;
    const shape = R.i(0, 3);
    if (shape === 0) { // disc / seal
      body += `<circle cx="${cx}" cy="${cy}" r="78" fill="${p.mid}"/>`;
      body += `<circle cx="${cx}" cy="${cy}" r="78" fill="none" stroke="${p.hi}" stroke-width="2" opacity="0.6"/>`;
      for (let a = 0; a < 12; a++) {
        const ang = (a / 12) * Math.PI * 2;
        body += `<line x1="${cx + Math.cos(ang)*40}" y1="${cy + Math.sin(ang)*40}" x2="${cx + Math.cos(ang)*70}" y2="${cy + Math.sin(ang)*70}" stroke="${p.hi}" stroke-width="2" opacity="0.5"/>`;
      }
    } else if (shape === 1) { // tablet
      body += `<rect x="${cx-58}" y="${cy-78}" width="116" height="156" rx="6" fill="${p.mid}"/>`;
      for (let l = 0; l < 6; l++) body += `<rect x="${cx-40}" y="${cy-55 + l*22}" width="${R.i(40,80)}" height="4" fill="${p.dark}"/>`;
    } else if (shape === 2) { // key
      body += `<circle cx="${cx}" cy="${cy-40}" r="30" fill="none" stroke="${p.hi}" stroke-width="12"/>`;
      body += `<rect x="${cx-6}" y="${cy-12}" width="12" height="90" fill="${p.hi}"/>`;
      body += `<rect x="${cx}" y="${cy+50}" width="22" height="10" fill="${p.hi}"/>`;
      body += `<rect x="${cx}" y="${cy+66}" width="16" height="10" fill="${p.hi}"/>`;
    } else { // vessel
      body += `<path d="M${cx-46} ${cy-60} L${cx+46} ${cy-60} L${cx+34} ${cy+70} L${cx-34} ${cy+70} Z" fill="${p.mid}"/>`;
      body += `<ellipse cx="${cx}" cy="${cy-60}" rx="46" ry="12" fill="${p.hi}" opacity="0.7"/>`;
    }
    body += `<circle cx="${cx}" cy="${cy}" r="120" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="40"/>`;
    return svgWrap({ grad, body }, id);
  }

  /* =========================================================
     PUBLIC
     ========================================================= */
  function generate(raw) {
    const A = analyze(raw);
    const seed = hashStr((raw || "if-history").trim().toLowerCase());
    const R = makeR(seed || 1);
    _id = 0;
    const W = buildWorldview(R, A);
    return {
      ref: ref(R),
      title: titleFor(R, A, W),
      tag: tagFor(R, A, W),
      meta: W.pull,
      worldview: W,
      timeline: buildTimeline(R, A, W),
      photos: buildPhotos(R, A, W),
      interviews: buildInterviews(R, A, W),
      artifacts: buildArtifacts(R, A, W),
      trailer: buildTrailer(R, A, W),
    };
  }

  function titleFor(R, A, W) {
    const forms = [
      `${W.era}`,
      `当 ${W.divergeYear} 年改写之后`,
      `${W.place} 之外的世界`,
      `不曾发生的 ${W.divergeYear}`,
    ];
    return R.pick(forms);
  }
  function tagFor(R, A, W) {
    return `一部关于「${A.raw || "另一种可能"}」的纪录片。由一句不存在的历史，生成一座完整的档案馆。`;
  }

  global.IFHistory = { generate };
})(window);
