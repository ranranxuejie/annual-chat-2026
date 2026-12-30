/**
 * Application entry: parses URL hash (#slug.key), decrypts report bundle, mounts mobile deck.
 */
import { bindBgmButton, startBgmFadeIn } from "./bgm.js";
import { base64UrlToBytes, decryptChaCha20Poly1305 } from "./crypto.js";
import { createDeck } from "./deck.js";
import {
  buildCoverSlide,
  buildOverviewSlide,
  buildQuotesSlide,
  buildVolumeQuizSlide,
} from "./slides_intro.js";
import {
  buildClockNightSlide,
  buildDynamicsSlide,
  buildMediaCallsSlide,
  buildMonthlySlide,
} from "./slides_charts.js";
import {
  buildFinaleSlide,
  buildStickerHallSlide,
  buildStickerQuizSlide,
  buildWordsSlide,
} from "./slides_fun.js";
import { openPosterModal } from "./poster.js";

const gateView = document.getElementById("gate-view");
const gateStatus = document.getElementById("gate-status");
const gateForm = document.getElementById("gate-form");
const gateError = document.getElementById("gate-error");
const codeInput = document.getElementById("code-input");
const deckShell = document.getElementById("deck-shell");
const stage = document.getElementById("deck-stage");
const barsEl = document.getElementById("progress-bars");
const chapterEl = document.getElementById("hud-chapter");
const pairEl = document.getElementById("hud-pair");
const hintEl = document.getElementById("swipe-hint");

function parseToken(raw) {
  const cleaned = String(raw || "").trim();
  const hashPart = cleaned.includes("#") ? cleaned.split("#").pop() : cleaned;
  const parts = hashPart.split(".");
  if (parts.length !== 2 || !/^[0-9a-f]{8,24}$/i.test(parts[0]) || parts[1].length < 32) {
    return null;
  }
  return { slug: parts[0].toLowerCase(), keyStr: parts[1] };
}

function showGate(statusText, errorText = "") {
  gateView.classList.remove("hidden");
  deckShell.classList.add("hidden");
  gateStatus.textContent = statusText;
  gateForm.classList.remove("hidden");
  if (errorText) {
    gateError.textContent = errorText;
    gateError.classList.remove("hidden");
  } else {
    gateError.classList.add("hidden");
  }
}

async function loadReport(slug, keyStr) {
  gateStatus.textContent = "正在本地解密专属年度手账…";
  gateError.classList.add("hidden");
  gateForm.classList.add("hidden");
  try {
    const resp = await fetch(`./data/${slug}.enc`, { cache: "no-store" });
    if (!resp.ok) throw new Error("未找到对应的年度报告档案，请核对链接是否正确");
    const encBytes = new Uint8Array(await resp.arrayBuffer());
    const keyBytes = base64UrlToBytes(keyStr);
    const jsonStr = decryptChaCha20Poly1305(keyBytes, encBytes, slug);
    const data = JSON.parse(jsonStr);
    mountDeck(data);
  } catch (err) {
    showGate("请确认你使用的是完整的专属链接", err.message || "解密失败");
  }
}

function mountDeck(data) {
  document.title = `${data.year} 年度聊天手账 · ${data.peer.name}`;
  pairEl.textContent = `${data.self.name} × ${data.peer.name}`;
  stage.innerHTML = "";

  let deckRef = null;
  const candidates = [
    buildCoverSlide(data, () => deckRef && deckRef.next()),
    buildOverviewSlide(data),
    buildQuotesSlide(data),
    buildVolumeQuizSlide(data),
    buildMonthlySlide(data),
    buildClockNightSlide(data),
    buildMediaCallsSlide(data),
    buildDynamicsSlide(data),
    buildStickerQuizSlide(data),
    buildStickerHallSlide(data),
    buildWordsSlide(data),
    buildFinaleSlide(data, () => openPosterModal(data)),
  ].filter(Boolean);

  candidates.forEach((s) => stage.appendChild(s));
  gateView.classList.add("hidden");
  deckShell.classList.remove("hidden");

  deckRef = createDeck({
    stage, barsEl, chapterEl, hintEl, slides: candidates,
    onActivate: (idx) => { if (idx > 0) startBgmFadeIn(); },
  });
  bindBgmButton(document.getElementById("bgm-toggle"));
}

gateForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const tok = parseToken(codeInput.value);
  if (!tok) {
    showGate("请输入或粘贴完整的专属链接", "邀请码格式不正确（应包含 标识.密钥）");
    return;
  }
  window.location.hash = `${tok.slug}.${tok.keyStr}`;
  loadReport(tok.slug, tok.keyStr);
});

window.addEventListener("hashchange", () => {
  const tok = parseToken(window.location.hash);
  if (tok) loadReport(tok.slug, tok.keyStr);
});

const initial = parseToken(window.location.hash);
if (initial) loadReport(initial.slug, initial.keyStr);
else showGate("这是一份仅凭专属链接开启的 2026 私密年度手账");
