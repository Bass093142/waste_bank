'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PixelSlimeCanvas, SlimeConfig } from './PixelSlimeCanvas';
import './pixel-art.css';

export type TreeType = 'sunflower' | 'sakura' | 'cactus' | 'mushroom';
export type StageBgType = 'bg-meadow' | 'bg-forest' | 'bg-lab' | 'bg-night';
export type LevelTargets = Record<1 | 2 | 3 | 4 | 5, number>;

export const TREE_TYPE_OPTIONS: { id: TreeType; label: string; labelEn: string; desc: string; descEn: string }[] = [
  { id: 'sakura', label: 'ต้นไม้ธรรมชาติ (ซากุระ 5 เลเวล)', labelEn: 'Natural World Tree (Sakura)', desc: 'พุ่มใบเขียวผลิดอกชมพู 5 ขั้น', descEn: '5 natural lush & sakura stages' },
  { id: 'sunflower', label: 'ต้นไม้แสงตะวัน (ทองคำ)', labelEn: 'Golden Sun Tree', desc: 'ใบสีทองอบอุ่นรับแสงอาทิตย์', descEn: 'Warm golden sun-kissed foliage' },
  { id: 'cactus', label: 'พฤกษามรกต (โอเอซิส)', labelEn: 'Emerald Oasis Tree', desc: 'โทนเขียวมรกตสดชื่นทนทาน', descEn: 'Deep emerald oasis tones' },
  { id: 'mushroom', label: 'พฤกษาเรืองแสง (แฟนตาซี)', labelEn: 'Bioluminescent Mystic Tree', desc: 'โทนฟ้า-ม่วงเรืองแสงยามค่ำคืน', descEn: 'Glowing cyan-violet mystic flora' },
];

export const STAGE_BG_OPTIONS: { id: StageBgType; label: string; labelEn: string; gradient: string }[] = [
  { id: 'bg-meadow', label: 'ท้องฟ้าธรรมชาติ (เปลี่ยนตามเลเวล)', labelEn: 'Natural Sky (Dynamic)', gradient: 'linear-gradient(180deg, #38bdf8 0%, #7dd3fc 58%, #16a34a 58%, #14532d 100%)' },
  { id: 'bg-forest', label: 'ป่าเรืองแสง', labelEn: 'Glowing Forest', gradient: 'linear-gradient(180deg, #064e3b 0%, #065f46 58%, #047857 58%, #022c22 100%)' },
  { id: 'bg-lab', label: 'ห้องแล็บ', labelEn: 'Eco Lab', gradient: 'linear-gradient(180deg, #1e293b 0%, #334155 62%, #475569 62%, #334155 100%)' },
  { id: 'bg-night', label: 'กลางคืน', labelEn: 'Starry Night', gradient: 'linear-gradient(180deg, #090d16 0%, #1e1b4b 60%, #172554 60%, #0f172a 100%)' },
];

export interface TreeLevelMeta {
  level: 1 | 2 | 3 | 4 | 5;
  minPercent: number;
  labelTh: string;
  labelEn: string;
  short: string;
  lush: string;
  color: string;
  leaves: string[];
  fireflies: number;
  butterflies: number;
}

export const TREE_LEVELS: Record<1 | 2 | 3 | 4 | 5, TreeLevelMeta> = {
  1: {
    level: 1,
    minPercent: 0,
    labelTh: 'LV.1 — ต้นกล้าน้อย (Sproutling)',
    labelEn: 'LV.1 — Sproutling',
    short: 'Sproutling',
    lush: '20%',
    color: '#4ade80',
    leaves: ['#86efac'],
    fireflies: 0,
    butterflies: 0,
  },
  2: {
    level: 2,
    minPercent: 20,
    labelTh: 'LV.2 — ต้นไม้อ่อน (Young Sapling)',
    labelEn: 'LV.2 — Young Sapling',
    short: 'Young Sapling',
    lush: '40%',
    color: '#22c55e',
    leaves: ['#86efac', '#4ade80'],
    fireflies: 2,
    butterflies: 0,
  },
  3: {
    level: 3,
    minPercent: 40,
    labelTh: 'LV.3 — ต้นไม้ใหญ่ร่มรื่น (Lush Oak)',
    labelEn: 'LV.3 — Lush Oak',
    short: 'Lush Oak',
    lush: '65%',
    color: '#84cc16',
    leaves: ['#4ade80', '#bbf7d0'],
    fireflies: 4,
    butterflies: 1,
  },
  4: {
    level: 4,
    minPercent: 65,
    labelTh: 'LV.4 — ต้นไม้ผลิบาน (Blooming Tree)',
    labelEn: 'LV.4 — Blooming Tree',
    short: 'Blooming Tree',
    lush: '85%',
    color: '#f472b6',
    leaves: ['#f9a8d4', '#fbcfe8', '#86efac'],
    fireflies: 6,
    butterflies: 2,
  },
  5: {
    level: 5,
    minPercent: 90,
    labelTh: 'LV.5 — พฤกษาใหญ่สง่างาม (Grand Heritage)',
    labelEn: 'LV.5 — Grand Heritage',
    short: 'Grand Heritage',
    lush: '100% MAX',
    color: '#facc15',
    leaves: ['#f9a8d4', '#bef264', '#fef08a', '#4ade80'],
    fireflies: 12,
    butterflies: 3,
  },
};

export function getDefaultLevelTargets(targetPoints = 5000): LevelTargets {
  const maxPts = Math.max(100, Number(targetPoints) || 5000);
  return {
    1: 0,
    2: Math.round(maxPts * 0.2),
    3: Math.round(maxPts * 0.4),
    4: Math.round(maxPts * 0.65),
    5: maxPts,
  };
}

export function getTreeStageInfo(growthPercent: number, lang: 'th' | 'en' = 'th') {
  const g = Math.max(0, Math.min(100, growthPercent));
  let level: 1 | 2 | 3 | 4 | 5 = 1;
  let nextTargetPercent: number | null = 20;

  if (g >= 90) {
    level = 5;
    nextTargetPercent = null;
  } else if (g >= 65) {
    level = 4;
    nextTargetPercent = 90;
  } else if (g >= 40) {
    level = 3;
    nextTargetPercent = 65;
  } else if (g >= 20) {
    level = 2;
    nextTargetPercent = 40;
  }

  const meta = TREE_LEVELS[level];
  return {
    level,
    stage: level,
    label: lang === 'th' ? meta.labelTh : meta.labelEn,
    labelTh: meta.labelTh,
    labelEn: meta.labelEn,
    short: meta.short,
    lush: meta.lush,
    color: meta.color,
    nextTargetPercent,
  };
}

export function getTreeStageByPoints(
  currentPoints: number,
  targetPoints = 5000,
  levelTargets?: Partial<LevelTargets> | null,
  lang: 'th' | 'en' = 'th'
) {
  const defaults = getDefaultLevelTargets(targetPoints);
  const targets: LevelTargets = {
    1: Number(levelTargets?.[1] ?? defaults[1]),
    2: Number(levelTargets?.[2] ?? defaults[2]),
    3: Number(levelTargets?.[3] ?? defaults[3]),
    4: Number(levelTargets?.[4] ?? defaults[4]),
    5: Number(levelTargets?.[5] ?? defaults[5]),
  };

  const cur = Math.max(0, Number(currentPoints) || 0);
  let level: 1 | 2 | 3 | 4 | 5 = 1;
  if (cur >= targets[5]) level = 5;
  else if (cur >= targets[4]) level = 4;
  else if (cur >= targets[3]) level = 3;
  else if (cur >= targets[2]) level = 2;

  const nextLevel = level < 5 ? ((level + 1) as 2 | 3 | 4 | 5) : null;
  const nextTargetPoints = nextLevel ? targets[nextLevel] : null;
  const pointsNeeded = nextTargetPoints !== null ? Math.max(0, nextTargetPoints - cur) : 0;

  const meta = TREE_LEVELS[level];
  return {
    level,
    stage: level,
    label: lang === 'th' ? meta.labelTh : meta.labelEn,
    labelTh: meta.labelTh,
    labelEn: meta.labelEn,
    short: meta.short,
    lush: meta.lush,
    color: meta.color,
    targets,
    nextTargetPoints,
    pointsNeeded,
  };
}

interface PixelPlantCanvasProps {
  treeType?: TreeType;
  growthPercent?: number;
  happy?: boolean;
  pxSize?: number;
}

export function PixelPlantCanvas({
  treeType = 'sakura',
  growthPercent = 25,
  pxSize = 4.5,
}: PixelPlantCanvasProps) {
  const { level } = getTreeStageInfo(growthPercent);
  const variantClass = treeType !== 'sakura' ? `g2v-tree-variant-${treeType}` : '';
  return (
    <div
      className={`g2v-tree-stage relative inline-block ${variantClass}`}
      style={{ ['--px' as string]: `${pxSize}px` }}
      data-level={level}
    >
      <div className="tree-viewport">
        <div className="tree-anim-wrap">
          <div className={`pixel-layer tree-${level}-base`} />
          <div className={`pixel-layer tree-${level}-glow`} />
        </div>
      </div>
    </div>
  );
}

interface PixelTreeStageProps {
  treeType?: TreeType;
  stageBg?: StageBgType;
  growthPercent?: number;
  currentPoints?: number;
  targetPoints?: number;
  levelTargets?: Partial<LevelTargets> | null;
  forcedLevel?: 1 | 2 | 3 | 4 | 5 | null;
  isWatering?: boolean;
  plantHappy?: boolean;
  toastText?: string | null;
  heightClass?: string;
  slimeConfig?: SlimeConfig;
  lang?: 'th' | 'en';
  height?: number;
}

const STAR_POSITIONS = [
  { left: 8, top: 12, delay: 0.2 },
  { left: 16, top: 24, delay: 1.1 },
  { left: 26, top: 10, delay: 0.6 },
  { left: 37, top: 18, delay: 1.7 },
  { left: 48, top: 8, delay: 0.4 },
  { left: 61, top: 15, delay: 1.4 },
  { left: 72, top: 22, delay: 0.9 },
  { left: 84, top: 11, delay: 2.0 },
  { left: 91, top: 28, delay: 0.5 },
  { left: 14, top: 42, delay: 1.8 },
  { left: 78, top: 38, delay: 1.2 },
  { left: 31, top: 34, delay: 2.3 },
];

export function PixelTreeStage({
  treeType = 'sakura',
  stageBg = 'bg-meadow',
  growthPercent = 0,
  currentPoints,
  targetPoints = 5000,
  levelTargets,
  forcedLevel = null,
  isWatering = false,
  plantHappy = false,
  toastText = null,
  heightClass = '',
  slimeConfig,
  lang = 'th',
  height = 310,
}: PixelTreeStageProps) {
  const stageInfo =
    typeof currentPoints === 'number'
      ? getTreeStageByPoints(currentPoints, targetPoints, levelTargets, lang)
      : getTreeStageInfo(growthPercent, lang);

  const lvl = (forcedLevel ?? stageInfo.level) as 1 | 2 | 3 | 4 | 5;
  const meta = TREE_LEVELS[lvl];

  const prevLevelRef = useRef<number>(lvl);
  const [flashActive, setFlashActive] = useState(false);

  useEffect(() => {
    if (lvl !== prevLevelRef.current) {
      setFlashActive(true);
      const timer = setTimeout(() => setFlashActive(false), 650);
      prevLevelRef.current = lvl;
      return () => clearTimeout(timer);
    }
  }, [lvl]);

  const particles = useMemo(() => {
    const leafCount = lvl * 3 + 2;
    const leaves = Array.from({ length: leafCount }, (_, i) => ({
      left: 14 + ((i * 23) % 72),
      top: 12 + ((i * 11) % 24),
      bg: meta.leaves[i % meta.leaves.length],
      dur: 3.4 + (i % 4) * 0.6,
      delay: (i * 0.45) % 3,
    }));

    const fireflies = Array.from({ length: meta.fireflies }, (_, i) => ({
      left: 16 + ((i * 19) % 66),
      top: 24 + ((i * 13) % 52),
      dur: 2.2 + (i % 3) * 0.6,
      delay: (i * 0.35) % 2,
    }));

    const butterflies = Array.from({ length: meta.butterflies }, (_, i) => ({
      left: 24 + i * 18,
      top: 36 + (i % 2) * 16,
      delay: -i * 2.1,
    }));

    return { leaves, fireflies, butterflies };
  }, [lvl, meta.fireflies, meta.butterflies, meta.leaves]);

  const customBgStyle =
    stageBg && stageBg !== 'bg-meadow'
      ? {
          minHeight: `${height}px`,
          background:
            STAGE_BG_OPTIONS.find((b) => b.id === stageBg)?.gradient || undefined,
        }
      : { minHeight: `${height}px` };

  const treeVariantClass = treeType !== 'sakura' ? `g2v-tree-variant-${treeType}` : '';

  return (
    <div
      className="g2v-tree-stage w-full"
      style={{ ['--accent' as string]: meta.color }}
    >
      <div className={`stage ${heightClass}`} data-level={lvl} style={customBgStyle}>
        {/* Sky & Natural Atmosphere */}
        <div className="sun-orb" />
        <div className="sky-stars">
          {STAR_POSITIONS.map((s, idx) => (
            <div
              key={idx}
              className="sky-star"
              style={{
                left: `${s.left}%`,
                top: `${s.top}%`,
                animationDelay: `${s.delay}s`,
              }}
            />
          ))}
        </div>
        <div className="sunbeams" />
        <div className="cloud" style={{ left: '-60px' }} />
        <div className="cloud c2" style={{ left: '120px' }} />
        <div className="cloud c3" style={{ left: '280px' }} />
        <div className="bird" style={{ left: '-40px' }} />
        <div className="bird b2" style={{ left: '-90px' }} />
        <div className="hills-back" />
        <div className="mist-band" />

        {/* Grass Strip */}
        <div className="grass-strip">
          {Array.from({ length: 18 }, (_, i) => (
            <div
              key={i}
              className="grass-tuft"
              style={{
                height: `${8 + (i % 3) * 4}px`,
                animationDelay: `${i * 0.14}s`,
              }}
            />
          ))}
        </div>

        {/* Top HUD */}
        <div className="hud-top">
          <div className="badge text-white">
            {lang === 'th' ? meta.labelTh : meta.labelEn}
          </div>
          <div className="badge text-emerald-200">
            🌿 {lang === 'th' ? 'ความอุดมสมบูรณ์' : 'Fertility'}: {meta.lush}
          </div>
        </div>

        <div className="aura-ring" />

        {/* Nature Particles */}
        <div className="particles">
          {particles.leaves.map((lf, i) => (
            <div
              key={`leaf-${i}`}
              className="p-leaf"
              style={{
                left: `${lf.left}%`,
                top: `${lf.top}%`,
                background: lf.bg,
                animationDuration: `${lf.dur}s`,
                animationDelay: `${lf.delay}s`,
              }}
            />
          ))}
          {particles.fireflies.map((ff, i) => (
            <div
              key={`ff-${i}`}
              className="p-firefly"
              style={{
                left: `${ff.left}%`,
                top: `${ff.top}%`,
                background: '#fef08a',
                boxShadow: '0 0 8px #facc15',
                animationDuration: `${ff.dur}s`,
                animationDelay: `${ff.delay}s`,
              }}
            />
          ))}
          {particles.butterflies.map((bf, i) => (
            <div
              key={`bf-${i}`}
              className="butterfly"
              style={{
                left: `${bf.left}%`,
                top: `${bf.top}%`,
                animationDelay: `${bf.delay}s`,
              }}
            />
          ))}
        </div>

        {/* Center Stage: Slime + Watering Stream + 5-Level Tree */}
        <div className="relative z-10 flex items-end justify-center gap-2 sm:gap-5">
          {slimeConfig && (
            <div
              className={`relative mb-2 transition-transform duration-300 ${
                isWatering ? 'g2v-slime-watering' : ''
              }`}
            >
              <PixelSlimeCanvas
                config={slimeConfig}
                size={68}
                isWatering={isWatering || plantHappy}
              />

              {/* Pixel Watering Stream from Slime to Tree */}
              {isWatering && (
                <>
                  <span className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-sky-500 px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow-md border border-white/60 animate-bounce">
                    💧 {lang === 'th' ? 'กำลังรดน้ำ!' : 'Watering!'}
                  </span>
                  <div className="pointer-events-none absolute top-3 left-10 z-20">
                    {[0, 1, 2, 3, 4, 5].map((d) => (
                      <div
                        key={d}
                        className="g2v-water-drop"
                        style={{
                          animationDelay: `${d * 0.12}s`,
                          top: `${(d % 3) * 4}px`,
                          left: `${(d % 2) * 5}px`,
                        }}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          <div className={`relative tree-viewport ${treeVariantClass}`}>
            <div className="tree-anim-wrap">
              <div className={`pixel-layer tree-${lvl}-base`} />
              <div className={`pixel-layer tree-${lvl}-glow`} />
            </div>

            {isWatering && (
              <>
                <div
                  className="g2v-splash-ring"
                  style={{ bottom: '8px', left: '50%', marginLeft: '-17px' }}
                />
                <span className="pointer-events-none absolute -top-2 right-2 text-xs font-black text-sky-200 drop-shadow animate-bounce">
                  +💧 XP
                </span>
              </>
            )}
          </div>
        </div>

        {toastText && (
          <div className="pointer-events-none absolute top-11 left-1/2 -translate-x-1/2 z-30 rounded-full bg-emerald-600/95 px-3 py-1 text-xs font-extrabold text-white shadow-lg border border-white/40 animate-bounce">
            {toastText}
          </div>
        )}

        {/* Level-up Flash Overlay */}
        <div className={`levelup-flash ${flashActive ? 'active' : ''}`} />
      </div>
    </div>
  );
}
