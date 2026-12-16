import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey);
}

const LEVEL_TARGETS_SETTING_KEY = 'world_quest_level_targets';

type LevelTargets = Record<1 | 2 | 3 | 4 | 5, number>;

function getDefaultLevelTargets(targetPoints = 5000): LevelTargets {
  const maxPts = Math.max(100, Number(targetPoints) || 5000);
  return {
    1: 0,
    2: Math.round(maxPts * 0.2),
    3: Math.round(maxPts * 0.4),
    4: Math.round(maxPts * 0.65),
    5: maxPts,
  };
}

function normalizeLevelTargets(raw: unknown, fallbackMax = 5000): LevelTargets {
  const defaults = getDefaultLevelTargets(fallbackMax);
  let parsed: Record<string, unknown> | null = null;
  if (typeof raw === 'string') {
    try {
      const obj = JSON.parse(raw);
      if (obj && typeof obj === 'object') parsed = obj;
    } catch {
      parsed = null;
    }
  } else if (raw && typeof raw === 'object') {
    parsed = raw as Record<string, unknown>;
  }

  if (!parsed) return defaults;

  const t1 = Math.max(0, Number(parsed[1] ?? parsed['1'] ?? defaults[1]) || 0);
  const t2 = Math.max(t1, Number(parsed[2] ?? parsed['2'] ?? defaults[2]) || 0);
  const t3 = Math.max(t2, Number(parsed[3] ?? parsed['3'] ?? defaults[3]) || 0);
  const t4 = Math.max(t3, Number(parsed[4] ?? parsed['4'] ?? defaults[4]) || 0);
  const t5 = Math.max(t4, Math.max(100, Number(parsed[5] ?? parsed['5'] ?? defaults[5]) || defaults[5]));
  return { 1: t1, 2: t2, 3: t3, 4: t4, 5: t5 };
}

async function fetchStoredLevelTargets(
  supabaseAdmin: NonNullable<ReturnType<typeof getSupabaseAdmin>>,
  targetPoints = 5000
): Promise<LevelTargets> {
  try {
    const { data } = await supabaseAdmin
      .from('settings')
      .select('val')
      .eq('name', LEVEL_TARGETS_SETTING_KEY)
      .maybeSingle();
    if (data?.val) {
      return normalizeLevelTargets(data.val, targetPoints);
    }
  } catch {
    // fallback to defaults
  }
  return getDefaultLevelTargets(targetPoints);
}

const DEFAULT_TREE_SEED = {
  title: 'ต้นไม้แห่งความหวัง Green2Value',
  description: 'ร่วมกันใช้แต้มรักษ์โลกรดน้ำต้นไม้ชุมชน เพื่อปลดล็อกรางวัลใหญ่ทั้งชุมชน!',
  tree_type: 'sakura',
  stage_bg: 'bg-meadow',
  target_points: 5000,
  current_points: 0,
  points_per_water: 50,
  reward_points: 200,
  is_active: true,
};

export async function GET(req: NextRequest) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    if (!supabaseAdmin) {
      return NextResponse.json({ success: false, error: 'Supabase configuration missing' }, { status: 500 });
    }

    const userId = Number(req.nextUrl.searchParams.get('userId') || 0);

    let { data: tree, error: treeErr } = await supabaseAdmin
      .from('community_trees')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    // Fallback to any latest tree if none marked is_active
    if (!tree && !treeErr) {
      const { data: latestTree } = await supabaseAdmin
        .from('community_trees')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      tree = latestTree || null;
    }

    // Auto-create initial World Quest tree if table exists and is empty
    if (!tree && !treeErr) {
      const { data: inserted } = await supabaseAdmin
        .from('community_trees')
        .insert([DEFAULT_TREE_SEED])
        .select('*')
        .single();
      tree = inserted || null;
    }

    let donatedPoints = 0;
    if (userId > 0) {
      const { data: donations } = await supabaseAdmin
        .from('tree_donations')
        .select('points_spent')
        .eq('user_id', userId);
      donatedPoints = (donations || []).reduce((acc, r) => acc + Number(r.points_spent || 0), 0);
    }

    const levelTargets = await fetchStoredLevelTargets(
      supabaseAdmin,
      Number(tree?.target_points || 5000)
    );

    return NextResponse.json({
      success: true,
      tree,
      donatedPoints,
      levelTargets,
      missingTable: Boolean(treeErr),
      errorDetail: treeErr?.message || null,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'ไม่สามารถโหลดข้อมูลต้นไม้โลกได้';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    if (!supabaseAdmin) {
      return NextResponse.json({ success: false, error: 'Supabase configuration missing' }, { status: 500 });
    }

    const body = await req.json();

    // Admin action: save custom 5-level point targets in settings table
    if (body.action === 'save_level_targets') {
      const normalized = normalizeLevelTargets(body.levelTargets, Number(body.targetPoints || 5000));
      const { error: upsertErr } = await supabaseAdmin
        .from('settings')
        .upsert(
          {
            name: LEVEL_TARGETS_SETTING_KEY,
            val: JSON.stringify(normalized),
          },
          { onConflict: 'name' }
        );

      if (upsertErr) {
        return NextResponse.json({ success: false, error: upsertErr.message }, { status: 400 });
      }

      if (body.treeId) {
        await supabaseAdmin
          .from('community_trees')
          .update({ target_points: normalized[5] })
          .eq('id', String(body.treeId));
      }

      return NextResponse.json({
        success: true,
        levelTargets: normalized,
      });
    }

    const userId = Number(body.userId);
    let treeId = String(body.treeId || '').trim();
    const rawPoints = body.pointsToSpend ?? body.points;
    const pointsToSpend = rawPoints ? Math.max(1, Number(rawPoints)) : 50;

    if (!userId) {
      return NextResponse.json({ success: false, error: 'ไม่พบข้อมูลสมาชิก (userId)' }, { status: 400 });
    }

    // Ensure an active tree exists if treeId is missing or 'auto'
    if (!treeId || treeId === 'auto') {
      let { data: activeTree, error: fetchErr } = await supabaseAdmin
        .from('community_trees')
        .select('id')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!activeTree && !fetchErr) {
        const { data: latestTree } = await supabaseAdmin
          .from('community_trees')
          .select('id')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        activeTree = latestTree || null;
      }

      if (!activeTree) {
        const { data: createdTree, error: createErr } = await supabaseAdmin
          .from('community_trees')
          .insert([DEFAULT_TREE_SEED])
          .select('id')
          .single();
        if (createErr || !createdTree) {
          return NextResponse.json(
            {
              success: false,
              error: createErr?.message || fetchErr?.message || 'ไม่สามารถสร้างข้อมูลต้นไม้โลกในฐานข้อมูลได้',
            },
            { status: 400 }
          );
        }
        activeTree = createdTree;
      }
      treeId = String(activeTree.id);
    }

    // Try atomic RPC first
    const { data, error } = await supabaseAdmin.rpc('rpc_water_community_tree', {
      p_user_id: userId,
      p_tree_id: treeId,
      p_points_to_spend: pointsToSpend,
    });

    if (!error && data) {
      const payload = typeof data === 'object' ? data : {};
      const levelTargets = await fetchStoredLevelTargets(
        supabaseAdmin,
        Number(payload.tree_target_points || 5000)
      );
      return NextResponse.json({
        success: true,
        ok: true,
        data: payload,
        tree_id: treeId,
        user_points: payload.user_points,
        tree_current_points: payload.tree_current_points,
        tree_target_points: payload.tree_target_points,
        points_spent: payload.points_spent ?? pointsToSpend,
        levelTargets,
      });
    }

    // Fallback direct transaction update matching exact schema
    const { data: userRow, error: userErr } = await supabaseAdmin
      .from('users')
      .select('id, points')
      .eq('id', userId)
      .single();

    if (userErr || !userRow) {
      return NextResponse.json({ success: false, error: 'ไม่พบข้อมูลสมาชิก' }, { status: 404 });
    }
    if (Number(userRow.points || 0) < pointsToSpend) {
      return NextResponse.json({ success: false, error: 'แต้มสะสมของคุณไม่เพียงพอ' }, { status: 400 });
    }

    const { data: treeRow, error: tErr } = await supabaseAdmin
      .from('community_trees')
      .select('*')
      .eq('id', treeId)
      .single();

    if (tErr || !treeRow) {
      return NextResponse.json({ success: false, error: 'ไม่พบข้อมูลต้นไม้โลกในฐานข้อมูล' }, { status: 404 });
    }

    const newUserPoints = Number(userRow.points) - pointsToSpend;
    const newTreePoints = Number(treeRow.current_points || 0) + pointsToSpend;
    const targetPoints = Number(treeRow.target_points || 5000);
    const completedAt =
      newTreePoints >= targetPoints && !treeRow.completed_at
        ? new Date().toISOString()
        : treeRow.completed_at || null;

    const { error: uUpdErr } = await supabaseAdmin
      .from('users')
      .update({ points: newUserPoints })
      .eq('id', userId);
    if (uUpdErr) {
      return NextResponse.json({ success: false, error: uUpdErr.message }, { status: 400 });
    }

    const { error: tUpdErr } = await supabaseAdmin
      .from('community_trees')
      .update({ current_points: newTreePoints, completed_at: completedAt })
      .eq('id', treeId);
    if (tUpdErr) {
      return NextResponse.json({ success: false, error: tUpdErr.message }, { status: 400 });
    }

    const { error: dInsErr } = await supabaseAdmin.from('tree_donations').insert([
      {
        tree_id: treeId,
        user_id: userId,
        points_spent: pointsToSpend,
        growth_added: pointsToSpend,
      },
    ]);
    if (dInsErr) {
      return NextResponse.json({ success: false, error: dInsErr.message }, { status: 400 });
    }

    // Record point history if possible (non-blocking)
    await supabaseAdmin.from('point_history').insert([
      {
        user_id: userId,
        points: pointsToSpend,
        type: 'subtract',
        description: `รดน้ำต้นไม้โลก: ${treeRow.title || 'World Quest'}`,
      },
    ]);

    const levelTargets = await fetchStoredLevelTargets(supabaseAdmin, targetPoints);

    return NextResponse.json({
      success: true,
      ok: true,
      tree_id: treeId,
      user_points: newUserPoints,
      tree_current_points: newTreePoints,
      tree_target_points: targetPoints,
      points_spent: pointsToSpend,
      levelTargets,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการรดน้ำต้นไม้';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
