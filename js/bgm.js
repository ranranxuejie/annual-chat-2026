/**
 * Soft fade-in BGM controller using Web Audio GainNode (so iOS Safari / WeChat
 * can truly fade volume smoothly from 0 to 0.20 instead of ignoring audio.volume).
 */
import { icon } from "./icons.js";

const TARGET_VOL = 0.20;
const FADE_IN_SEC = 3.5;

let audioEl = null;
let audioCtx = null;
let gainNode = null;
let isPlaying = false;
let userMuted = false;
let btnEl = null;

function ensureAudio() {
  if (audioEl) return;
  audioEl = new Audio("./assets/bgm.mp3");
  audioEl.loop = true;
  audioEl.preload = "auto";
  audioEl.crossOrigin = "anonymous";
  audioEl.volume = 1.0;

  const AC = window.AudioContext || window.webkitAudioContext;
  if (AC) {
    try {
      audioCtx = new AC();
      const src = audioCtx.createMediaElementSource(audioEl);
      gainNode = audioCtx.createGain();
      gainNode.gain.setValueAtTime(0.0001, audioCtx.currentTime);
      src.connect(gainNode);
      gainNode.connect(audioCtx.destination);
    } catch {
      audioCtx = null;
      gainNode = null;
      audioEl.volume = 0.01;
    }
  } else {
    audioEl.volume = 0.01;
  }

  document.addEventListener("visibilitychange", () => {
    if (!audioEl) return;
    if (document.hidden && isPlaying) {
      audioEl.pause();
    } else if (!document.hidden && isPlaying && !userMuted) {
      audioEl.play().catch(() => {});
    }
  });
}

function rampVolume(fromVal, toVal, durationSec) {
  if (audioCtx && gainNode) {
    const now = audioCtx.currentTime;
    gainNode.gain.cancelScheduledValues(now);
    gainNode.gain.setValueAtTime(Math.max(0.0001, fromVal), now);
    gainNode.gain.linearRampToValueAtTime(Math.max(0.0001, toVal), now + durationSec);
    return;
  }
  if (!audioEl) return;
  const t0 = performance.now();
  const ms = durationSec * 1000;
  function tick(now) {
    const p = Math.min(1, (now - t0) / ms);
    audioEl.volume = Math.max(0, Math.min(1, fromVal + (toVal - fromVal) * p));
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function syncButton() {
  if (!btnEl) return;
  btnEl.innerHTML = isPlaying ? icon("music", 14) : icon("musicOff", 14);
  btnEl.classList.toggle("is-playing", isPlaying);
  btnEl.setAttribute("aria-label", isPlaying ? "暂停背景音乐" : "播放背景音乐");
}

export async function startBgmFadeIn() {
  if (userMuted) return;
  ensureAudio();
  if (isPlaying && !audioEl.paused) return;
  try {
    if (audioCtx && audioCtx.state === "suspended") await audioCtx.resume();
    rampVolume(0.001, 0.001, 0.01);
    await audioEl.play();
    isPlaying = true;
    rampVolume(0.001, TARGET_VOL, FADE_IN_SEC);
    syncButton();
  } catch {
    isPlaying = false;
    syncButton();
  }
}

export function toggleBgm() {
  ensureAudio();
  if (isPlaying) {
    userMuted = true;
    isPlaying = false;
    const cur = gainNode ? gainNode.gain.value : (audioEl ? audioEl.volume : TARGET_VOL);
    rampVolume(cur, 0.0001, 0.35);
    setTimeout(() => { if (!isPlaying && audioEl) audioEl.pause(); }, 370);
    syncButton();
  } else {
    userMuted = false;
    startBgmFadeIn();
  }
}

export function bindBgmButton(el) {
  btnEl = el;
  if (!btnEl) return;
  syncButton();
  btnEl.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleBgm();
  });
  // WeChat mobile WebView auto-unlock hook
  document.addEventListener("WeixinJSBridgeReady", () => { startBgmFadeIn(); }, false);
}
