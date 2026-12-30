/**
 * Slides 1-4: Wax-seal envelope cover, Annual Overview, First/Latest Quotes, Quiz #1.
 */
import { startBgmFadeIn } from "./bgm.js";
import { launchConfetti } from "./deck.js";
import { icon } from "./icons.js";

export function esc(str) {
  return String(str ?? "").replace(/[&<>"']/g, (m) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]
  ));
}

function avatarTag(src, fallbackLetter) {
  if (src) return `<img class="avatar-img" src="${src}" alt="头像" />`;
  return `<div class="avatar-img" style="display:flex;align-items:center;justify-content:center;font-weight:700;color:var(--coral)">${esc(fallbackLetter)}</div>`;
}

function waxSealSvg(year) {
  return `<svg class="wax-seal-svg" viewBox="0 0 120 120" aria-hidden="true">
    <defs>
      <radialGradient id="waxOuter" cx="34%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#D95742"/>
        <stop offset="48%" stop-color="#A82C1E"/>
        <stop offset="86%" stop-color="#7E1B12"/>
        <stop offset="100%" stop-color="#60120B"/>
      </radialGradient>
      <radialGradient id="waxInner" cx="65%" cy="72%" r="70%">
        <stop offset="0%" stop-color="#BE3927"/>
        <stop offset="68%" stop-color="#922217"/>
        <stop offset="100%" stop-color="#69140C"/>
      </radialGradient>
      <linearGradient id="waxRimHi" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFD8C2" stop-opacity="0.58"/>
        <stop offset="45%" stop-color="#D85B45" stop-opacity="0.1"/>
        <stop offset="100%" stop-color="#3C0905" stop-opacity="0.65"/>
      </linearGradient>
    </defs>
    <!-- Organic poured wax puddle silhouette -->
    <path d="M60,6 C71,5 81,10 89,14 C98,18 106,25 109,36 C112,45 116,54 113,65 C111,74 109,85 101,93 C93,101 84,108 73,111 C63,114 52,114 42,110 C32,106 22,101 16,91 C10,82 7,71 8,60 C9,49 11,38 18,29 C25,20 34,14 45,10 C50,8 55,6 60,6 Z"
      fill="url(#waxOuter)" stroke="#5A120B" stroke-opacity="0.35" stroke-width="1"/>
    <!-- Subtle molten specular highlight along upper-left ridge -->
    <path d="M23,46 C26,28 42,16 61,15 C74,15 86,21 93,31" fill="none" stroke="#FFE2D0" stroke-opacity="0.28" stroke-width="3.2" stroke-linecap="round"/>
    <!-- Recessed brass stamp rim -->
    <circle cx="60" cy="60" r="39" fill="url(#waxInner)" stroke="url(#waxRimHi)" stroke-width="3.4"/>
    <circle cx="60" cy="60" r="33.5" fill="none" stroke="#F4CFB8" stroke-opacity="0.34" stroke-width="0.9" stroke-dasharray="2.5 2"/>
    <!-- Embossed stamp typography -->
    <text x="60" y="56" text-anchor="middle" fill="#4E0E08" fill-opacity="0.6" font-family="Georgia,serif" font-size="20" font-weight="700" letter-spacing="1.8">${year}</text>
    <text x="60" y="54.8" text-anchor="middle" fill="#F8DEC9" fill-opacity="0.92" font-family="Georgia,serif" font-size="20" font-weight="700" letter-spacing="1.8">${year}</text>
    <line x1="40" y1="63" x2="80" y2="63" stroke="#F4CFB8" stroke-opacity="0.42" stroke-width="0.8"/>
    <text x="60" y="77" text-anchor="middle" fill="#F5D6BF" fill-opacity="0.86" font-family="serif" font-size="11" letter-spacing="3.5">启封</text>
  </svg>`;
}

export function buildCoverSlide(data, onOpen) {
  const el = document.createElement("section");
  el.className = "slide";
  el.dataset.hideHint = "1";
  const peer = data.peer.name;
  const self = data.self.name;
  el.innerHTML = `
    <div class="bg-watermark" data-parallax="bg">${data.year}</div>
    <div class="slide-inner" data-parallax="mid" style="text-align:center">
      <div class="stamp-pill reveal d1">PERSONAL EDITION · ${data.year}</div>
      <h1 class="serif headline reveal d2" style="margin-top:12px">${esc(self)}<br/><span style="color:var(--coral);font-size:0.82em">&amp;</span> ${esc(peer)}</h1>
      <p class="subline reveal d3">${data.year} 年度聊天手账——这一年留下的每一个字、每一通电话和每一张表情包，都在这里。</p>
      <div class="envelope-box reveal d4" data-interactive="1" role="button" tabindex="0" aria-label="拆开年度来信">
        <div class="env-flap"></div>
        <div class="env-body">
          <div class="wax-seal-wrap">${waxSealSvg(data.year)}</div>
          <div class="polaroid tilt-l env-polaroid" style="margin-top:2px">
            <div class="avatar-pair">
              ${avatarTag(data.self.avatar, self.slice(0, 1))}
              <span class="avatar-link">×</span>
              ${avatarTag(data.peer.avatar, peer.slice(0, 1))}
            </div>
            <div class="serif" style="font-size:14px;color:var(--ink);font-weight:700">${esc(self)} &amp; ${esc(peer)}</div>
            <div class="icon-row" style="font-size:11px;color:var(--ink-faint);margin-top:4px;justify-content:center">${icon("mail", 12)}<span>轻触火漆印，缓缓启封</span></div>
          </div>
        </div>
      </div>
    </div>`;

  const box = el.querySelector(".envelope-box");
  let opened = false;
  const triggerOpen = () => {
    startBgmFadeIn();
    if (opened) { onOpen(); return; }
    opened = true;
    box.classList.add("is-open");
    setTimeout(() => launchConfetti(32), 420);
    setTimeout(() => onOpen(), 1550);
  };
  box.addEventListener("click", triggerOpen);
  box.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") triggerOpen(); });
  return el;
}

export function buildOverviewSlide(data) {
  const el = document.createElement("section");
  el.className = "slide";
  const ov = data.overview;
  const maxM = Math.max(1, ...data.temporal.monthly.map((m) => m.total));
  const stamps = data.temporal.monthly.map((m) => {
    const ratio = m.total / maxM;
    const bg = ratio > 0.65 ? "#D65742" : ratio > 0.3 ? "#EBB59E" : ratio > 0 ? "#F4DEC9" : "#F3EBDD";
    const fg = ratio > 0.65 ? "#FFFDF8" : "#4E463D";
    return `<div class="m-stamp" style="background:${bg};color:${fg};border-color:transparent">${Number(m.month)}月<b>${m.total > 999 ? (m.total / 1000).toFixed(1) + "k" : m.total}</b></div>`;
  }).join("");

  el.innerHTML = `
    <div class="bg-watermark" data-parallax="bg">${ov.active_days}</div>
    <div class="slide-inner" data-parallax="mid">
      <div class="eyebrow icon-row reveal d1">${icon("calendar", 13)}<span>CHAPTER 01 · 年度全景</span></div>
      <h2 class="serif headline reveal d1">${data.year} 年，我们一共聊了</h2>
      <div class="hero-num num reveal d2" data-countup="${ov.total_messages}" data-suffix=" 条">0 条</div>
      <p class="subline reveal d2" style="margin-top:6px">
        合起来敲下了 <b class="num">${ov.total_chars.toLocaleString("zh-CN")}</b> 个字，差不多相当于 <b>${Math.max(0.1, ov.total_chars / 100000).toFixed(1)}</b> 部中篇小说。
      </p>
      <div class="stat-grid reveal d3" data-parallax="fg">
        <div class="stat-box"><div class="stat-val num" data-countup="${ov.active_days}" data-suffix=" 天">0 天</div><div class="stat-lbl">今年有对话的天数</div></div>
        <div class="stat-box"><div class="stat-val num" data-countup="${ov.max_streak_days}" data-suffix=" 天">0 天</div><div class="stat-lbl">最长连续打卡不间断</div></div>
      </div>
      <div class="month-stamps reveal d4">${stamps}</div>
    </div>`;
  return el;
}


export function buildQuotesSlide(data) {
  const el = document.createElement("section");
  el.className = "slide";
  const openList = (data.milestones.opening_quotes && data.milestones.opening_quotes.length)
    ? data.milestones.opening_quotes
    : (data.milestones.first_quote ? [data.milestones.first_quote] : []);
  const closeList = (data.milestones.closing_quotes && data.milestones.closing_quotes.length)
    ? data.milestones.closing_quotes
    : (data.milestones.latest_quote ? [data.milestones.latest_quote] : []);

  const fadeOutOps = [1.0, 0.72, 0.44, 0.22];
  const fadeInOps = [0.22, 0.44, 0.72, 1.0];
  const renderStream = (items, ops, alignEnd) => {
    const startIdx = alignEnd ? Math.max(0, ops.length - items.length) : 0;
    return items.map((q, i) => {
      const isSelf = q.role === "self";
      const op = ops[Math.min(ops.length - 1, startIdx + i)];
      const showTime = (alignEnd && i === items.length - 1) || (!alignEnd && i === 0);
      const who = isSelf ? data.self.name : data.peer.name;
      return `<div class="stream-item ${isSelf ? "is-self" : "is-peer"}" style="opacity:${op}">
        ${showTime ? `<div class="stream-time">${esc(q.time)} · ${esc(who)}</div>` : ""}
        <div class="stream-bubble">${esc(q.text)}</div>
      </div>`;
    }).join("");
  };

  el.innerHTML = `
    <div class="bg-watermark" data-parallax="bg">02</div>
    <div class="slide-inner" data-parallax="mid">
      <div class="eyebrow icon-row reveal d1">${icon("clock", 13)}<span>CHAPTER 02 · 时光起点与此刻</span></div>
      <h2 class="serif headline reveal d1" style="margin-bottom:10px">从开年第一句，走到岁末此刻</h2>
      <div class="stream-panel reveal d2" data-parallax="fg">
        <div class="stream-head">
          <span class="icon-row">${icon("message", 12)}<span>${data.year} 开篇记忆</span></span>
          <span>渐远</span>
        </div>
        <div class="stream-list">${renderStream(openList, fadeOutOps, false)}</div>
        <div class="stream-bridge">跨越 ${data.overview.active_days} 天 · ${data.overview.total_messages.toLocaleString("zh-CN")} 条回响</div>
        <div class="stream-list">${renderStream(closeList, fadeInOps, true)}</div>
        <div class="stream-head" style="margin:8px 0 0">
          <span>渐近</span>
          <span class="icon-row">${icon("spark", 12)}<span>最近的对白</span></span>
        </div>
      </div>
    </div>`;
  return el;
}

export function buildVolumeQuizSlide(data) {
  const el = document.createElement("section");
  el.className = "slide";
  const q = data.quizzes.volume;
  const optsHtml = q.options
    .map((o, i) => `<button class="quiz-btn num" type="button" data-idx="${i}">${esc(o)}</button>`)
    .join("");
  el.innerHTML = `
    <div class="bg-watermark" data-parallax="bg">Q1</div>
    <div class="slide-inner" data-parallax="mid">
      <div class="eyebrow icon-row reveal d1">${icon("help", 13)}<span>INTERACTIVE 01 · 年度猜猜看</span></div>
      <h2 class="serif headline reveal d1">${esc(q.question)}</h2>
      <p class="subline reveal d2">凭直觉点选一个答案，揭晓我们的真实默契。</p>
      <div class="quiz-options reveal d3" data-interactive="1" data-parallax="fg">${optsHtml}</div>
      <div class="quiz-reveal hidden" id="vol-reveal"></div>
    </div>`;

  const btns = Array.from(el.querySelectorAll(".quiz-btn"));
  const rev = el.querySelector("#vol-reveal");
  let answered = false;
  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (answered) return;
      answered = true;
      const picked = Number(btn.dataset.idx);
      const right = picked === q.answer_index;
      btns.forEach((b, i) => {
        if (i === q.answer_index) b.classList.add("is-correct");
        else if (i === picked) b.classList.add("is-wrong");
      });
      if (right) launchConfetti(42);
      const lead = right
        ? `<span class="icon-row" style="color:var(--sage)">${icon("check", 14)}<b>答对了！${esc(q.reveal_title)}</b></span>`
        : `<span class="icon-row" style="color:var(--coral)">${icon("spark", 14)}<b>差一点点，${esc(q.reveal_title)}</b></span>`;
      rev.innerHTML = `${lead}<div style="margin-top:4px">${esc(q.reveal_sub)}</div>`;
      rev.classList.remove("hidden");
    });
  });
  return el;
}
