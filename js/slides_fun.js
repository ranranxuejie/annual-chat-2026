/**
 * Slides 9-12: Sticker Quiz #2, Sticker Hall of Fame + Emojis, WordCloud, Archetype + Finale.
 */
import { launchConfetti } from "./deck.js";
import { icon } from "./icons.js";
import { esc } from "./slides_intro.js";

export function buildStickerQuizSlide(data) {
  const q = data.quizzes.sticker;
  const assets = data.stickers.assets || {};
  if (!q || !q.choices || q.choices.filter((c) => assets[c.md5]).length < 4) return null;

  const el = document.createElement("section");
  el.className = "slide";
  const gridHtml = q.choices.map((c, i) => `
    <button class="stk-choice" type="button" data-idx="${i}">
      <img src="${assets[c.md5]}" alt="候选表情包 ${i + 1}" />
      <span style="font-size:12px;color:var(--ink-soft)">选项 ${String.fromCharCode(65 + i)}</span>
    </button>`).join("");

  el.innerHTML = `
    <div class="bg-watermark" data-parallax="bg">Q2</div>
    <div class="slide-inner" data-parallax="mid">
      <div class="eyebrow icon-row reveal d1">${icon("help", 13)}<span>INTERACTIVE 03 · 斗图灵魂拷问</span></div>
      <h2 class="serif headline reveal d1">${esc(q.question)}</h2>
      <p class="subline reveal d2">这 4 张都来自你们真实的聊天记录，点一张试试手气！</p>
      <div class="sticker-quiz-grid reveal d3" data-interactive="1" data-parallax="fg">${gridHtml}</div>
      <div class="quiz-reveal hidden" id="stk-reveal"></div>
    </div>`;

  const btns = Array.from(el.querySelectorAll(".stk-choice"));
  const rev = el.querySelector("#stk-reveal");
  let answered = false;
  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (answered) return;
      answered = true;
      const picked = Number(btn.dataset.idx);
      const right = picked === q.answer_index;
      btns.forEach((b, i) => {
        const cnt = q.choices[i].total;
        b.querySelector("span").textContent = `用了 ${cnt} 次`;
        if (i === q.answer_index) { b.classList.add("is-correct", "pop-win"); }
        else if (i === picked) b.classList.add("is-wrong");
      });
      if (right) launchConfetti(54);
      const lead = right
        ? `<span class="icon-row" style="color:var(--sage)">${icon("award", 14)}<b>一击命中！${esc(q.reveal_title)}</b></span>`
        : `<span class="icon-row" style="color:var(--coral)">${icon("spark", 14)}<b>差点被骗啦，${esc(q.reveal_title)}</b></span>`;
      rev.innerHTML = `${lead}<div style="margin-top:4px">${esc(q.reveal_sub)}</div>`;
      rev.classList.remove("hidden");
    });
  });
  return el;
}

export function buildStickerHallSlide(data) {
  const stk = data.stickers;
  const assets = stk.assets || {};
  const shared = (stk.top_shared || []).filter((x) => assets[x.md5]).slice(0, 3);
  const emojis = (stk.text_emojis || []).slice(0, 6);
  if (!shared.length && !emojis.length) return null;

  const el = document.createElement("section");
  el.className = "slide";
  const podium = shared.map((x, idx) => `
    <div class="stk-card ${idx === 0 ? "polaroid" : ""}" style="padding:8px 6px 10px">
      <div class="stk-rank icon-row" style="justify-content:center">${idx === 0 ? `${icon("crown", 12)}<span>TOP 1</span>` : `<span>NO.${idx + 1}</span>`}</div>
      <img src="${assets[x.md5]}" alt="热门表情包 ${idx + 1}" />
      <div class="stk-cnt num">${x.total} 次</div>
      <div class="stk-split">我 ${x.self} · Ta ${x.peer}</div>
    </div>`).join("");

  const selfFav = stk.top_self && assets[stk.top_self.md5];
  const peerFav = stk.top_peer && assets[stk.top_peer.md5];
  const favRow = (selfFav || peerFav) ? `
    <div class="stat-grid reveal d3" style="margin-top:10px">
      ${selfFav ? `<div class="stat-box" style="display:flex;align-items:center;gap:10px"><img src="${selfFav}" style="width:46px;height:46px;object-fit:contain;border-radius:8px" alt="我最爱"/><div><div style="font-size:12px;font-weight:700">${esc(data.self.name)}最爱</div><div class="muted num">发了 ${stk.top_self.count} 次</div></div></div>` : ""}
      ${peerFav ? `<div class="stat-box" style="display:flex;align-items:center;gap:10px"><img src="${peerFav}" style="width:46px;height:46px;object-fit:contain;border-radius:8px" alt="对方最爱"/><div><div style="font-size:12px;font-weight:700">${esc(data.peer.name)}最爱</div><div class="muted num">发了 ${stk.top_peer.count} 次</div></div></div>` : ""}
    </div>` : "";

  const emojiChips = emojis.map((e) => `<span class="chip">${esc(e.emoji)} <b>${e.count}</b></span>`).join("");
  el.innerHTML = `
    <div class="bg-watermark" data-parallax="bg">07</div>
    <div class="slide-inner" data-parallax="mid">
      <div class="eyebrow icon-row reveal d1">${icon("smile", 13)}<span>CHAPTER 07 · 年度斗图殿堂</span></div>
      <h2 class="serif headline reveal d1">今年一共斗了 <span class="num">${data.media.stickers_total.toLocaleString("zh-CN")}</span> 张表情包</h2>
      <p class="subline reveal d2">共收集出 <b>${data.media.stickers_unique}</b> 种不同画风，这三张稳坐我们的聊天 C 位。</p>
      ${shared.length ? `<div class="stk-podium reveal d2" data-parallax="fg">${podium}</div>` : ""}
      ${favRow}
      ${emojiChips ? `<div class="card reveal d4" style="margin-top:10px;padding:10px 12px"><div style="font-size:11px;color:var(--ink-faint)">文字里最爱夹带的 Emoji</div><div class="emoji-chips" style="margin-top:6px">${emojiChips}</div></div>` : ""}
    </div>`;
  return el;
}


export function buildWordsSlide(data) {
  const w = data.words || {};
  const topWords = (w.top_words || []).slice(0, 22);
  if (!topWords.length) return null;

  const el = document.createElement("section");
  el.className = "slide";
  const maxC = Math.max(1, topWords[0].count);
  const palette = ["#D65742", "#4E7B6B", "#C88A3B", "#394B63", "#8E5A4C"];
  const cloud = topWords.map((item, i) => {
    const size = Math.round(13 + (item.count / maxC) * 16);
    const col = palette[i % palette.length];
    return `<span class="wc-tag" style="font-size:${size}px;color:${col}">${esc(item.word)}</span>`;
  }).join("");

  const listHtml = (arr) => (arr || []).slice(0, 5)
    .map((x) => `<li><strong>${esc(x.word)}</strong><span class="num">${x.count}次</span></li>`).join("")
    || "<li>暂无高频词</li>";

  el.innerHTML = `
    <div class="bg-watermark" data-parallax="bg">08</div>
    <div class="slide-inner" data-parallax="mid">
      <div class="eyebrow icon-row reveal d1">${icon("feather", 13)}<span>CHAPTER 08 · 年度关键词</span></div>
      <h2 class="serif headline reveal d1">这些词，拼出了我们的 ${data.year}</h2>
      <div class="word-cloud reveal d2" data-parallax="fg">${cloud}</div>
      <div class="dual-cols reveal d3">
        <div class="card" style="padding:12px">
          <div class="icon-row" style="font-size:12px;font-weight:700;color:var(--sage)">${icon("user", 13)}<span>${esc(data.self.name)}的口头禅</span></div>
          <ul class="mini-list">${listHtml(w.self_catchphrases)}</ul>
        </div>
        <div class="card" style="padding:12px">
          <div class="icon-row" style="font-size:12px;font-weight:700;color:var(--coral)">${icon("user", 13)}<span>${esc(data.peer.name)}的口头禅</span></div>
          <ul class="mini-list">${listHtml(w.peer_catchphrases)}</ul>
        </div>
      </div>
    </div>`;
  return el;
}

export function buildFinaleSlide(data, onOpenPoster) {
  const el = document.createElement("section");
  el.className = "slide";
  const p = data.persona;
  const badges = (p.badges || []).map((b) => `<span class="chip">${esc(b)}</span>`).join("");

  el.innerHTML = `
    <div class="bg-watermark" data-parallax="bg">END</div>
    <div class="slide-inner" data-parallax="mid" style="text-align:center">
      <div class="eyebrow icon-row reveal d1" style="justify-content:center">${icon("award", 13)}<span>FINAL CHAPTER · ${data.year} 年度关系印章</span></div>
      <div class="seal-badge reveal d2">${esc(p.title)}</div>
      <p class="subline reveal d2" style="margin-bottom:8px">${esc(p.subtitle)}</p>
      <div class="emoji-chips reveal d3" style="justify-content:center">${badges}</div>
      <div class="letter-box reveal d3" style="text-align:left" data-parallax="fg">${esc(p.closing_note)}</div>
      <button id="open-poster-btn" class="btn-primary reveal d4" type="button" data-interactive="1">
        ${icon("camera", 16)}<span>生成 9:16 专属纪念海报（长按保存）</span>
      </button>
    </div>`;

  el.querySelector("#open-poster-btn").addEventListener("click", () => {
    launchConfetti(48);
    onOpenPoster();
  });
  return el;
}
