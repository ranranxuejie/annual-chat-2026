/**
 * Slides 5-8: Monthly Tide & Busiest Day, 24h Star-Ring & Midnight, Adaptive Calls/Media, Tacit Lab.
 */
import { launchConfetti } from "./deck.js";
import { icon } from "./icons.js";
import { esc } from "./slides_intro.js";

function fmtDuration(sec) {
  const s = Math.max(0, Math.round(sec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}小时${m}分`;
  if (m > 0) return `${m}分${s % 60}秒`;
  return `${s}秒`;
}

export function buildMonthlySlide(data) {
  const el = document.createElement("section");
  el.className = "slide";
  const months = data.temporal.monthly;
  const bestM = data.temporal.busiest_month;
  const bestD = data.temporal.busiest_day;
  const maxVal = Math.max(1, ...months.map((m) => m.total));

  const W = 320, H = 132, padX = 16, padY = 18;
  const stepX = (W - padX * 2) / 11;
  const pts = months.map((m, i) => {
    const x = padX + i * stepX;
    const y = H - padY - (m.total / maxVal) * (H - padY * 2);
    return { x, y, m };
  });
  const lineD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const areaD = `${lineD} L${pts[11].x.toFixed(1)},${H - padY} L${pts[0].x.toFixed(1)},${H - padY} Z`;
  const dots = pts.map((p) => {
    const peak = Number(p.m.month) === bestM.month;
    return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${peak ? 5.2 : 3}" fill="${peak ? "#D65742" : "#C88A3B"}" stroke="#FFFDF8" stroke-width="1.5"/>`
      + `<text x="${p.x.toFixed(1)}" y="${H - 3}" text-anchor="middle" font-size="9" fill="#9B9285">${Number(p.m.month)}月</text>`;
  }).join("");

  const dayWords = (bestD.words || []).map((w) => `<span class="chip">${esc(w)}</span>`).join("");
  el.innerHTML = `
    <div class="bg-watermark" data-parallax="bg">${String(bestM.month).padStart(2, "0")}</div>
    <div class="slide-inner" data-parallax="mid">
      <div class="eyebrow icon-row reveal d1">${icon("calendar", 13)}<span>CHAPTER 03 · 聊天潮汐</span></div>
      <h2 class="serif headline reveal d1"><b>${bestM.month} 月</b>，我们聊得最火热</h2>
      <p class="subline reveal d2">单月互发 <b class="num">${bestM.count.toLocaleString("zh-CN")}</b> 条消息，情绪和故事都在那个月掀起了波峰。</p>
      <div class="card reveal d2">
        <svg viewBox="0 0 ${W} ${H}" width="100%" height="132" aria-label="月度消息曲线">
          <defs><linearGradient id="tideGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#D65742" stop-opacity="0.32"/><stop offset="100%" stop-color="#D65742" stop-opacity="0.02"/></linearGradient></defs>
          <path d="${areaD}" fill="url(#tideGrad)"/>
          <path d="${lineD}" fill="none" stroke="#D65742" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          ${dots}
        </svg>
      </div>
      <div class="polaroid tilt-r reveal d3" data-parallax="fg" style="margin-top:14px">
        <div class="icon-row" style="font-size:12px;color:var(--coral);font-weight:700">${icon("flame", 13)}<span>全年最热单日 · ${esc(bestD.date)}</span></div>
        <div class="serif" style="font-size:20px;font-weight:700;margin:4px 0">一天狂聊 <span class="num">${bestD.count.toLocaleString("zh-CN")}</span> 条</div>
        <div class="muted">我发了 ${bestD.self} 条 · ${esc(data.peer.name)}发了 ${bestD.peer} 条</div>
        ${dayWords ? `<div class="emoji-chips" style="margin-top:8px">${dayWords}</div>` : ""}
      </div>
    </div>`;
  return el;
}

export function buildClockNightSlide(data) {
  const el = document.createElement("section");
  el.className = "slide slide-night";
  const hours = data.temporal.hourly;
  const maxH = Math.max(1, ...hours.map((h) => h.total));
  const peak = hours.reduce((a, b) => (b.total > a.total ? b : a), hours[0]);
  const cx = 110, cy = 110, rIn = 52;
  const bars = hours.map((h) => {
    const ang = ((h.hour / 24) * 360 - 90) * (Math.PI / 180);
    const len = 8 + (h.total / maxH) * 40;
    const x1 = cx + Math.cos(ang) * rIn;
    const y1 = cy + Math.sin(ang) * rIn;
    const x2 = cx + Math.cos(ang) * (rIn + len);
    const y2 = cy + Math.sin(ang) * (rIn + len);
    const color = h.hour < 6 || h.hour >= 22 ? "#E8A864" : "#8CC2B0";
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${color}" stroke-width="${h.hour === peak.hour ? 6 : 4}" stroke-linecap="round" opacity="${h.hour === peak.hour ? 1 : 0.78}"/>`;
  }).join("");

  const nq = data.milestones.latest_night_quote;
  const nightCount = data.milestones.night_messages;
  const nSender = nq ? (nq.role === "self" ? data.self.name : data.peer.name) : "";
  const nightCard = nq
    ? `<div class="card reveal d3" data-parallax="fg" style="margin-top:12px">
         <div class="icon-row" style="font-size:11px;color:#E8A864;letter-spacing:0.1em">${icon("moon", 13)}<span>最晚的一条深夜对话 · ${esc(nq.time)}</span></div>
         <div style="font-size:15px;margin-top:6px;line-height:1.55">“${esc(nq.text)}”</div>
         <div style="font-size:11px;color:#A8B4C4;margin-top:6px">—— ${esc(nSender)} · 全年 0–5 点共聊过 ${nightCount} 条</div>
       </div>`
    : `<div class="card reveal d3" style="margin-top:12px">你们作息非常规律，全年 0–5 点仅留下 ${nightCount} 条深夜消息。</div>`;

  el.innerHTML = `
    <div class="bg-watermark" data-parallax="bg">${String(peak.hour).padStart(2, "0")}:00</div>
    <div class="slide-inner" data-parallax="mid">
      <div class="eyebrow icon-row reveal d1" style="color:#E8A864">${icon("moon", 13)}<span>CHAPTER 04 · 昼夜节律</span></div>
      <h2 class="serif headline reveal d1"><b>${String(peak.hour).padStart(2, "0")}:00</b> 是我们的高能时刻</h2>
      <p class="subline reveal d2" style="color:#C8D0DC">这个小时里一共攒下了 <b class="num">${peak.total.toLocaleString("zh-CN")}</b> 条消息。</p>
      <div class="reveal d2" style="display:flex;justify-content:center;margin:4px 0">
        <svg viewBox="0 0 220 220" width="206" height="206" aria-label="24小时作息星环">
          <circle cx="110" cy="110" r="50" fill="none" stroke="rgba(255,255,255,0.14)" stroke-dasharray="3 4"/>
          ${bars}
          <text x="110" y="106" text-anchor="middle" fill="#F4EFE6" font-size="18" font-weight="700" font-family="serif">${String(peak.hour).padStart(2, "0")}:00</text>
          <text x="110" y="124" text-anchor="middle" fill="#A8B4C4" font-size="10">最活跃时段</text>
          <text x="110" y="14" text-anchor="middle" fill="#A8B4C4" font-size="9">00</text>
          <text x="208" y="114" text-anchor="middle" fill="#A8B4C4" font-size="9">06</text>
          <text x="110" y="214" text-anchor="middle" fill="#A8B4C4" font-size="9">12</text>
          <text x="14" y="114" text-anchor="middle" fill="#A8B4C4" font-size="9">18</text>
        </svg>
      </div>
      ${nightCard}
    </div>`;
  return el;
}


export function buildMediaCallsSlide(data) {
  const el = document.createElement("section");
  el.className = "slide";
  const m = data.media;
  const hasCalls = m.calls_connected > 0 && m.call_total_sec >= 60;
  const lc = m.longest_call;
  const exts = (m.file_exts || []).map((e) => `<span class="chip">.${esc(e.ext.toUpperCase())} <b>${e.count}</b></span>`).join("");

  const heroBlock = hasCalls
    ? `<div class="eyebrow icon-row reveal d1">${icon("phone", 13)}<span>CHAPTER 05 · 声音与画面</span></div>
       <h2 class="serif headline reveal d1">不止打字，我们通话了</h2>
       <div class="hero-num num reveal d2">${fmtDuration(m.call_total_sec)}</div>
       <p class="subline reveal d2" style="margin-top:6px">
         全年接通 <b>${m.calls_connected}</b> 次音视频通话${lc && lc.sec > 0 ? `，最长一通聊了 <b>${fmtDuration(lc.sec)}</b>（${esc(lc.date)} ${esc(lc.kind)}）` : ""}。
       </p>`
    : `<div class="eyebrow icon-row reveal d1">${icon("film", 13)}<span>CHAPTER 05 · 影像与档案</span></div>
       <h2 class="serif headline reveal d1">这一年互传的瞬间与文档</h2>
       <div class="hero-num num reveal d2" data-countup="${m.images + m.files + m.videos}" data-suffix=" 份">0 份</div>
       <p class="subline reveal d2" style="margin-top:6px">每一张随手拍的照片、每一份文档和链接，都是共同经历的注脚。</p>`;

  el.innerHTML = `
    <div class="bg-watermark" data-parallax="bg">05</div>
    <div class="slide-inner" data-parallax="mid">
      ${heroBlock}
      <div class="stat-grid reveal d3" data-parallax="fg">
        <div class="stat-box"><div class="stat-val num">${m.images.toLocaleString("zh-CN")} 张</div><div class="stat-lbl">互发图片瞬间</div></div>
        <div class="stat-box"><div class="stat-val num">${m.files.toLocaleString("zh-CN")} 份</div><div class="stat-lbl">文件传输往来</div></div>
        <div class="stat-box"><div class="stat-val num">${m.videos} 段</div><div class="stat-lbl">视频 ${m.video_total_sec ? `(${fmtDuration(m.video_total_sec)})` : ""}</div></div>
        <div class="stat-box"><div class="stat-val num">${m.links} 条</div><div class="stat-lbl">文章 / 视频号分享</div></div>
      </div>
      ${exts ? `<div class="card reveal d4" style="margin-top:12px;padding:12px 14px"><div style="font-size:12px;color:var(--ink-soft)">最常互传的文件格式</div><div class="emoji-chips">${exts}</div></div>` : ""}
    </div>`;
  return el;
}

export function buildDynamicsSlide(data) {
  const el = document.createElement("section");
  el.className = "slide";
  const d = data.dynamics;
  const selfName = data.self.name;
  const peerName = data.peer.name;
  const totInit = Math.max(1, d.initiator_self + d.initiator_peer);
  const sPct = Math.round((d.initiator_self / totInit) * 100);
  const pPct = 100 - sPct;
  const totMsg = Math.max(1, data.overview.self_messages + data.overview.peer_messages);
  const msPct = Math.round((data.overview.self_messages / totMsg) * 100);
  const mpPct = 100 - msPct;

  const fmtReply = (sec) => (sec < 60 ? `${Math.round(sec)} 秒` : `${(sec / 60).toFixed(1)} 分钟`);
  const answerRole = d.self_median_sec <= d.peer_median_sec ? "self" : "peer";
  const fastChamp = answerRole === "self" ? selfName : peerName;
  const miniAv = (src, name) => src
    ? `<img class="avatar-mini" src="${src}" alt="${esc(name)}"/>`
    : `<div class="avatar-mini" style="display:flex;align-items:center;justify-content:center;background:var(--bg-linen);color:var(--coral);font-weight:700">${esc(name.slice(0, 1))}</div>`;

  el.innerHTML = `
    <div class="bg-watermark" data-parallax="bg">06</div>
    <div class="slide-inner" data-parallax="mid">
      <div class="eyebrow icon-row reveal d1">${icon("zap", 13)}<span>CHAPTER 06 · 默契实验室</span></div>
      <h2 id="dyn-headline" class="serif headline reveal d1">猜猜我们俩谁更常秒回？</h2>
      <div id="reply-quiz-box" class="reply-quiz-pair reveal d2" data-interactive="1">
        <button class="reply-pick" type="button" data-role="self">
          ${miniAv(data.self.avatar, selfName)}
          <strong>${esc(selfName)}</strong>
          <small>点击猜测</small>
        </button>
        <button class="reply-pick" type="button" data-role="peer">
          ${miniAv(data.peer.avatar, peerName)}
          <strong>${esc(peerName)}</strong>
          <small>点击猜测</small>
        </button>
      </div>
      <div id="reply-verdict" class="quiz-reveal hidden" style="margin:6px 0 10px;padding:10px 12px"></div>
      <div id="dyn-details" class="dynamics-details is-veiled" data-parallax="fg">
        <div class="card" style="padding:12px 14px">
          <div class="bar-pair" style="margin:4px 0 10px">
            <div class="bar-labels"><span>${esc(selfName)} ${msPct}%</span><span>${esc(peerName)} ${mpPct}%</span></div>
            <div class="bar-track"><div class="bar-self" style="width:${msPct}%"></div><div class="bar-peer" style="width:${mpPct}%"></div></div>
          </div>
          <div class="bar-pair" style="margin:0">
            <div class="bar-labels"><span>先开口 ${sPct}% (${d.initiator_self}次)</span><span>先开口 ${pPct}% (${d.initiator_peer}次)</span></div>
            <div class="bar-track"><div class="bar-self" style="width:${sPct}%"></div><div class="bar-peer" style="width:${pPct}%"></div></div>
          </div>
        </div>
        <div class="stat-grid" style="margin-top:8px">
          <div class="stat-box" style="padding:10px 12px"><div class="stat-val num" style="font-size:19px">${fmtReply(d.self_median_sec)}</div><div class="stat-lbl">${esc(selfName)}中位回复 · 秒回 ${d.self_fast_pct}%</div></div>
          <div class="stat-box" style="padding:10px 12px"><div class="stat-val num" style="font-size:19px">${fmtReply(d.peer_median_sec)}</div><div class="stat-lbl">${esc(peerName)}中位回复 · 秒回 ${d.peer_fast_pct}%</div></div>
          <div class="stat-box" style="padding:10px 12px"><div class="stat-val num" style="font-size:19px">${Math.max(d.max_burst_self, d.max_burst_peer)} 连发</div><div class="stat-lbl">最高连击（${d.max_burst_self} / ${d.max_burst_peer}）</div></div>
          <div class="stat-box" style="padding:10px 12px"><div class="stat-val num" style="font-size:19px">${d.revokes_self + d.revokes_peer} 次</div><div class="stat-lbl">悄悄撤回 · 拍一拍 ${d.pokes_self + d.pokes_peer} 次</div></div>
        </div>
      </div>
    </div>`;

  const picks = Array.from(el.querySelectorAll(".reply-pick"));
  const verdict = el.querySelector("#reply-verdict");
  const details = el.querySelector("#dyn-details");
  const titleEl = el.querySelector("#dyn-headline");
  let done = false;
  picks.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (done) return;
      done = true;
      const picked = btn.dataset.role;
      const right = picked === answerRole;
      picks.forEach((b) => {
        const r = b.dataset.role;
        const sec = r === "self" ? d.self_median_sec : d.peer_median_sec;
        b.querySelector("small").textContent = `中位 ${fmtReply(sec)}`;
        if (r === answerRole) b.classList.add("is-correct");
        else if (r === picked) b.classList.add("is-wrong");
      });
      if (right) launchConfetti(42);
      titleEl.innerHTML = `<b>${esc(fastChamp)}</b> 是我们的秒回担当`;
      verdict.innerHTML = right
        ? `<span class="icon-row" style="color:var(--sage)">${icon("check", 14)}<b>猜中了！${esc(fastChamp)} 回复最快，一分钟内秒回率高达 ${answerRole === "self" ? d.self_fast_pct : d.peer_fast_pct}%</b></span>`
        : `<span class="icon-row" style="color:var(--coral)">${icon("spark", 14)}<b>其实是 ${esc(fastChamp)} 更快，中位回复仅 ${fmtReply(Math.min(d.self_median_sec, d.peer_median_sec))}</b></span>`;
      verdict.classList.remove("hidden");
      details.classList.remove("is-veiled");
    });
  });
  return el;
}
