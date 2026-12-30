/**
 * Pure-JS RFC 8439 ChaCha20-Poly1305 AEAD decryption.
 * Works identically on HTTP LAN IPs (192.168.x.x) and HTTPS GitHub Pages
 * without relying on crypto.subtle (which requires Secure Context).
 */

const U32 = 0xffffffff;
const P1305 = (1n << 130n) - 5n;
const CLAMP = 0x0ffffffc0ffffffc0ffffffc0fffffffn;
const MASK128 = (1n << 128n) - 1n;

function rotl(v, n) {
  return ((v << n) | (v >>> (32 - n))) >>> 0;
}

function readU32LE(b, o) {
  return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
}

function chacha20Block(key, counter, nonce) {
  const s = new Uint32Array(16);
  s[0] = 0x61707865; s[1] = 0x3320646e; s[2] = 0x79622d32; s[3] = 0x6b206574;
  for (let i = 0; i < 8; i++) s[4 + i] = readU32LE(key, i * 4);
  s[12] = counter >>> 0;
  s[13] = readU32LE(nonce, 0);
  s[14] = readU32LE(nonce, 4);
  s[15] = readU32LE(nonce, 8);

  const w = new Uint32Array(s);
  const qr = (a, b, c, d) => {
    w[a] = (w[a] + w[b]) >>> 0; w[d] = rotl(w[d] ^ w[a], 16);
    w[c] = (w[c] + w[d]) >>> 0; w[b] = rotl(w[b] ^ w[c], 12);
    w[a] = (w[a] + w[b]) >>> 0; w[d] = rotl(w[d] ^ w[a], 8);
    w[c] = (w[c] + w[d]) >>> 0; w[b] = rotl(w[b] ^ w[c], 7);
  };
  for (let r = 0; r < 10; r++) {
    qr(0, 4, 8, 12); qr(1, 5, 9, 13); qr(2, 6, 10, 14); qr(3, 7, 11, 15);
    qr(0, 5, 10, 15); qr(1, 6, 11, 12); qr(2, 7, 8, 13); qr(3, 4, 9, 14);
  }
  const out = new Uint8Array(64);
  for (let i = 0; i < 16; i++) {
    const v = (w[i] + s[i]) & U32;
    out[i * 4] = v & 0xff;
    out[i * 4 + 1] = (v >>> 8) & 0xff;
    out[i * 4 + 2] = (v >>> 16) & 0xff;
    out[i * 4 + 3] = (v >>> 24) & 0xff;
  }
  return out;
}

function bytesToBigLE(bytes, start, len) {
  let n = 0n;
  for (let i = len - 1; i >= 0; i--) n = (n << 8n) | BigInt(bytes[start + i]);
  return n;
}

function poly1305Tag(otk, data) {
  const r = bytesToBigLE(otk, 0, 16) & CLAMP;
  const s = bytesToBigLE(otk, 16, 16);
  let acc = 0n;
  for (let pos = 0; pos < data.length; pos += 16) {
    const len = Math.min(16, data.length - pos);
    const n = bytesToBigLE(data, pos, len) + (1n << BigInt(len * 8));
    acc = ((acc + n) * r) % P1305;
  }
  let mac = (acc + s) & MASK128;
  const tag = new Uint8Array(16);
  for (let i = 0; i < 16; i++) {
    tag[i] = Number(mac & 0xffn);
    mac >>= 8n;
  }
  return tag;
}

export function base64UrlToBytes(b64u) {
  const norm = b64u.replace(/-/g, "+").replace(/_/g, "/");
  const pad = norm + "=".repeat((4 - (norm.length % 4)) % 4);
  const bin = atob(pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function decryptChaCha20Poly1305(keyBytes, bundleBytes, aadText) {
  if (keyBytes.length !== 32 || bundleBytes.length < 28) {
    throw new Error("无效的加密数据包或密钥长度");
  }
  const nonce = bundleBytes.subarray(0, 12);
  const ct = bundleBytes.subarray(12, bundleBytes.length - 16);
  const tag = bundleBytes.subarray(bundleBytes.length - 16);
  const aad = new TextEncoder().encode(aadText);

  const padAad = (16 - (aad.length % 16)) % 16;
  const padCt = (16 - (ct.length % 16)) % 16;
  const macInput = new Uint8Array(aad.length + padAad + ct.length + padCt + 16);
  let p = 0;
  macInput.set(aad, p); p += aad.length + padAad;
  macInput.set(ct, p); p += ct.length + padCt;
  const dv = new DataView(macInput.buffer);
  dv.setBigUint64(p, BigInt(aad.length), true);
  dv.setBigUint64(p + 8, BigInt(ct.length), true);

  const otk = chacha20Block(keyBytes, 0, nonce).subarray(0, 32);
  const expected = poly1305Tag(otk, macInput);
  let diff = 0;
  for (let i = 0; i < 16; i++) diff |= expected[i] ^ tag[i];
  if (diff !== 0) throw new Error("密钥校验失败，请确认链接完整无误");

  const plain = new Uint8Array(ct.length);
  for (let off = 0, ctr = 1; off < ct.length; off += 64, ctr++) {
    const ks = chacha20Block(keyBytes, ctr, nonce);
    const lim = Math.min(64, ct.length - off);
    for (let j = 0; j < lim; j++) plain[off + j] = ct[off + j] ^ ks[j];
  }
  return new TextDecoder("utf-8").decode(plain);
}
