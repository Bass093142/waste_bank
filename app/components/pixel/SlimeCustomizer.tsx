'use client';

import React, { useState } from 'react';
import { useLanguage } from '@/app/contexts/LanguageContext';
import { WoodenPixelIcon } from './WoodenPixelIcons';
import { Palette, Smile, Crown, Sparkles, Shuffle, Save, Check } from 'lucide-react';
import {
  SlimeConfig,
  SLIME_PRESET_PALETTES,
  SlimeShape,
  SlimeEyes,
  SlimeMouth,
  SlimeHat,
  SlimeItem,
  SlimePattern,
  SlimeAura,
  SlimeAnimMode,
  PixelSlimeCanvas,
} from './PixelSlimeCanvas';

interface SlimeCustomizerProps {
  value: SlimeConfig;
  onChange: (next: SlimeConfig) => void;
  onSave?: (cfg: SlimeConfig) => Promise<void> | void;
  saving?: boolean;
  saved?: boolean;
}

const SHAPES: { id: SlimeShape; label: string; labelEn?: string }[] = [
  { id: 'classic', label: 'คลาสสิก', labelEn: 'Classic' },
  { id: 'droplet', label: 'หยดน้ำ', labelEn: 'Droplet' },
  { id: 'cube', label: 'เหลี่ยม', labelEn: 'Cube' },
  { id: 'cat', label: 'หูแมว', labelEn: 'Cat Ears' },
  { id: 'king', label: 'ราชา', labelEn: 'King' },
];

const EYES: { id: SlimeEyes; label: string; labelEn?: string }[] = [
  { id: 'cute', label: 'ตาแบ๊ว', labelEn: 'Cute' },
  { id: 'dot', label: 'ตาจุด', labelEn: 'Dot' },
  { id: 'wink', label: 'วิ้งค์', labelEn: 'Wink' },
  { id: 'heart', label: 'ตาหัวใจ', labelEn: 'Hearts' },
  { id: 'angry', label: 'มุ่งมั่น', labelEn: 'Determined' },
  { id: 'sleepy', label: 'ง่วงนอน', labelEn: 'Sleepy' },
  { id: 'shades', label: 'แว่นดำ', labelEn: 'Shades' },
];

const MOUTHS: { id: SlimeMouth; label: string; labelEn?: string }[] = [
  { id: 'smile', label: 'ยิ้ม', labelEn: 'Smile' },
  { id: 'cat', label: 'ปากแมว :3', labelEn: 'Cat :3' },
  { id: 'open', label: 'ว้าว :O', labelEn: 'Wow :O' },
  { id: 'happy', label: 'ดีใจมาก', labelEn: 'Happy' },
  { id: 'blep', label: 'แลบลิ้น', labelEn: 'Blep' },
  { id: 'none', label: 'ไม่มีปาก', labelEn: 'None' },
];

const HATS: { id: SlimeHat; label: string; labelEn?: string }[] = [
  { id: 'none', label: 'ไม่มี', labelEn: 'None' },
  { id: 'sprout', label: 'ต้นกล้า', labelEn: 'Sprout' },
  { id: 'crown', label: 'มงกุฎ', labelEn: 'Crown' },
  { id: 'ribbon', label: 'โบว์', labelEn: 'Ribbon' },
  { id: 'wizard', label: 'หมวกพ่อมด', labelEn: 'Wizard Hat' },
  { id: 'flower', label: 'ดอกไม้', labelEn: 'Flower' },
  { id: 'halo', label: 'วงแหวน', labelEn: 'Halo' },
  { id: 'bunny', label: 'หูกระต่าย', labelEn: 'Bunny Ears' },
];

const ITEMS: { id: SlimeItem; label: string; labelEn?: string }[] = [
  { id: 'none', label: 'ไม่มี', labelEn: 'None' },
  { id: 'can', label: 'บัวรดน้ำ', labelEn: 'Watering Can' },
  { id: 'wand', label: 'คทาเวท', labelEn: 'Magic Wand' },
  { id: 'sword', label: 'ดาบพิกเซล', labelEn: 'Pixel Sword' },
  { id: 'candy', label: 'อมยิ้ม', labelEn: 'Candy' },
];

const PATTERNS: { id: SlimePattern; label: string; labelEn?: string }[] = [
  { id: 'none', label: 'เรียบ', labelEn: 'Plain' },
  { id: 'bubbles', label: 'ฟองอากาศ', labelEn: 'Bubbles' },
  { id: 'stars', label: 'ดาว', labelEn: 'Stars' },
  { id: 'hearts', label: 'หัวใจ', labelEn: 'Hearts' },
];

const AURAS: { id: SlimeAura; label: string; labelEn?: string }[] = [
  { id: 'none', label: 'ไม่มี', labelEn: 'None' },
  { id: 'sparkles', label: 'วิ้งค์ๆ', labelEn: 'Sparkles' },
  { id: 'hearts', label: 'หัวใจ', labelEn: 'Hearts' },
  { id: 'bubbles', label: 'หยดน้ำ', labelEn: 'Droplet' },
];

const ANIMS: { id: SlimeAnimMode; label: string; labelEn?: string }[] = [
  { id: 'g2v-slime-bounce', label: 'เด้งดึ๋ง (Bounce)', labelEn: 'Bounce' },
  { id: 'g2v-slime-squish', label: 'นุ่มนิ่ม (Squish)', labelEn: 'Squish' },
  { id: 'g2v-slime-float', label: 'ลอยตัว (Float)', labelEn: 'Float' },
  { id: 'g2v-slime-wiggle', label: 'ดุ๊กดิ๊ก (Wiggle)', labelEn: 'Wiggle' },
];

export function SlimeCustomizer({ value, onChange, onSave, saving = false, saved = false }: SlimeCustomizerProps) {
  const { lang } = useLanguage();
  const isTh = lang === 'th';
  const [tab, setTab] = useState<'color' | 'face' | 'decor' | 'anim'>('color');

  const update = (patch: Partial<SlimeConfig>) => onChange({ ...value, ...patch });

  const handleRandom = () => {
    const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const pal = pick(SLIME_PRESET_PALETTES);
    onChange({
      ...value,
      rainbow: false,
      colorBody: pal.body,
      colorHighlight: pal.hi,
      colorShadow: pal.sh,
      colorOutline: pal.out,
      shape: pick(SHAPES).id,
      eyes: pick(EYES).id,
      mouth: pick(MOUTHS).id,
      hat: pick(HATS).id,
      item: pick(ITEMS).id,
      pattern: pick(PATTERNS).id,
      aura: pick(AURAS).id,
    });
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
      {/* Header + Preview strip */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-4">
          <div className="w-24 h-24 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-center shrink-0">
            <PixelSlimeCanvas config={value} size={84} showShadow={false} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{isTh ? 'สตูดิโอแต่งสไลม์พิกเซล' : 'Pixel Slime Studio'}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isTh ? 'ปรับแต่งรูปทรง สี หน้าตา หมวก และอนิเมชั่นของคู่หูรักษ์โลก' : 'Customize shape, color, face, gear, and animation of your eco buddy'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleRandom}
            className="flex-1 sm:flex-initial min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Shuffle className="w-4 h-4" />
            {isTh ? 'สุ่มสไลม์' : 'Randomize'}
          </button>
          {onSave && (
            <button
              type="button"
              onClick={() => onSave(value)}
              disabled={saving}
              className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
            >
              {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {saving ? (isTh ? 'กำลังบันทึก...' : 'Saving...') : saved ? (isTh ? 'บันทึกแล้ว!' : 'Saved!') : (isTh ? 'บันทึกสไลม์' : 'Save Slime')}
            </button>
          )}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="grid grid-cols-4 gap-1.5 bg-slate-100 dark:bg-slate-800/70 p-1 rounded-xl">
        {[
          { id: 'color', label: isTh ? 'สี & รูปทรง' : 'Color & Shape', pixelIcon: 'star' as const },
          { id: 'face', label: isTh ? 'หน้าตา' : 'Face', pixelIcon: 'heart' as const },
          { id: 'decor', label: isTh ? 'ของตกแต่ง' : 'Decor', pixelIcon: 'crown' as const },
          { id: 'anim', label: isTh ? 'อนิเมชั่น' : 'Animation', pixelIcon: 'sparkles' as const },
        ].map((item) => {
          
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`min-h-[40px] px-2 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                active
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700/60'
              }`}
            >
              <WoodenPixelIcon name={item.pixelIcon} pxSize={1.05} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'color' && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">{isTh ? 'รูปทรงสไลม์' : 'Slime Shape'}</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {SHAPES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => update({ shape: s.id })}
                  className={`min-h-[40px] px-2 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-all ${
                    value.shape === s.id
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {isTh ? s.label : (s.labelEn || s.label)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">{isTh ? 'ชุดสีสำเร็จรูป' : 'Color Presets'}</p>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {SLIME_PRESET_PALETTES.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() =>
                    update({
                      rainbow: false,
                      colorBody: p.body,
                      colorHighlight: p.hi,
                      colorShadow: p.sh,
                      colorOutline: p.out,
                    })
                  }
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-emerald-500 flex flex-col items-center gap-1 cursor-pointer"
                >
                  <span className="w-6 h-6 rounded-md border border-slate-900/20" style={{ backgroundColor: p.body }} />
                  <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300">{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
            <label className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>{isTh ? 'สีตัว' : 'Body'}</span>
              <input
                type="color"
                value={value.colorBody}
                onChange={(e) => update({ colorBody: e.target.value, rainbow: false })}
                className="w-8 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
            </label>
            <label className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>{isTh ? 'แสงสะท้อน' : 'Highlight'}</span>
              <input
                type="color"
                value={value.colorHighlight}
                onChange={(e) => update({ colorHighlight: e.target.value })}
                className="w-8 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
            </label>
            <label className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>{isTh ? 'เงาใต้ตัว' : 'Shadow'}</span>
              <input
                type="color"
                value={value.colorShadow}
                onChange={(e) => update({ colorShadow: e.target.value })}
                className="w-8 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
            </label>
            <label className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
              <span>{isTh ? 'เส้นขอบ' : 'Outline'}</span>
              <input
                type="color"
                value={value.colorOutline}
                onChange={(e) => update({ colorOutline: e.target.value })}
                className="w-8 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={value.outlineOn}
                onChange={(e) => update({ outlineOn: e.target.checked })}
                className="w-4 h-4 accent-emerald-600"
              />
              <span>{isTh ? 'แสดงเส้นขอบพิกเซล' : 'Pixel Outline'}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={value.rainbow}
                onChange={(e) => update({ rainbow: e.target.checked })}
                className="w-4 h-4 accent-pink-500"
              />
              <span>{isTh ? 'โหมดสีรุ้ง (Rainbow)' : 'Rainbow Mode'}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={value.ditherOn}
                onChange={(e) => update({ ditherOn: e.target.checked })}
                className="w-4 h-4 accent-sky-500"
              />
              <span>{isTh ? 'ไล่เงา Pixel Dithering' : 'Pixel Dithering'}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={value.coreOn}
                onChange={(e) => update({ coreOn: e.target.checked })}
                className="w-4 h-4 accent-amber-500"
              />
              <span>{isTh ? 'แกนเจลลี่เรืองแสง' : 'Glowing Core'}</span>
            </label>
          </div>
        </div>
      )}

      {tab === 'face' && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">{isTh ? 'ดวงตา' : 'Eyes'}</p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {EYES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => update({ eyes: item.id })}
                  className={`min-h-[40px] px-2 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                    value.eyes === item.id
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">{isTh ? 'ปาก' : 'Mouth'}</p>
            <div className="grid grid-cols-3 gap-2">
              {MOUTHS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => update({ mouth: item.id })}
                  className={`min-h-[40px] px-2 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                    value.mouth === item.id
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={value.blushOn}
                onChange={(e) => update({ blushOn: e.target.checked })}
                className="w-4 h-4 accent-rose-500"
              />
              <span>{isTh ? 'แก้มแดง' : 'Blush'}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-slate-700 dark:text-slate-200">
              <input
                type="checkbox"
                checked={value.autoBlink}
                onChange={(e) => update({ autoBlink: e.target.checked })}
                className="w-4 h-4 accent-emerald-600"
              />
              <span>{isTh ? 'กะพริบตาอัตโนมัติ' : 'Auto Blink'}</span>
            </label>
          </div>
        </div>
      )}

      {tab === 'decor' && (
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">{isTh ? 'เครื่องประดับบนหัว' : 'Headgear'}</p>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {HATS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => update({ hat: item.id })}
                  className={`min-h-[40px] px-2 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                    value.hat === item.id
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">{isTh ? 'ของถือข้างตัว' : 'Held Item'}</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => update({ item: item.id })}
                  className={`min-h-[40px] px-2 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                    value.item === item.id
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">{isTh ? 'ลวดลายในตัว' : 'Body Pattern'}</p>
              <div className="grid grid-cols-2 gap-2">
                {PATTERNS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => update({ pattern: item.id })}
                    className={`min-h-[38px] px-2 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                      value.pattern === item.id
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">{isTh ? 'ออร่ารอบตัว' : 'Aura Effect'}</p>
              <div className="grid grid-cols-2 gap-2">
                {AURAS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => update({ aura: item.id })}
                    className={`min-h-[38px] px-2 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                      value.aura === item.id
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'anim' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {ANIMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => update({ animMode: item.id })}
                className={`min-h-[42px] px-3 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  value.animMode === item.id
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="space-y-3 bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span className="font-medium text-slate-700 dark:text-slate-200">{isTh ? 'ความเร็วอนิเมชั่น' : 'Animation Speed'}</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">{value.animSpeed.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.4"
                max="2.5"
                step="0.1"
                value={value.animSpeed}
                onChange={(e) => update({ animSpeed: Number(e.target.value) })}
                className="w-full accent-emerald-600"
              />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="font-medium text-slate-700 dark:text-slate-200">{isTh ? 'ความสูงในการเด้ง' : 'Bounce Height'}</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400">{value.animHeight}px</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                step="2"
                value={value.animHeight}
                onChange={(e) => update({ animHeight: Number(e.target.value) })}
                className="w-full accent-emerald-600"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
