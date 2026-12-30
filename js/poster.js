/**
 * Native HTML5 Canvas 2D 1080x1920 Polaroid Annual Memory Poster generator.
 * Reliable for WeChat mobile browser long-press save to gallery.
 */

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) { resolve(null); return; }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCircleImage(ctx, img, cx, cy, radius, fallbackText) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fillStyle = "#EFE4D3";
  ctx.fill();
  ctx.clip();
  if (img) {
    const scale = Math.max((radius * 2) / img.width, (radius * 2) / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
  } else {
    ctx.fillStyle = "#D65742";
    ctx.font = "bold 46px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(fallbackText, cx, cy);
  }
  ctx.restore();
  ctx.strokeStyle = "#FFFDF8";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
}

function wrapChinese(ctx, text, x, y, maxW, lineH, maxLines = 4) {
  let line = "";
  let cy = y;
  let count = 0;
  for (const ch of text.replace(/\n+/g, " ")) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxW && line) {
      count++;
      if (count >= maxLines) { ctx.fillText(line.slice(0, -1) + "…", x, cy); return cy + lineH; }
      ctx.fillText(line, x, cy);
      line = ch;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
  return cy + lineH;
}


export async function renderPosterDataUrl(data) {
  const W = 1080, H = 1920;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Warm paper backdrop
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, "#FFFDF8");
  grad.addColorStop(0.55, "#FBF6EE");
  grad.addColorStop(1, "#F1E6D6");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Outer editorial frame
  ctx.strokeStyle = "#DECDB4";
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 48, 48, W - 96, H - 96, 36);
  ctx.stroke();

  // Header
  ctx.fillStyle = "#D65742";
  ctx.font = "bold 28px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`PERSONAL CHAT ARCHIVE · ${data.year}`, W / 2, 136);

  ctx.fillStyle = "#1E2420";
  ctx.font = "bold 62px Georgia, serif";
  ctx.fillText(`${data.year} 年度聊天手账`, W / 2, 224);

  // Dual avatars
  const [selfImg, peerImg] = await Promise.all([
    loadImage(data.self.avatar),
    loadImage(data.peer.avatar),
  ]);
  drawCircleImage(ctx, selfImg, W / 2 - 120, 355, 76, data.self.name.slice(0, 1));
  drawCircleImage(ctx, peerImg, W / 2 + 120, 355, 76, data.peer.name.slice(0, 1));
  ctx.fillStyle = "#D65742";
  ctx.font = "bold 44px Georgia, serif";
  ctx.fillText("×", W / 2, 370);
  ctx.fillStyle = "#5F5950";
  ctx.font = "32px sans-serif";
  ctx.fillText(`${data.self.name}  &  ${data.peer.name}`, W / 2, 480);

  // Big stats card
  ctx.fillStyle = "#FFFFFF";
  drawRoundedRect(ctx, 88, 530, W - 176, 320, 28);
  ctx.fill();
  ctx.strokeStyle = "#E7DDCB";
  ctx.lineWidth = 2;
  ctx.stroke();

  const ov = data.overview;
  ctx.fillStyle = "#D65742";
  ctx.font = "bold 92px Georgia, serif";
  ctx.fillText(ov.total_messages.toLocaleString("zh-CN"), W / 2, 650);
  ctx.fillStyle = "#6B655C";
  ctx.font = "30px sans-serif";
  ctx.fillText(`条消息 · 共写下 ${ov.total_chars.toLocaleString("zh-CN")} 字`, W / 2, 712);
  ctx.fillStyle = "#1E2420";
  ctx.font = "bold 32px sans-serif";
  ctx.fillText(`陪伴 ${ov.active_days} 天   ·   最长连聊 ${ov.max_streak_days} 天`, W / 2, 792);

  // Top Sticker Polaroid + Archetype Seal
  const topStk = data.stickers.top_shared && data.stickers.top_shared[0];
  const stkImg = topStk ? await loadImage(data.stickers.assets[topStk.md5]) : null;
  ctx.fillStyle = "#FFFFFF";
  drawRoundedRect(ctx, 88, 892, W - 176, 460, 28);
  ctx.fill();
  ctx.strokeStyle = "#E7DDCB";
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#D65742";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("年度关系印章", 136, 962);
  ctx.fillStyle = "#1E2420";
  ctx.font = "bold 56px Georgia, serif";
  ctx.fillText(data.persona.title, 136, 1038);

  const kw = (data.words.top_words || []).slice(0, 4).map((x) => `#${x.word}`).join("  ");
  ctx.fillStyle = "#4E7B6B";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText(kw || `#${data.year}回忆`, 136, 1112);

  const callH = Math.round((data.media.call_total_sec || 0) / 3600);
  const metaLine = callH > 0
    ? `通话 ${callH} 小时 · 斗图 ${data.media.stickers_total.toLocaleString("zh-CN")} 次`
    : `图片 ${data.media.images} 张 · 斗图 ${data.media.stickers_total.toLocaleString("zh-CN")} 次`;
  ctx.fillStyle = "#6B655C";
  ctx.font = "28px sans-serif";
  ctx.fillText(metaLine, 136, 1180);

  if (stkImg) {
    ctx.fillStyle = "#FBF7F0";
    drawRoundedRect(ctx, W - 368, 956, 232, 260, 18);
    ctx.fill();
    ctx.strokeStyle = "#E5DACA";
    ctx.stroke();
    const s = Math.min(180 / stkImg.width, 180 / stkImg.height);
    const sw = stkImg.width * s, sh = stkImg.height * s;
    ctx.drawImage(stkImg, W - 252 - sw / 2, 1068 - sh / 2, sw, sh);
    ctx.textAlign = "center";
    ctx.fillStyle = "#6B655C";
    ctx.font = "24px sans-serif";
    ctx.fillText(`头号表情包 · ${topStk.total}次`, W - 252, 1196);
  }

  // Closing note card
  ctx.fillStyle = "#FFFDF8";
  drawRoundedRect(ctx, 88, 1394, W - 176, 330, 28);
  ctx.fill();
  ctx.strokeStyle = "#E7DDCB";
  ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = "#5F5950";
  ctx.font = "31px Georgia, serif";
  wrapChinese(ctx, data.persona.closing_note, 136, 1476, W - 272, 54, 4);

  // Footer
  ctx.textAlign = "center";
  ctx.fillStyle = "#9B9285";
  ctx.font = "24px sans-serif";
  ctx.fillText(`GENERATED FOR ${data.peer.name} · ${data.year} ANNUAL REPORT`, W / 2, 1812);

  return canvas.toDataURL("image/png");
}

export async function openPosterModal(data) {
  const modal = document.getElementById("poster-modal");
  const img = document.getElementById("poster-preview-img");
  const dl = document.getElementById("poster-download-btn");
  const closeBtn = document.getElementById("poster-close");
  const url = await renderPosterDataUrl(data);
  img.src = url;
  dl.href = url;
  dl.download = `${data.year}_年度聊天纪念海报_${data.peer.name}.png`;
  modal.classList.remove("hidden");

  const close = () => modal.classList.add("hidden");
  closeBtn.onclick = close;
  modal.onclick = (e) => { if (e.target === modal) close(); };
}
