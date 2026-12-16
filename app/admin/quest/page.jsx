'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Save,
  Plus,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Sliders,
  Droplets,
  TreePine,
  Play,
  Square,
  Wand2,
} from 'lucide-react';
import {
  PixelTreeStage,
  TREE_TYPE_OPTIONS,
  STAGE_BG_OPTIONS,
  TREE_LEVELS,
  getDefaultLevelTargets,
  getTreeStageByPoints,
} from '@/app/components/pixel/PixelTreeStage';
import { DEFAULT_SLIME_CONFIG } from '@/app/components/pixel/PixelSlimeCanvas';
import { WoodenPixelIcon } from '@/app/components/pixel/WoodenPixelIcons';
import { useLanguage } from '@/app/contexts/LanguageContext';
import { formatThaiDateTime } from '@/lib/eco-level';

export default function AdminQuestPage() {
  const { lang } = useLanguage();
  const isTh = lang === 'th';

  const [loading, setLoading] = useState(true);
  const [savingQuest, setSavingQuest] = useState(false);
  const [savingTargets, setSavingTargets] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [toast, setToast] = useState(null);

  const [trees, setTrees] = useState([]);
  const [selectedTreeId, setSelectedTreeId] = useState(null);
  const [questForm, setQuestForm] = useState({
    title: 'ต้นไม้แห่งความหวัง Green2Value',
    description: 'ร่วมกันรดน้ำต้นไม้ชุมชนด้วยแต้มสะสม ยิ่งรดมากต้นไม้ยิ่งเติบโตไว!',
    tree_type: 'sakura',
    stage_bg: 'bg-meadow',
    target_points: 5000,
    current_points: 0,
    points_per_water: 50,
    reward_points: 200,
    is_active: true,
  });

  const [levelTargets, setLevelTargets] = useState(getDefaultLevelTargets(5000));

  // Level Tester & Slime Watering Preview state
  const [previewLevel, setPreviewLevel] = useState(null);
  const [autoEvolve, setAutoEvolve] = useState(false);
  const [previewWatering, setPreviewWatering] = useState(false);

  const [settingsId, setSettingsId] = useState(null);
  const [settingsForm, setSettingsForm] = useState({
    point_multiplier: 1.0,
    system_closed: false,
    close_message: 'ระบบปิดปรับปรุงชั่วคราว',
  });

  const [donations, setDonations] = useState([]);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    if (!autoEvolve) return;
    let current = previewLevel || 1;
    const timer = setInterval(() => {
      current = current >= 5 ? 1 : current + 1;
      setPreviewLevel(current);
    }, 1600);
    return () => clearInterval(timer);
  }, [autoEvolve, previewLevel]);

  const triggerTestWatering = () => {
    if (previewWatering) return;
    setPreviewWatering(true);
    setTimeout(() => {
      setPreviewWatering(false);
    }, 1500);
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [treesRes, settingsRes, donationsRes, questApiRes] = await Promise.all([
        supabase.from('community_trees').select('*').order('created_at', { ascending: false }),
        supabase.from('system_settings').select('*').limit(1).maybeSingle(),
        supabase
          .from('tree_donations')
          .select('id, points_spent, growth_added, created_at, users(firstname, lastname, username)')
          .order('created_at', { ascending: false })
          .limit(15),
        fetch('/api/quest/water').then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ]);

      let activeTargetPts = 5000;
      if (treesRes.data && treesRes.data.length > 0) {
        setTrees(treesRes.data);
        const active = treesRes.data.find((t) => t.is_active) || treesRes.data[0];
        activeTargetPts = Number(active.target_points) || 5000;
        setSelectedTreeId(active.id);
        setQuestForm({
          title: active.title || '',
          description: active.description || '',
          tree_type: active.tree_type || 'sakura',
          stage_bg: active.stage_bg || 'bg-meadow',
          target_points: activeTargetPts,
          current_points: Number(active.current_points) || 0,
          points_per_water: Number(active.points_per_water) || 50,
          reward_points: Number(active.reward_points) || 200,
          is_active: Boolean(active.is_active),
        });
      }

      if (questApiRes?.levelTargets) {
        setLevelTargets(questApiRes.levelTargets);
      } else {
        setLevelTargets(getDefaultLevelTargets(activeTargetPts));
      }

      if (settingsRes.data) {
        setSettingsId(settingsRes.data.id);
        setSettingsForm({
          point_multiplier: Number(settingsRes.data.point_multiplier) || 1.0,
          system_closed: Boolean(settingsRes.data.system_closed),
          close_message: settingsRes.data.close_message || 'ระบบปิดปรับปรุงชั่วคราว',
        });
      }

      if (donationsRes.data) {
        setDonations(donationsRes.data);
      }
    } catch (err) {
      console.error('AdminQuest load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleSelectTree = (tree) => {
    setSelectedTreeId(tree.id);
    setQuestForm({
      title: tree.title || '',
      description: tree.description || '',
      tree_type: tree.tree_type || 'sakura',
      stage_bg: tree.stage_bg || 'bg-meadow',
      target_points: Number(tree.target_points) || 5000,
      current_points: Number(tree.current_points) || 0,
      points_per_water: Number(tree.points_per_water) || 50,
      reward_points: Number(tree.reward_points) || 200,
      is_active: Boolean(tree.is_active),
    });
  };

  const handleSaveLevelTargets = async (targetsToSave = levelTargets, silent = false) => {
    setSavingTargets(true);
    try {
      const res = await fetch('/api/quest/water', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_level_targets',
          levelTargets: targetsToSave,
          targetPoints: Number(targetsToSave[5] || questForm.target_points || 5000),
          treeId: selectedTreeId,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save level targets');
      }
      if (data.levelTargets) {
        setLevelTargets(data.levelTargets);
        setQuestForm((prev) => ({ ...prev, target_points: data.levelTargets[5] }));
      }
      if (!silent) {
        showToast(
          'success',
          isTh
            ? 'บันทึกเป้าหมายคะแนนทั้ง 5 ระดับเรียบร้อยแล้ว!'
            : 'Saved custom 5-level point targets!'
        );
      }
    } catch (err) {
      showToast('error', (isTh ? 'บันทึกเป้าหมายไม่สำเร็จ: ' : 'Failed: ') + err.message);
    } finally {
      setSavingTargets(false);
    }
  };

  const handleSaveQuest = async (e) => {
    e.preventDefault();
    setSavingQuest(true);
    try {
      const maxTarget = Math.max(100, Number(questForm.target_points) || 5000);
      const syncedTargets = {
        ...levelTargets,
        5: Math.max(Number(levelTargets[4] || 0), maxTarget),
      };

      const payload = {
        title: questForm.title.trim() || 'เควสต้นไม้ชุมชน',
        description: questForm.description.trim(),
        tree_type: questForm.tree_type,
        stage_bg: questForm.stage_bg,
        target_points: syncedTargets[5],
        current_points: Math.max(0, Number(questForm.current_points) || 0),
        points_per_water: Math.max(1, Number(questForm.points_per_water) || 50),
        reward_points: Math.max(0, Number(questForm.reward_points) || 0),
        is_active: Boolean(questForm.is_active),
      };

      let targetTreeId = selectedTreeId;
      if (selectedTreeId) {
        const { error } = await supabase.from('community_trees').update(payload).eq('id', selectedTreeId);
        if (error) throw error;
      } else {
        const { data: inserted, error } = await supabase
          .from('community_trees')
          .insert(payload)
          .select('id')
          .single();
        if (error) throw error;
        targetTreeId = inserted?.id || null;
      }

      await fetch('/api/quest/water', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save_level_targets',
          levelTargets: syncedTargets,
          targetPoints: syncedTargets[5],
          treeId: targetTreeId,
        }),
      });

      showToast(
        'success',
        isTh
          ? 'บันทึกข้อมูลเควสโลก ต้นไม้ และเป้าหมาย 5 ระดับเรียบร้อยแล้ว!'
          : 'Saved World Quest, tree settings, and 5-level targets!'
      );
      fetchAll();
    } catch (err) {
      showToast(
        'error',
        (isTh ? 'บันทึกไม่สำเร็จ: ' : 'Save failed: ') + (err.message || '')
      );
    } finally {
      setSavingQuest(false);
    }
  };

  const handleCreateNewQuest = async () => {
    setSavingQuest(true);
    try {
      await supabase
        .from('community_trees')
        .update({ is_active: false })
        .neq('id', '00000000-0000-0000-0000-000000000000');
      const { data, error } = await supabase
        .from('community_trees')
        .insert({
          title: `เควสต้นไม้รอบใหม่ #${trees.length + 1}`,
          description: 'ร่วมกันรดน้ำต้นไม้ชุมชนเพื่อรับโบนัสแต้มพิเศษ!',
          tree_type: questForm.tree_type,
          stage_bg: questForm.stage_bg,
          target_points: Number(levelTargets[5] || 5000),
          current_points: 0,
          points_per_water: 50,
          reward_points: 200,
          is_active: true,
        })
        .select()
        .single();
      if (error) throw error;
      showToast('success', isTh ? 'สร้างเควสโลกรอบใหม่สำเร็จ!' : 'Created new World Quest cycle!');
      if (data) handleSelectTree(data);
      fetchAll();
    } catch (err) {
      showToast('error', (isTh ? 'ไม่สามารถสร้างเควสใหม่ได้: ' : 'Failed: ') + err.message);
    } finally {
      setSavingQuest(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const payload = {
        point_multiplier: Math.max(0.5, Number(settingsForm.point_multiplier) || 1.0),
        system_closed: Boolean(settingsForm.system_closed),
        close_message: settingsForm.close_message.trim() || 'ระบบปิดปรับปรุงชั่วคราว',
      };
      if (settingsId) {
        const { error } = await supabase.from('system_settings').update(payload).eq('id', settingsId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('system_settings').insert(payload);
        if (error) throw error;
      }
      showToast(
        'success',
        isTh ? 'อัปเดตตัวคูณแต้มและการตั้งค่าระบบเรียบร้อย!' : 'Updated multiplier & system settings!'
      );
      fetchAll();
    } catch (err) {
      showToast('error', (isTh ? 'บันทึกการตั้งค่าไม่สำเร็จ: ' : 'Failed: ') + err.message);
    } finally {
      setSavingSettings(false);
    }
  };

  const currentPts = Math.max(0, Number(questForm.current_points) || 0);
  const targetPts = Math.max(1, Number(questForm.target_points) || 5000);
  const growthPercent = Math.min(100, Math.round((currentPts / targetPts) * 100));
  const stageInfo = getTreeStageByPoints(currentPts, targetPts, levelTargets, lang);
  const activeDisplayLevel = previewLevel ?? stageInfo.level;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50">
            <WoodenPixelIcon name="tree" size={2.5} tone="oak" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {isTh ? 'จัดการเควสโลก & ตั้งค่าคะแนน' : 'World Quest & Level Targets Manager'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {isTh
                ? 'ปรับแต่งเวอร์ชันต้นไม้ พื้นหลัง ทดลองเลเวล Sproutling–Grand Heritage และกำหนดเป้าหมายคะแนนทั้ง 5 ระดับ'
                : 'Customize tree variants, stage themes, preview levels 1–5, and configure point targets for all 5 levels'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCreateNewQuest}
          disabled={savingQuest}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" />
          {isTh ? 'เริ่มเควสรอบใหม่' : 'New Quest Cycle'}
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`p-3.5 rounded-xl border flex items-center gap-2.5 text-sm font-medium ${
            toast.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {loading ? (
        <div className="h-64 rounded-2xl bg-slate-100 dark:bg-slate-800/60 animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: World Quest Editor + Live Pixel Tree Preview + Level Tester */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <TreePine className="w-5 h-5 text-emerald-600" />
                  <span>
                    {isTh ? 'ตัวอย่างต้นไม้ที่แสดงผล' : 'Live Stage Preview'} (
                    {isTh
                      ? TREE_LEVELS[activeDisplayLevel]?.labelTh
                      : TREE_LEVELS[activeDisplayLevel]?.labelEn}
                    )
                  </span>
                </h2>
                {trees.length > 1 && (
                  <select
                    value={selectedTreeId || ''}
                    onChange={(e) => {
                      const found = trees.find((t) => t.id === e.target.value);
                      if (found) handleSelectTree(found);
                    }}
                    className="text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                  >
                    {trees.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title} {t.is_active ? (isTh ? '(กำลังเปิด)' : '(Active)') : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <PixelTreeStage
                treeType={questForm.tree_type}
                stageBg={questForm.stage_bg}
                growthPercent={growthPercent}
                currentPoints={currentPts}
                targetPoints={targetPts}
                levelTargets={levelTargets}
                forcedLevel={previewLevel}
                isWatering={previewWatering}
                slimeConfig={DEFAULT_SLIME_CONFIG}
                lang={lang}
                height={290}
              />

              {/* Interactive Level Tester Toolbar */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700/80 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    {isTh
                      ? 'ตัวทดลองเลเวลต้นไม้ & อนิเมชั่นสไลม์รดน้ำ'
                      : 'Level Tester & Slime Watering Preview'}
                  </span>
                  {previewLevel !== null && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200">
                      {isTh ? `กำลังทดลอง LV.${previewLevel}` : `Previewing LV.${previewLevel}`}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {([1, 2, 3, 4, 5]).map((lvl) => {
                    const meta = TREE_LEVELS[lvl];
                    const isSelected = activeDisplayLevel === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => {
                          setAutoEvolve(false);
                          setPreviewLevel(lvl);
                        }}
                        className={`px-2 py-2 rounded-xl text-center border text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                        }`}
                      >
                        <div>LV.{lvl}</div>
                        <div className="text-[10px] font-medium opacity-85 truncate">{meta.short}</div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={triggerTestWatering}
                    disabled={previewWatering}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                      previewWatering
                        ? 'bg-sky-500 text-white ring-2 ring-sky-300 animate-pulse'
                        : 'bg-sky-600 hover:bg-sky-700 text-white'
                    }`}
                  >
                    <Droplets className="w-3.5 h-3.5" />
                    {previewWatering
                      ? isTh
                        ? 'สไลม์กำลังรดน้ำ...'
                        : 'Watering...'
                      : isTh
                        ? 'ทดลองสไลม์รดน้ำ'
                        : 'Test Slime Watering'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setAutoEvolve((v) => !v)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border cursor-pointer transition-all ${
                      autoEvolve
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {autoEvolve ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {autoEvolve
                      ? isTh
                        ? 'หยุด Auto Evolve'
                        : 'Stop Auto Evolve'
                      : 'Auto Evolve'}
                  </button>

                  {previewLevel !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        setAutoEvolve(false);
                        setPreviewLevel(null);
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {isTh ? 'กลับค่าจริง' : 'Reset to Actual'}
                    </button>
                  )}
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">
                    {isTh ? 'ความคืบหน้าจริง:' : 'Actual Progress:'}{' '}
                    {currentPts.toLocaleString(isTh ? 'th-TH' : 'en-US')} /{' '}
                    {targetPts.toLocaleString(isTh ? 'th-TH' : 'en-US')}{' '}
                    {isTh ? 'แต้ม' : 'pts'}
                  </span>
                  <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                    {growthPercent}%
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
                    style={{ width: `${Math.max(4, growthPercent)}%` }}
                  />
                </div>
              </div>

              <form
                onSubmit={handleSaveQuest}
                className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      {isTh ? 'ชื่อเควสโลก / ต้นไม้' : 'Quest / Tree Title'}
                    </label>
                    <input
                      type="text"
                      required
                      value={questForm.title}
                      onChange={(e) => setQuestForm({ ...questForm, title: e.target.value })}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      {isTh ? 'สถานะเควส' : 'Quest Status'}
                    </label>
                    <label className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center gap-2.5 cursor-pointer text-sm text-slate-800 dark:text-slate-100">
                      <input
                        type="checkbox"
                        checked={questForm.is_active}
                        onChange={(e) => setQuestForm({ ...questForm, is_active: e.target.checked })}
                        className="w-4 h-4 accent-emerald-600"
                      />
                      <span>
                        {isTh ? 'เปิดใช้งานให้สมาชิกรดน้ำได้' : 'Active (Allow members to water)'}
                      </span>
                    </label>
                  </div>
                </div>

                {/* Tree Version Selector */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                    {isTh ? 'เลือกเวอร์ชันต้นไม้พิกเซล' : 'Select Tree Version'}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {TREE_TYPE_OPTIONS.map((t) => {
                      const active = questForm.tree_type === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setQuestForm({ ...questForm, tree_type: t.id })}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 ring-1 ring-emerald-400/40'
                              : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                          }`}
                        >
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {isTh ? t.label : t.labelEn}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {isTh ? t.desc : t.descEn}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Stage Background Theme Selector */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                    {isTh ? 'ฉากพื้นหลัง (Stage Theme)' : 'Stage Background Theme'}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {STAGE_BG_OPTIONS.map((bg) => {
                      const active = questForm.stage_bg === bg.id;
                      return (
                        <button
                          key={bg.id}
                          type="button"
                          onClick={() => setQuestForm({ ...questForm, stage_bg: bg.id })}
                          className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'border-emerald-500 ring-2 ring-emerald-400/40 bg-emerald-50/50 dark:bg-emerald-950/30'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50'
                          }`}
                        >
                          <div
                            className="h-7 w-full rounded-lg mb-1.5 border border-black/10"
                            style={{ background: bg.gradient }}
                          />
                          <p className="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate">
                            {isTh ? bg.label : bg.labelEn}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    {isTh ? 'คำอธิบายเควส' : 'Quest Description'}
                  </label>
                  <textarea
                    rows={2}
                    value={questForm.description}
                    onChange={(e) => setQuestForm({ ...questForm, description: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      {isTh ? 'เป้าหมายใหญ่ (LV.5)' : 'Max Target (LV.5)'}
                    </label>
                    <input
                      type="number"
                      min={100}
                      value={questForm.target_points}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        setQuestForm({ ...questForm, target_points: e.target.value });
                        setLevelTargets((prev) => ({ ...prev, 5: val }));
                      }}
                      className="w-full min-h-[42px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      {isTh ? 'แต้มปัจจุบัน' : 'Current Points'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={questForm.current_points}
                      onChange={(e) => setQuestForm({ ...questForm, current_points: e.target.value })}
                      className="w-full min-h-[42px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      {isTh ? 'รดน้ำครั้งละ (แต้ม)' : 'Pts / Water'}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={questForm.points_per_water}
                      onChange={(e) => setQuestForm({ ...questForm, points_per_water: e.target.value })}
                      className="w-full min-h-[42px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      {isTh ? 'โบนัสเมื่อสำเร็จ' : 'Completion Bonus'}
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={questForm.reward_points}
                      onChange={(e) => setQuestForm({ ...questForm, reward_points: e.target.value })}
                      className="w-full min-h-[42px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={savingQuest}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    {savingQuest
                      ? isTh
                        ? 'กำลังบันทึก...'
                        : 'Saving...'
                      : isTh
                        ? 'บันทึกการตั้งค่าต้นไม้'
                        : 'Save Tree Settings'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuestForm({ ...questForm, current_points: 0 })}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-semibold inline-flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {isTh ? 'รีเซ็ตแต้มเป็น 0' : 'Reset Points to 0'}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right: 5-Level Targets Manager, Global Multiplier & Watering Log */}
          <div className="lg:col-span-5 space-y-5">
            {/* Custom 5-Level Point Targets Card */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50">
                    <WoodenPixelIcon name="tree" size={2} tone="oak" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {isTh ? 'กำหนดเป้าหมายคะแนนทั้ง 5 ระดับ' : '5-Level Point Targets'}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isTh
                        ? 'ตั้งค่าจำนวนแต้มสะสมสำหรับปลดล็อกต้นไม้แต่ละเลเวล'
                        : 'Set point thresholds to unlock each tree evolution stage'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                {([1, 2, 3, 4, 5]).map((lvl) => {
                  const meta = TREE_LEVELS[lvl];
                  return (
                    <div
                      key={lvl}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-white truncate">
                          {isTh ? meta.labelTh : meta.labelEn}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {lvl === 1
                            ? isTh
                              ? 'จุดเริ่มต้น'
                              : 'Starting stage'
                            : isTh
                              ? `ค่าแนะนำ ${meta.minPercent}%`
                              : `Default ${meta.minPercent}%`}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          type="number"
                          min={0}
                          value={levelTargets[lvl] ?? 0}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            setLevelTargets((prev) => ({ ...prev, [lvl]: val }));
                            if (lvl === 5) {
                              setQuestForm((prev) => ({ ...prev, target_points: val }));
                            }
                          }}
                          className="w-28 min-h-[38px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono text-right"
                        />
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {isTh ? 'แต้ม' : 'pts'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const auto = getDefaultLevelTargets(Number(questForm.target_points) || 5000);
                    setLevelTargets(auto);
                  }}
                  className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5 text-amber-500" />
                  {isTh ? 'คำนวณอัตโนมัติตามเป้าใหญ่' : 'Auto-fill from Max'}
                </button>
                <button
                  type="button"
                  disabled={savingTargets}
                  onClick={() => handleSaveLevelTargets(levelTargets, false)}
                  className="flex-1 min-h-[40px] px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingTargets
                    ? isTh
                      ? 'กำลังบันทึก...'
                      : 'Saving...'
                    : isTh
                      ? 'บันทึกเป้าหมาย 5 ระดับ'
                      : 'Save 5-Level Targets'}
                </button>
              </div>
            </div>

            {/* Global Score Multiplier */}
            <form
              onSubmit={handleSaveSettings}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50">
                  <WoodenPixelIcon name="coin" size={2} tone="oak" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    {isTh ? 'ตั้งค่าคะแนนกิจกรรม (Multiplier)' : 'Activity Point Multiplier'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isTh
                      ? 'คูณแต้มอัตโนมัติเมื่อพนักงานบันทึกรับฝากขยะ'
                      : 'Automatically multiply points on waste deposits'}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                  {isTh ? 'เลือกตัวคูณแต้มด่วน' : 'Quick Multiplier Preset'}
                </label>
                <div className="grid grid-cols-4 gap-2 mb-3">
                  {[1, 1.5, 2, 3].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSettingsForm({ ...settingsForm, point_multiplier: m })}
                      className={`min-h-[40px] rounded-xl text-xs font-bold border cursor-pointer ${
                        Number(settingsForm.point_multiplier) === m
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      x{m}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-slate-400" />
                  <input
                    type="number"
                    step="0.1"
                    min="0.5"
                    max="10"
                    value={settingsForm.point_multiplier}
                    onChange={(e) => setSettingsForm({ ...settingsForm, point_multiplier: e.target.value })}
                    className="w-full min-h-[42px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <label className="flex items-center justify-between cursor-pointer text-sm font-medium text-slate-800 dark:text-slate-100">
                  <span>{isTh ? 'ปิดปรับปรุงระบบชั่วคราว' : 'System Maintenance Mode'}</span>
                  <input
                    type="checkbox"
                    checked={settingsForm.system_closed}
                    onChange={(e) => setSettingsForm({ ...settingsForm, system_closed: e.target.checked })}
                    className="w-5 h-5 accent-rose-600"
                  />
                </label>
                {settingsForm.system_closed && (
                  <input
                    type="text"
                    value={settingsForm.close_message}
                    onChange={(e) => setSettingsForm({ ...settingsForm, close_message: e.target.value })}
                    placeholder={isTh ? 'ข้อความแจ้งเตือนปิดปรับปรุง...' : 'Maintenance notice...'}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/30 text-sm"
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-emerald-600 hover:opacity-90 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                {savingSettings
                  ? isTh
                    ? 'กำลังบันทึก...'
                    : 'Saving...'
                  : isTh
                    ? 'บันทึกตัวคูณคะแนน & ระบบ'
                    : 'Save Multiplier & Settings'}
              </button>
            </form>

            {/* Watering Logs */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Droplets className="w-4 h-4 text-sky-500" />
                {isTh ? 'ประวัติการรดน้ำล่าสุด' : 'Recent Watering History'}
              </h3>
              {donations.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                  {isTh ? 'ยังไม่มีประวัติการรดน้ำต้นไม้ในขณะนี้' : 'No watering logs yet'}
                </p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {donations.map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {d.users
                            ? `${d.users.firstname || ''} ${d.users.lastname || ''}`.trim() || d.users.username
                            : isTh
                              ? 'สมาชิก'
                              : 'Member'}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {formatThaiDateTime(d.created_at)}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-bold shrink-0">
                        +{d.growth_added} {isTh ? 'แต้ม' : 'pts'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
