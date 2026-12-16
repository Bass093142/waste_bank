import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const { userId, staffId, wasteTypeId, weight } = await req.json();

    const parsedWeight = Number(weight);
    if (!userId || !wasteTypeId || !Number.isFinite(parsedWeight) || parsedWeight <= 0) {
      return NextResponse.json(
        { ok: false, error: "ข้อมูลสมาชิก ประเภทขยะ หรือน้ำหนักไม่ถูกต้อง" },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin.rpc("rpc_deposit_waste", {
      p_user_id: Number(userId),
      p_staff_id: staffId ? Number(staffId) : null,
      p_waste_type_id: Number(wasteTypeId),
      p_weight: parsedWeight,
    });

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, data });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err?.message || "เกิดข้อผิดพลาดในการรับฝากขยะ" },
      { status: 500 }
    );
  }
}
