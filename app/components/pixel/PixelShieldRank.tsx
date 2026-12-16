'use client';

import React, { useMemo, useState } from 'react';
import { useLanguage } from '@/app/contexts/LanguageContext';
import './pixel-art.css';

export interface ShieldRankDef {
  id: 1 | 2 | 3 | 4 | 5;
  tier: string;
  name: string;
  thaiName: string;
  desc: string;
  descEn?: string;
  minCarbon: number;
  maxCarbon: number | null;
  color: string;
  borderColor: string;
  bgGradient: string;
  palette: Record<string, string | null>;
  grid: string[];
  particles: number;
  particleColors?: string[];
  fxTags: string[];
}

export const SHIELD_RANKS: ShieldRankDef[] = [
  {
    id: 1,
    tier: 'RANK I',
    name: 'IRON SHIELD',
    thaiName: 'โล่เหล็กกล้า (Lv.1)',
    desc: 'โล่เหล็กเริ่มต้นทรงคลาสสิก 16x16 ประดับอัญมณีมรกตตรงกลาง พร้อมการลอยตัวและออร่าสีเงินนุ่มนวล',
    descEn: 'Starter 16x16 iron shield set with an emerald gem, gentle levitation, and soft silver aura.',
    minCarbon: 0,
    maxCarbon: 10,
    color: '#cbd5e1',
    borderColor: '#64748b',
    bgGradient: 'linear-gradient(180deg, rgba(15,23,42,0.92) 0%, rgba(51,65,85,0.45) 100%)',
    palette: {
      '.': null, O: '#0f172a', D: '#475569', S: '#94a3b8', L: '#e2e8f0', W: '#ffffff', G: '#22c55e',
    },
    grid: [
      '....OOOOOOOO....',
      '...OLLSSSSSSO...',
      '..OLWSSSSSSSSO..',
      '..OLSSDDDDSSSO..',
      '..OSSDOOOODSSO..',
      '..OSSDOGGODSSO..',
      '..OSSDOGGODSSO..',
      '..OSSDOOOODSSO..',
      '...OSSDDDDSSO...',
      '...OSSSSSSSSO...',
      '....OSSSSSSO....',
      '.....OSSSSO.....',
      '......OSSO......',
      '.......OO.......',
      '................',
      '................',
    ],
    particles: 0,
    fxTags: ['16x16 Iron Shield', 'Stepped Float', 'Subtle Glow'],
  },
  {
    id: 2,
    tier: 'RANK II',
    name: 'EMERALD SHIELD',
    thaiName: 'โล่อัศวินมรกต (Lv.2)',
    desc: 'อัปเกรดเป็นโล่ติดปีกสีเงิน-เขียวมรกต มีแสงสะท้อนวิ่งพาดผ่านตัวโล่ (Glint Sweep) และละอองพิกเซลลอยขึ้น',
    descEn: 'Winged silver-emerald shield with sweeping light glint and rising pixel sparkles.',
    minCarbon: 10,
    maxCarbon: 50,
    color: '#34d399',
    borderColor: '#10b981',
    bgGradient: 'linear-gradient(180deg, rgba(6,24,18,0.94) 0%, rgba(16,185,129,0.24) 100%)',
    palette: {
      '.': null, O: '#022c22', D: '#065f46', G: '#10b981', L: '#6ee7b7', S: '#cbd5e1', W: '#ffffff',
    },
    grid: [
      '.OO..........OO.',
      'OWSO..OOOO..OSWO',
      'OWSSOOLLLLOOSSWO',
      '.OWSSLGGGGLSSWO.',
      '..OSSGWWWWGSSO..',
      '...OLGWWWWGLO...',
      '...OLGGGGGGGLO..',
      '...ODGGGGGGDO...',
      '....ODLLLLDO....',
      '....OSSSSSSO....',
      '.....OGGGGO.....',
      '......OGGO......',
      '.......OO.......',
      '................',
      '................',
      '................',
    ],
    particles: 5,
    particleColors: ['#6ee7b7', '#34d399'],
    fxTags: ['Winged Emerald', 'Glint Sweep', 'Pixel Dust'],
  },
  {
    id: 3,
    tier: 'RANK III',
    name: 'ROYAL GOLD SHIELD',
    thaiName: 'โล่ทองคำราชา (Lv.3)',
    desc: 'โล่ทองคำประดับยอดมงกุฎและอัญมณีทับทิมสีแดง มีดาวพิกเซลโคจรรอบโล่และออร่าสีทองเต้นเป็นจังหวะ',
    descEn: 'Crowned royal gold shield with ruby core, orbiting pixel stars, and golden pulse aura.',
    minCarbon: 50,
    maxCarbon: 100,
    color: '#facc15',
    borderColor: '#eab308',
    bgGradient: 'linear-gradient(180deg, rgba(24,18,6,0.95) 0%, rgba(234,179,8,0.22) 100%)',
    palette: {
      '.': null, O: '#422006', D: '#b45309', G: '#eab308', Y: '#fde047', W: '#ffffff', R: '#ef4444', P: '#fca5a5',
    },
    grid: [
      '..O...O..O...O..',
      '.OYO.OYOOYO.OYO.',
      '.OYGGGGGGGGGGYO.',
      '..OGGYYYYYYGGO..',
      '.OOGGRRRRRRGGOO.',
      'OYGGRRPWWRRRGGYO',
      '.OOGGRRRRRRGGOO.',
      '..OGGYYYYYYGGO..',
      '..ODGGGGGGGGDO..',
      '...ODGYYYYGDO...',
      '....ODGGGGDO....',
      '.....ODGGDO.....',
      '......ODDO......',
      '.......OO.......',
      '................',
      '................',
    ],
    particles: 9,
    particleColors: ['#fde047', '#f59e0b', '#ef4444'],
    fxTags: ['Crowned Gold', 'Orbiting Sparkles', 'Ruby Core'],
  },
  {
    id: 4,
    tier: 'RANK IV',
    name: 'DIAMOND AEGIS',
    thaiName: 'โล่เพชรนิลกาฬ (Lv.4)',
    desc: 'โล่เพชรทรงปีกคริสตัลสีฟ้าไซอันและม่วงอเมทิสต์ มีวงแหวนเวทมนตร์หมุนสวนทาง 2 ชั้น และประกายสายฟ้าฟาด',
    descEn: 'Crystal cyan-amethyst winged diamond aegis with dual counter-rotating rings and lightning.',
    minCarbon: 100,
    maxCarbon: 300,
    color: '#38bdf8',
    borderColor: '#38bdf8',
    bgGradient: 'linear-gradient(180deg, rgba(8,22,38,0.96) 0%, rgba(56,189,248,0.22) 100%)',
    palette: {
      '.': null, O: '#082f49', B: '#0284c7', C: '#38bdf8', I: '#bae6fd', W: '#ffffff', V: '#a855f7', P: '#e879f9',
    },
    grid: [
      '......O..O......',
      '.....OIWWIO.....',
      'OO...OICCIO...OO',
      'OCIO.OICVIO.OICO',
      'OBCIOOVPPVOICIBO',
      '.OBCIOCWWCOICBO.',
      '..OBCICCVCICBO..',
      '..OOBBCCCCBBOO..',
      '...OICCCCCICO...',
      '....OICWWCIO....',
      '....OICCCICO....',
      '.....OICCIO.....',
      '......OIIO......',
      '.......OO.......',
      '................',
      '................',
    ],
    particles: 14,
    particleColors: ['#38bdf8', '#c084fc', '#ffffff'],
    fxTags: ['Crystal Wing', 'Dual Magic Rings', 'Electric Sparks'],
  },
  {
    id: 5,
    tier: 'RANK V',
    name: 'CELESTIAL AEGIS',
    thaiName: 'โล่เทพเจ้าเอจิส (Lv.5)',
    desc: 'โล่ระดับสูงสุด! โล่เอจิสติดปีกเซราฟิมสวมมงกุฎทองคำ ออร่าสีรุ้งพริซึมหมุนวน วงแหวนคอสมิก 2 ชั้น และคลื่น Shockwave',
    minCarbon: 300,
    maxCarbon: null,
    color: '#f43f5e',
    borderColor: '#f43f5e',
    bgGradient: 'linear-gradient(160deg, #270b36 0%, #09131d 55%, #2b0b1e 100%)',
    palette: {
      '.': null, O: '#1e052b', Y: '#fde047', W: '#ffffff', R: '#f43f5e', P: '#f472b6', V: '#a855f7', C: '#38bdf8', G: '#4ade80',
    },
    grid: [
      '....OOOOOOOO....',
      '...OYYYYYYYYO...',
      '.OO.OYYWWYYO.OO.',
      'OWWO.OYYYYO.OWWO',
      'OWPPOORRRROOPPWO',
      'ORPPVOCCCCOVPPRO',
      '.ORPVOCWWCOVPRO.',
      '..ORVOCGGCOVRO..',
      '..OORVCCCCVROO..',
      '...OOVGGGGVOO...',
      '....OVPWWPVO....',
      '....OVRRRRVO....',
      '.....OVPPVO.....',
      '......OVVO......',
      '.......OO.......',
      '................',
    ],
    particles: 20,
    particleColors: ['#f43f5e', '#fde047', '#4ade80', '#38bdf8', '#c084fc'],
    fxTags: ['Prismatic Rainbow', 'Cosmic Halos', 'Shockwave Ring'],
  },
];

export function getShieldRankByCarbon(carbonKg: number): ShieldRankDef {
  const c = Number.isFinite(carbonKg) ? Math.max(0, carbonKg) : 0;
  if (c >= 300) return SHIELD_RANKS[4];
  if (c >= 100) return SHIELD_RANKS[3];
  if (c >= 50) return SHIELD_RANKS[2];
  if (c >= 10) return SHIELD_RANKS[1];
  return SHIELD_RANKS[0];
}

function buildShieldShadow(rank: ShieldRankDef, pxSize: number): string {
  const shadows: string[] = [];
  for (let y = 0; y < rank.grid.length; y++) {
    const row = rank.grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      const color = rank.palette[ch];
      if (color) {
        shadows.push(`${x * pxSize}px ${y * pxSize}px 0 ${color}`);
      }
    }
  }
  return shadows.join(', ');
}

export function playRankChiptune(rankId: number) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notesByRank: Record<number, number[]> = {
      1: [261.63, 329.63],
      2: [329.63, 392.0, 523.25],
      3: [392.0, 493.88, 587.33, 783.99],
      4: [440.0, 554.37, 659.25, 880.0, 1108.73],
      5: [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98],
    };
    const notes = notesByRank[rankId] || notesByRank[1];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = rankId >= 4 ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);
      gain.gain.setValueAtTime(0.06, now + idx * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.18);
    });
  } catch {
    // ignore audio restrictions
  }
}

interface PixelShieldBadgeProps {
  rankId?: 1 | 2 | 3 | 4 | 5;
  carbonKg?: number;
  pxSize?: number;
  showEffects?: boolean;
  className?: string;
}

export function PixelShieldBadge({
  rankId,
  carbonKg = 0,
  pxSize = 4,
  showEffects = true,
  className = '',
}: PixelShieldBadgeProps) {
  const rank = useMemo(() => {
    if (rankId) return SHIELD_RANKS.find((r) => r.id === rankId) || SHIELD_RANKS[0];
    return getShieldRankByCarbon(carbonKg);
  }, [rankId, carbonKg]);

  const boxShadow = useMemo(() => buildShieldShadow(rank, pxSize), [rank, pxSize]);
  const stageSize = pxSize * 22;

  const animStyle: React.CSSProperties =
    rank.id === 1
      ? { animation: 'g2vFloatSlow 3s steps(4) infinite' }
      : rank.id === 2
      ? { animation: 'g2vFloatMedium 2.2s steps(6) infinite', filter: 'drop-shadow(0 0 8px rgba(52,211,153,0.65))' }
      : rank.id === 3
      ? { animation: 'g2vFloatHero 2s steps(6) infinite', filter: 'drop-shadow(0 0 10px rgba(250,204,21,0.72))' }
      : rank.id === 4
      ? { animation: 'g2vFloatHero 1.6s steps(8) infinite', filter: 'drop-shadow(0 0 12px rgba(56,189,248,0.85))' }
      : { animation: 'g2vMythicFloat 1.4s steps(6) infinite, g2vMythicGlow 2.4s linear infinite' };

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-2xl ${className}`}
      style={{ width: stageSize, height: stageSize }}
      aria-label={`${rank.tier} ${rank.name}`}
    >
      {showEffects && (
        <>
          <div
            className="absolute rounded-full pointer-events-none"
            style={{
              width: stageSize * 0.78,
              height: stageSize * 0.78,
              background:
                rank.id === 5
                  ? 'conic-gradient(from 0deg, rgba(244,63,94,0.55), rgba(250,204,21,0.55), rgba(74,222,128,0.55), rgba(56,189,248,0.55), rgba(192,132,252,0.55), rgba(244,63,94,0.55))'
                  : `radial-gradient(circle, ${rank.color}55 0%, transparent 72%)`,
              filter: rank.id === 5 ? 'blur(6px)' : undefined,
              animation: rank.id === 5 ? 'g2vSpinStep 3s linear infinite' : 'g2vPulseStep 2s steps(4) infinite',
            }}
          />
          {rank.id === 3 && (
            <div
              className="absolute pointer-events-none"
              style={{ width: stageSize * 0.8, height: stageSize * 0.8, animation: 'g2vSpinStep 6s steps(24) infinite' }}
            >
              <span className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-yellow-300 shadow-[0_0_8px_#f59e0b]" />
              <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-yellow-300 shadow-[0_0_8px_#f59e0b]" />
            </div>
          )}
          {rank.id === 4 && (
            <>
              <div
                className="absolute pointer-events-none border-2 border-sky-400/70"
                style={{ width: stageSize * 0.76, height: stageSize * 0.76, animation: 'g2vSpinStep 8s steps(32) infinite' }}
              />
              <div
                className="absolute pointer-events-none border-2 border-purple-400/70"
                style={{ width: stageSize * 0.64, height: stageSize * 0.64, animation: 'g2vSpinStepReverse 5s steps(24) infinite' }}
              />
            </>
          )}
          {rank.id === 5 && (
            <>
              <div
                className="absolute pointer-events-none border-4 border-dotted border-yellow-300"
                style={{ width: stageSize * 0.86, height: stageSize * 0.86, animation: 'g2vSpinStep 4s steps(16) infinite' }}
              />
              <div
                className="absolute pointer-events-none border-2 border-dashed border-sky-400"
                style={{ width: stageSize * 0.68, height: stageSize * 0.68, animation: 'g2vSpinStepReverse 3s steps(16) infinite' }}
              />
            </>
          )}
        </>
      )}

      <div
        className="relative z-10 pixel-art-crisp"
        style={{ width: pxSize * 16, height: pxSize * 16, ...animStyle }}
      >
        <div style={{ width: pxSize, height: pxSize, boxShadow }} />
      </div>
    </div>
  );
}

interface PixelShieldShowcaseProps {
  currentRankId?: 1 | 2 | 3 | 4 | 5;
  soundEnabled?: boolean;
}

export function PixelShieldShowcase({ currentRankId = 5, soundEnabled = false }: PixelShieldShowcaseProps) {
  const { lang } = useLanguage();
  const isTh = lang === 'th';
  const [selectedId, setSelectedId] = useState<1 | 2 | 3 | 4 | 5>(currentRankId);
  const selected = SHIELD_RANKS.find((r) => r.id === selectedId) || SHIELD_RANKS[0];

  const handleSelect = (id: 1 | 2 | 3 | 4 | 5) => {
    setSelectedId(id);
    if (soundEnabled) playRankChiptune(id);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {SHIELD_RANKS.map((rank) => {
          const isSelected = rank.id === selectedId;
          const isUnlocked = rank.id <= currentRankId;
          return (
            <button
              key={rank.id}
              type="button"
              onClick={() => handleSelect(rank.id)}
              className={`relative rounded-2xl p-3 flex flex-col items-center text-center transition-all cursor-pointer border-2 ${
                isSelected ? 'ring-2 ring-emerald-400 scale-[1.02]' : 'opacity-85 hover:opacity-100'
              }`}
              style={{
                borderColor: rank.borderColor,
                background: rank.bgGradient,
              }}
            >
              <span
                className="text-[10px] font-bold px-2 py-0.5 rounded border mb-2 bg-slate-950/80"
                style={{ color: rank.color, borderColor: rank.color }}
              >
                {rank.tier}
              </span>
              <PixelShieldBadge rankId={rank.id} pxSize={3.5} />
              <div className="mt-2 text-xs font-bold text-white">{rank.name}</div>
              <div className="text-[11px] text-slate-300 mt-0.5">{isTh ? rank.thaiName : rank.name}</div>
              <div className="mt-1.5 text-[10px] font-semibold text-emerald-300">
                {rank.minCarbon === 0 ? (isTh ? 'เริ่มต้น (0+ กก.)' : 'Starter (0+ kg)') : `${rank.minCarbon.toLocaleString(isTh ? 'th-TH' : 'en-US')}+ ${isTh ? 'กก.' : 'kg'}`}
              </div>
              {!isUnlocked && (
                <span className="mt-1 text-[10px] px-1.5 py-0.5 rounded bg-slate-900/80 text-slate-400">
                  {isTh ? 'ยังไม่ปลดล็อก' : 'Locked'}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Rank Inspector */}
      <div
        className="rounded-2xl border-2 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5"
        style={{ borderColor: selected.borderColor, background: selected.bgGradient }}
      >
        <div className="bg-slate-950/70 rounded-xl p-3 border border-white/10 shrink-0">
          <PixelShieldBadge rankId={selected.id} pxSize={5} />
        </div>
        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
            <span
              className="text-[11px] font-bold px-2.5 py-0.5 rounded border bg-slate-950/80"
              style={{ color: selected.color, borderColor: selected.color }}
            >
              {selected.tier}
            </span>
            <h4 className="text-base sm:text-lg font-bold" style={{ color: selected.color }}>
              {selected.name} — {selected.thaiName}
            </h4>
          </div>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed mb-3">{selected.desc}</p>
          <div className="flex flex-wrap justify-center sm:justify-start gap-1.5">
            {selected.fxTags.map((tag) => (
              <span
                key={tag}
                className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-200"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
