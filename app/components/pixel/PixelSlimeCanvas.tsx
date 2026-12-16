'use client';

import React, { useEffect, useRef, useState } from 'react';
import './pixel-art.css';

export type SlimeShape = 'classic' | 'droplet' | 'cube' | 'cat' | 'king';
export type SlimeEyes = 'cute' | 'dot' | 'wink' | 'heart' | 'angry' | 'sleepy' | 'shades';
export type SlimeMouth = 'smile' | 'cat' | 'open' | 'happy' | 'blep' | 'none';
export type SlimeHat = 'none' | 'crown' | 'sprout' | 'ribbon' | 'wizard' | 'flower' | 'halo' | 'bunny';
export type SlimeItem = 'none' | 'can' | 'wand' | 'sword' | 'candy';
export type SlimePattern = 'none' | 'bubbles' | 'stars' | 'hearts';
export type SlimeAura = 'none' | 'sparkles' | 'hearts' | 'bubbles';
export type SlimeAnimMode = 'g2v-slime-bounce' | 'g2v-slime-squish' | 'g2v-slime-float' | 'g2v-slime-wiggle';

export interface SlimeConfig {
  shape: SlimeShape;
  colorBody: string;
  colorHighlight: string;
  colorShadow: string;
  colorOutline: string;
  colorBlush: string;
  colorEye: string;
  colorAccent: string;
  opacity: number;
  outlineOn: boolean;
  ditherOn: boolean;
  coreOn: boolean;
  rainbow: boolean;
  eyes: SlimeEyes;
  mouth: SlimeMouth;
  blushOn: boolean;
  autoBlink: boolean;
  hat: SlimeHat;
  item: SlimeItem;
  pattern: SlimePattern;
  aura: SlimeAura;
  animMode: SlimeAnimMode;
  animSpeed: number;
  animHeight: number;
  animSquash: number;
}

export const DEFAULT_SLIME_CONFIG: SlimeConfig = {
  shape: 'classic',
  colorBody: '#22c55e',
  colorHighlight: '#bbf7d0',
  colorShadow: '#15803d',
  colorOutline: '#052e16',
  colorBlush: '#fb7185',
  colorEye: '#0f172a',
  colorAccent: '#facc15',
  opacity: 95,
  outlineOn: true,
  ditherOn: true,
  coreOn: true,
  rainbow: false,
  eyes: 'cute',
  mouth: 'smile',
  blushOn: true,
  autoBlink: true,
  hat: 'sprout',
  item: 'none',
  pattern: 'bubbles',
  aura: 'sparkles',
  animMode: 'g2v-slime-bounce',
  animSpeed: 1.0,
  animHeight: 14,
  animSquash: 14,
};

export const SLIME_PRESET_PALETTES = [
  { name: 'มรกต', body: '#22c55e', hi: '#bbf7d0', sh: '#15803d', out: '#052e16' },
  { name: 'คริสตัล', body: '#38bdf8', hi: '#e0f2fe', sh: '#0284c7', out: '#0c4a6e' },
  { name: 'ซากุระ', body: '#f472b6', hi: '#fce7f3', sh: '#db2777', out: '#500724' },
  { name: 'กาแล็กซี', body: '#a855f7', hi: '#f3e8ff', sh: '#7e22ce', out: '#3b0764' },
  { name: 'ทองคำ', body: '#facc15', hi: '#fef9c3', sh: '#ca8a04', out: '#422006' },
  { name: 'ลาวา', body: '#ef4444', hi: '#fecaca', sh: '#b91c1c', out: '#450a0a' },
  { name: 'มิ้นท์', body: '#2dd4bf', hi: '#ccfbf1', sh: '#0f766e', out: '#042f2e' },
];

export function mergeSlimeConfig(raw?: Partial<SlimeConfig> | null): SlimeConfig {
  return { ...DEFAULT_SLIME_CONFIG, ...(raw || {}) };
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function mixHex(hex1: string, hex2: string, t: number): string {
  const safe1 = /^#[0-9a-fA-F]{6}$/.test(hex1) ? hex1 : '#22c55e';
  const safe2 = /^#[0-9a-fA-F]{6}$/.test(hex2) ? hex2 : '#ffffff';
  const a = parseInt(safe1.slice(1), 16);
  const b = parseInt(safe2.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t);
  const g = Math.round(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t);
  const bl = Math.round((a & 255) * (1 - t) + (b & 255) * t);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function buildBodyMask(shape: SlimeShape): number[][] {
  const mask = Array.from({ length: 64 }, () => Array(64).fill(0));
  const cx = 31.5;
  for (let y = 16; y <= 58; y++) {
    for (let x = 8; x <= 55; x++) {
      const dx = x - cx;
      let inside = false;
      if (shape === 'classic') {
        const rx = y > 50 ? 20.5 - (y - 50) * 0.65 : 20.5;
        const norm = (dx * dx) / (rx * rx) + ((y - 45) * (y - 45)) / (21.5 * 21.5);
        inside = y >= 25 && y <= 57 && norm <= 1.0;
      } else if (shape === 'droplet') {
        const t = (y - 18) / 39;
        const rx = t < 0.35 ? 2.5 + t * 32 : 18.5 - (t > 0.82 ? (t - 0.82) * 26 : 0);
        inside = y >= 18 && y <= 57 && Math.abs(dx) <= rx;
      } else if (shape === 'cube') {
        const corner = (y <= 26 || y >= 56) && Math.abs(dx) > 17;
        const corner2 = (y === 25 || y === 57) && Math.abs(dx) > 15;
        inside = y >= 25 && y <= 57 && Math.abs(dx) <= 19 && !corner && !corner2;
      } else if (shape === 'cat') {
        const rx = y > 50 ? 19.5 - (y - 50) * 0.65 : 19.5;
        const norm = (dx * dx) / (rx * rx) + ((y - 45) * (y - 45)) / (20 * 20);
        const earLeft = y >= 19 && y <= 31 && x >= 15 && x <= 23 && (y - 19) * 0.72 >= Math.abs(x - 19);
        const earRight = y >= 19 && y <= 31 && x >= 40 && x <= 48 && (y - 19) * 0.72 >= Math.abs(x - 44);
        inside = (y >= 26 && y <= 57 && norm <= 1.0) || earLeft || earRight;
      } else if (shape === 'king') {
        const rx = y > 50 ? 22 - (y - 50) * 0.7 : 22;
        const norm = (dx * dx) / (rx * rx) + ((y - 44.5) * (y - 44.5)) / (23 * 23);
        inside = y >= 22 && y <= 58 && norm <= 1.0;
      }
      if (inside) mask[y][x] = 1;
    }
  }
  return mask;
}

function drawSlimeToCanvas(
  ctx: CanvasRenderingContext2D,
  cfg: SlimeConfig,
  isBlinking: boolean,
  isWatering: boolean,
  rainbowHue: number
) {
  ctx.clearRect(0, 0, 64, 64);

  let bodyCol = cfg.colorBody;
  let hiCol = cfg.colorHighlight;
  let shCol = cfg.colorShadow;
  const outCol = cfg.colorOutline;

  if (cfg.rainbow) {
    bodyCol = hslToHex(rainbowHue, 82, 55);
    hiCol = hslToHex(rainbowHue, 90, 84);
    shCol = hslToHex(rainbowHue, 78, 36);
  }

  const midLightCol = mixHex(bodyCol, hiCol, 0.38);
  const deepShadowCol = mixHex(shCol, outCol, 0.35);
  const coreCol = mixHex(bodyCol, hiCol, 0.55);
  const mask = buildBodyMask(cfg.shape);

  if (cfg.outlineOn) {
    for (let y = 1; y < 63; y++) {
      for (let x = 1; x < 63; x++) {
        if (mask[y][x] === 0) {
          const neighbor = mask[y - 1][x] || mask[y + 1][x] || mask[y][x - 1] || mask[y][x + 1];
          if (neighbor) px(ctx, x, y, outCol);
        }
      }
    }
  }

  ctx.save();
  ctx.globalAlpha = (cfg.opacity ?? 95) / 100;

  for (let y = 16; y <= 58; y++) {
    for (let x = 8; x <= 55; x++) {
      if (mask[y][x] !== 1) continue;
      const dx = x - 31.5;
      const distFromLight = Math.hypot(x - 23, y - 31);
      const distFromCore = Math.hypot(x - 31.5, y - 47);

      let col = bodyCol;
      if (distFromLight < 13) col = midLightCol;
      else if (cfg.ditherOn && distFromLight < 16 && (x + y) % 2 === 0) col = midLightCol;

      if (cfg.coreOn && distFromCore < 6.5) col = coreCol;
      else if (cfg.coreOn && cfg.ditherOn && distFromCore < 8.5 && (x + y) % 2 === 0) col = coreCol;

      const shadowScore = (y - 45) * 1.15 + Math.abs(dx) * 0.48;
      if (y >= 54 || shadowScore > 14.5) col = deepShadowCol;
      else if (shadowScore > 10.5) col = shCol;
      else if (cfg.ditherOn && shadowScore > 8.2 && (x + y) % 2 === 0) col = shCol;

      if (y === 55 && Math.abs(dx) < 11) col = bodyCol;
      if (mask[y - 1] && mask[y - 1][x] === 0 && y < 34 && Math.abs(dx) < 12) col = midLightCol;

      px(ctx, x, y, col);
    }
  }

  if (cfg.pattern === 'bubbles') {
    const drawBubble = (bx: number, by: number, r: number) => {
      px(ctx, bx, by, hiCol, r, r);
      px(ctx, bx, by, '#ffffff', 1, 1);
    };
    drawBubble(18, 35, 3);
    drawBubble(43, 33, 3);
    drawBubble(40, 49, 2);
    drawBubble(21, 50, 2);
  } else if (cfg.pattern === 'stars') {
    const drawStar = (sx: number, sy: number) => {
      px(ctx, sx, sy, '#ffffff');
      px(ctx, sx - 1, sy, hiCol);
      px(ctx, sx + 1, sy, hiCol);
      px(ctx, sx, sy - 1, hiCol);
      px(ctx, sx, sy + 1, hiCol);
    };
    drawStar(18, 37);
    drawStar(44, 34);
    drawStar(41, 49);
  } else if (cfg.pattern === 'hearts') {
    const drawMiniHeart = (hx: number, hy: number, c: string) => {
      px(ctx, hx, hy, c, 2, 1);
      px(ctx, hx + 3, hy, c, 2, 1);
      px(ctx, hx, hy + 1, c, 5, 1);
      px(ctx, hx + 1, hy + 2, c, 3, 1);
      px(ctx, hx + 2, hy + 3, c, 1, 1);
    };
    drawMiniHeart(16, 35, '#fda4af');
    drawMiniHeart(41, 46, '#fda4af');
  }

  px(ctx, 18, 30, '#ffffff', 4, 2);
  px(ctx, 17, 32, hiCol, 3, 3);
  px(ctx, 22, 29, hiCol, 3, 1);
  px(ctx, 16, 36, '#ffffff', 2, 2);
  ctx.restore();

  const eyeY = cfg.shape === 'droplet' ? 40 : 39;
  const eyeCol = cfg.colorEye;
  const eyeShade = mixHex(eyeCol, '#ffffff', 0.25);

  if (cfg.blushOn) {
    px(ctx, 17, eyeY + 5, cfg.colorBlush, 5, 2);
    px(ctx, 18, eyeY + 5, '#fecdd3', 1, 1);
    px(ctx, 42, eyeY + 5, cfg.colorBlush, 5, 2);
    px(ctx, 43, eyeY + 5, '#fecdd3', 1, 1);
  }

  if (isBlinking && cfg.eyes !== 'shades') {
    px(ctx, 21, eyeY + 2, eyeCol, 5, 1);
    px(ctx, 22, eyeY + 3, eyeCol, 3, 1);
    px(ctx, 38, eyeY + 2, eyeCol, 5, 1);
    px(ctx, 39, eyeY + 3, eyeCol, 3, 1);
  } else {
    if (cfg.eyes === 'cute') {
      const drawCuteEye = (ex: number) => {
        px(ctx, ex, eyeY, eyeCol, 4, 5);
        px(ctx, ex + 1, eyeY - 1, eyeCol, 2, 1);
        px(ctx, ex + 1, eyeY + 4, eyeShade, 2, 1);
        px(ctx, ex, eyeY, '#ffffff', 2, 2);
        px(ctx, ex + 2, eyeY + 3, '#ffffff', 1, 1);
      };
      drawCuteEye(21);
      drawCuteEye(39);
    } else if (cfg.eyes === 'dot') {
      px(ctx, 22, eyeY + 1, eyeCol, 3, 3);
      px(ctx, 39, eyeY + 1, eyeCol, 3, 3);
      px(ctx, 22, eyeY + 1, '#ffffff', 1, 1);
      px(ctx, 39, eyeY + 1, '#ffffff', 1, 1);
    } else if (cfg.eyes === 'wink') {
      px(ctx, 21, eyeY, eyeCol, 4, 5);
      px(ctx, 21, eyeY, '#ffffff', 2, 2);
      px(ctx, 38, eyeY + 2, eyeCol, 5, 1);
      px(ctx, 39, eyeY + 1, eyeCol, 3, 1);
    } else if (cfg.eyes === 'heart') {
      const heartEye = (ex: number) => {
        px(ctx, ex, eyeY, '#f43f5e', 2, 1);
        px(ctx, ex + 3, eyeY, '#f43f5e', 2, 1);
        px(ctx, ex, eyeY + 1, '#f43f5e', 5, 2);
        px(ctx, ex + 1, eyeY + 3, '#f43f5e', 3, 1);
        px(ctx, ex + 2, eyeY + 4, '#f43f5e', 1, 1);
        px(ctx, ex + 1, eyeY + 1, '#fda4af', 1, 1);
      };
      heartEye(20);
      heartEye(39);
    } else if (cfg.eyes === 'angry') {
      px(ctx, 22, eyeY + 1, eyeCol, 3, 4);
      px(ctx, 39, eyeY + 1, eyeCol, 3, 4);
      px(ctx, 22, eyeY + 1, '#ffffff', 1, 1);
      px(ctx, 39, eyeY + 1, '#ffffff', 1, 1);
      px(ctx, 20, eyeY - 2, eyeCol, 3, 1);
      px(ctx, 22, eyeY - 1, eyeCol, 3, 1);
      px(ctx, 41, eyeY - 2, eyeCol, 3, 1);
      px(ctx, 39, eyeY - 1, eyeCol, 3, 1);
    } else if (cfg.eyes === 'sleepy') {
      px(ctx, 21, eyeY + 2, eyeCol, 5, 1);
      px(ctx, 22, eyeY + 3, eyeShade, 3, 1);
      px(ctx, 38, eyeY + 2, eyeCol, 5, 1);
      px(ctx, 39, eyeY + 3, eyeShade, 3, 1);
    } else if (cfg.eyes === 'shades') {
      px(ctx, 17, eyeY, '#020617', 30, 2);
      px(ctx, 19, eyeY + 2, '#0f172a', 10, 3);
      px(ctx, 35, eyeY + 2, '#0f172a', 10, 3);
      px(ctx, 20, eyeY + 5, '#0f172a', 8, 1);
      px(ctx, 36, eyeY + 5, '#0f172a', 8, 1);
      px(ctx, 20, eyeY + 2, '#38bdf8', 3, 1);
      px(ctx, 36, eyeY + 2, '#38bdf8', 3, 1);
    }
  }

  const my = eyeY + 6;
  if (cfg.mouth === 'smile') {
    px(ctx, 29, my, eyeCol, 1, 1);
    px(ctx, 34, my, eyeCol, 1, 1);
    px(ctx, 30, my + 1, eyeCol, 4, 1);
  } else if (cfg.mouth === 'cat') {
    px(ctx, 27, my, eyeCol, 1, 1);
    px(ctx, 31, my, eyeCol, 2, 1);
    px(ctx, 36, my, eyeCol, 1, 1);
    px(ctx, 28, my + 1, eyeCol, 3, 1);
    px(ctx, 33, my + 1, eyeCol, 3, 1);
  } else if (cfg.mouth === 'open') {
    px(ctx, 30, my, eyeCol, 4, 1);
    px(ctx, 29, my + 1, eyeCol, 6, 2);
    px(ctx, 30, my + 3, eyeCol, 4, 1);
    px(ctx, 31, my + 2, '#fb7185', 2, 1);
  } else if (cfg.mouth === 'happy') {
    px(ctx, 28, my, eyeCol, 8, 1);
    px(ctx, 29, my + 1, '#e11d48', 6, 2);
    px(ctx, 30, my + 2, '#fda4af', 4, 1);
  } else if (cfg.mouth === 'blep') {
    px(ctx, 28, my, eyeCol, 8, 1);
    px(ctx, 30, my + 1, '#f43f5e', 4, 3);
    px(ctx, 31, my + 1, '#fda4af', 2, 2);
  }

  const hatY = cfg.shape === 'droplet' ? 18 : cfg.shape === 'king' ? 22 : 25;
  const acc = cfg.colorAccent;
  const accDark = mixHex(acc, '#000000', 0.28);
  const accLight = mixHex(acc, '#ffffff', 0.45);

  if (cfg.hat === 'crown') {
    px(ctx, 23, hatY - 4, acc, 18, 4);
    px(ctx, 23, hatY - 1, accDark, 18, 1);
    px(ctx, 23, hatY - 8, acc, 3, 4);
    px(ctx, 30, hatY - 10, acc, 4, 6);
    px(ctx, 38, hatY - 8, acc, 3, 4);
    px(ctx, 31, hatY - 10, accLight, 1, 2);
    px(ctx, 31, hatY - 3, '#ef4444', 2, 2);
    px(ctx, 25, hatY - 3, '#38bdf8', 2, 2);
    px(ctx, 37, hatY - 3, '#38bdf8', 2, 2);
  } else if (cfg.hat === 'sprout') {
    px(ctx, 31, hatY - 6, '#15803d', 2, 7);
    px(ctx, 25, hatY - 8, '#22c55e', 6, 3);
    px(ctx, 26, hatY - 9, '#4ade80', 4, 1);
    px(ctx, 33, hatY - 8, '#22c55e', 6, 3);
    px(ctx, 34, hatY - 9, '#86efac', 4, 1);
  } else if (cfg.hat === 'ribbon') {
    px(ctx, 24, hatY - 4, acc, 6, 5);
    px(ctx, 25, hatY - 3, accLight, 2, 2);
    px(ctx, 34, hatY - 4, acc, 6, 5);
    px(ctx, 36, hatY - 3, accLight, 2, 2);
    px(ctx, 30, hatY - 3, accDark, 4, 4);
  } else if (cfg.hat === 'wizard') {
    px(ctx, 20, hatY - 2, '#4c1d95', 24, 3);
    px(ctx, 23, hatY - 7, '#5b21b6', 18, 5);
    px(ctx, 26, hatY - 11, '#6d28d9', 12, 4);
    px(ctx, 29, hatY - 15, '#7c3aed', 7, 4);
    px(ctx, 32, hatY - 17, '#8b5cf6', 4, 2);
    px(ctx, 23, hatY - 4, acc, 18, 2);
    px(ctx, 30, hatY - 9, '#fef08a', 2, 2);
  } else if (cfg.hat === 'flower') {
    px(ctx, 39, hatY - 3, '#ffffff', 3, 3);
    px(ctx, 42, hatY - 6, '#ffffff', 3, 3);
    px(ctx, 45, hatY - 3, '#ffffff', 3, 3);
    px(ctx, 42, hatY, '#ffffff', 3, 3);
    px(ctx, 42, hatY - 3, acc, 3, 3);
    px(ctx, 43, hatY - 2, accLight, 1, 1);
  } else if (cfg.hat === 'halo') {
    px(ctx, 23, hatY - 9, acc, 18, 2);
    px(ctx, 21, hatY - 7, acc, 2, 2);
    px(ctx, 41, hatY - 7, acc, 2, 2);
    px(ctx, 23, hatY - 6, accLight, 18, 1);
  } else if (cfg.hat === 'bunny') {
    px(ctx, 22, hatY - 12, '#f8fafc', 5, 12);
    px(ctx, 23, hatY - 10, '#fda4af', 3, 8);
    px(ctx, 37, hatY - 12, '#f8fafc', 5, 12);
    px(ctx, 38, hatY - 10, '#fda4af', 3, 8);
  }

  const activeItem = isWatering ? 'can' : cfg.item;
  if (activeItem === 'can') {
    px(ctx, 48, 38, '#0284c7', 10, 8);
    px(ctx, 49, 39, '#38bdf8', 7, 5);
    px(ctx, 50, 39, '#bae6fd', 2, 4);
    px(ctx, 50, 35, '#0369a1', 6, 3);
    px(ctx, 58, 39, '#0ea5e9', 3, 3);
    px(ctx, 60, 36, '#7dd3fc', 3, 3);
    px(ctx, 46, 39, '#0369a1', 2, 5);
  } else if (activeItem === 'wand') {
    px(ctx, 51, 35, '#78350f', 2, 16);
    px(ctx, 49, 30, acc, 6, 6);
    px(ctx, 51, 32, '#ffffff', 2, 2);
  } else if (activeItem === 'sword') {
    px(ctx, 52, 25, '#cbd5e1', 3, 18);
    px(ctx, 53, 25, '#f8fafc', 1, 17);
    px(ctx, 49, 42, acc, 9, 3);
    px(ctx, 52, 45, '#78350f', 3, 6);
  } else if (activeItem === 'candy') {
    px(ctx, 52, 40, '#e2e8f0', 2, 11);
    px(ctx, 49, 32, '#f43f5e', 8, 8);
    px(ctx, 50, 34, '#ffffff', 6, 2);
  }
}

interface PixelSlimeCanvasProps {
  config?: Partial<SlimeConfig> | null;
  size?: number;
  isWatering?: boolean;
  interactive?: boolean;
  showShadow?: boolean;
  onPoke?: () => void;
  className?: string;
}

export function PixelSlimeCanvas({
  config,
  size = 128,
  isWatering = false,
  interactive = true,
  showShadow = true,
  onPoke,
  className = '',
}: PixelSlimeCanvasProps) {
  const cfg = mergeSlimeConfig(config);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isBlinking, setIsBlinking] = useState(false);
  const [isPoked, setIsPoked] = useState(false);
  const hueRef = useRef(0);

  useEffect(() => {
    if (!cfg.autoBlink) return;
    const id = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 150);
    }, 3400);
    return () => clearInterval(id);
  }, [cfg.autoBlink]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    drawSlimeToCanvas(ctx, cfg, isBlinking, isWatering, hueRef.current);

    if (!cfg.rainbow) return;
    let raf = 0;
    let tick = 0;
    const loop = () => {
      tick++;
      if (tick % 3 === 0) {
        hueRef.current = (hueRef.current + 4) % 360;
        drawSlimeToCanvas(ctx, cfg, isBlinking, isWatering, hueRef.current);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [cfg, isBlinking, isWatering]);

  const sq = (cfg.animSquash ?? 14) / 100;
  const animVars = {
    '--slime-duration': `${(1.4 / (cfg.animSpeed || 1)).toFixed(2)}s`,
    '--slime-bounce-y': `-${cfg.animHeight ?? 14}px`,
    '--slime-squash-x': (1 + sq).toFixed(2),
    '--slime-squash-y': (1 - sq).toFixed(2),
    '--slime-stretch-x': (1 - sq * 0.7).toFixed(2),
    '--slime-stretch-y': (1 + sq * 0.85).toFixed(2),
  } as React.CSSProperties;

  const handleClick = () => {
    if (!interactive || isWatering) return;
    setIsPoked(true);
    onPoke?.();
    setTimeout(() => setIsPoked(false), 380);
  };

  return (
    <div className={`relative inline-flex flex-col items-center select-none ${className}`} style={animVars}>
      <div
        onClick={handleClick}
        className={`${isWatering ? 'g2v-slime-water' : cfg.animMode} ${isPoked ? 'g2v-slime-poke' : ''} ${
          interactive ? 'cursor-pointer' : ''
        }`}
        title={interactive ? 'คลิกเพื่อจิ้มสไลม์' : undefined}
      >
        <canvas
          ref={canvasRef}
          width={64}
          height={64}
          className="pixel-art-crisp block"
          style={{ width: size, height: size }}
        />
      </div>
      {showShadow && (
        <div
          className="g2v-shadow-anim rounded-full bg-slate-950/35 -mt-2"
          style={{ width: Math.round(size * 0.58), height: Math.max(6, Math.round(size * 0.08)) }}
        />
      )}
    </div>
  );
}
