"use client";
import { useEffect, useState } from "react";
import { Wallet, ArrowDownRight, Search, CheckCircle2, AlertCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { formatTHB, formatThaiDateTime } from "@/lib/eco-level";

export default function AdminWithdrawPage() {
  const [members, setMembers] = useState([]);
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("ถอนเงินหน้าเคาน์เตอร์");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadData = async () => {
    const [{ data: usersData }, { data: txData }] = await Promise.all([
      supabase
        .from("users")
        .select("id, member_code, username, firstname, lastname, balance, role, is_banned")
        .in("role", ["user", "member"])
        .eq("is_banned", false)
        .order("member_code", { ascending: true }),
      supabase
        .from("transactions")
        .select("id, doc_no, amount, detail, created_at, users:user_id(member_code, firstname, lastname, username)")
        .eq("type", "withdraw")
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    setMembers(usersData || []);
    setHistory(txData || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectedMember = members.find((m) => String(m.id) === String(selectedUserId));
  const filteredMembers = members.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const full = `${m.member_code || ""} ${m.firstname || ""} ${m.lastname || ""} ${m.username || ""}`.toLowerCase();
    return full.includes(q);
  });

  const handleWithdraw = async (e) => {
    e.preventDefault();
    setFeedback(null);
    const val = Number(amount);
    if (!selectedUserId || !Number.isFinite(val) || val <= 0) {
      setFeedback({ type: "error", text: "กรุณาเลือกสมาชิกและระบุจำนวนเงินที่มากกว่า 0 บาท" });
      return;
    }

    setSubmitting(true);
    try {
      const staffStr = localStorage.getItem("waste_bank_user");
      const staff = staffStr ? JSON.parse(staffStr) : null;

      const { data, error } = await supabase.rpc("rpc_withdraw_balance", {
        p_user_id: Number(selectedUserId),
        p_staff_id: staff?.id ? Number(staff.id) : null,
        p_amount: val,
        p_note: note,
      });

      if (error) throw error;
      setFeedback({
        type: "success",
        text: `ถอนเงิน ${formatTHB(val)} บาทสำเร็จ (เลขที่ ${data?.doc_no || "-"})`,
      });
      setAmount("");
      await loadData();
    } catch (err) {
      setFeedback({ type: "error", text: err?.message || "ไม่สามารถทำรายการถอนเงินได้" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">ถอนเงินสมาชิก (Withdraw)</h1>
          <p className="text-sm text-muted-foreground">ตัดยอดเงินบาทของสมาชิกอย่างปลอดภัยพร้อมออกเลขที่เอกสารอัตโนมัติ</p>
        </div>
      </div>

      {feedback && (
        <div
          role="alert"
          className={`flex items-center gap-2 rounded-xl border p-4 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {feedback.type === "success" ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <AlertCircle className="h-5 w-5 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleWithdraw} className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 font-semibold text-primary">
            <Wallet className="h-5 w-5" />
            <span>ทำรายการถอนเงิน</span>
          </div>

          <div>
            <label htmlFor="member-search" className="block text-sm font-medium mb-1">
              ค้นหาสมาชิก
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <input
                id="member-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="พิมพ์รหัส WB หรือชื่อสมาชิก..."
                className="min-h-[44px] w-full rounded-xl border border-input bg-background pl-9 pr-3 text-base"
              />
            </div>
          </div>

          <div>
            <label htmlFor="member-select" className="block text-sm font-medium mb-1">
              เลือกสมาชิก *
            </label>
            <select
              id="member-select"
              required
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-input bg-background px-3 text-base"
            >
              <option value="">-- เลือกสมาชิก --</option>
              {filteredMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.member_code || `#${m.id}`} - {m.firstname || m.username} {m.lastname || ""} (คงเหลือ {formatTHB(m.balance)} บ.)
                </option>
              ))}
            </select>
          </div>

          {selectedMember && (
            <div className="rounded-xl bg-emerald-50 p-4 border border-emerald-200 flex items-center justify-between">
              <span className="text-sm font-medium text-emerald-900">ยอดเงินคงเหลือปัจจุบัน</span>
              <span className="text-xl font-bold text-emerald-700 tabular-nums">{formatTHB(selectedMember.balance)} บาท</span>
            </div>
          )}

          <div>
            <label htmlFor="withdraw-amount" className="block text-sm font-medium mb-1">
              จำนวนเงินที่ต้องการถอน (บาท) *
            </label>
            <input
              id="withdraw-amount"
              type="number"
              step="0.01"
              min="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="เช่น 100.00"
              className="min-h-[44px] w-full rounded-xl border border-input bg-background px-3 text-base tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="withdraw-note" className="block text-sm font-medium mb-1">
              หมายเหตุ
            </label>
            <input
              id="withdraw-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-input bg-background px-3 text-base"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 font-semibold text-accent-foreground hover:opacity-95 disabled:opacity-50"
          >
            <ArrowDownRight className="h-5 w-5" />
            <span>{submitting ? "กำลังบันทึก..." : "ยืนยันการถอนเงิน"}</span>
          </button>
        </form>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">ประวัติการถอนเงินล่าสุด</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="py-2 pr-3">วันเวลา</th>
                  <th className="py-2 pr-3">สมาชิก</th>
                  <th className="py-2 text-right">จำนวน (บาท)</th>
                </tr>
              </thead>
              <tbody>
                {history.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-muted-foreground">
                      ยังไม่มีประวัติการถอนเงิน
                    </td>
                  </tr>
                ) : (
                  history.map((tx) => (
                    <tr key={tx.id} className="border-b border-border/60">
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <div>{formatThaiDateTime(tx.created_at)}</div>
                        <div className="text-xs text-muted-foreground">{tx.doc_no}</div>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-medium">{tx.users?.firstname || tx.users?.username || "-"}</div>
                        <div className="text-xs text-muted-foreground">{tx.detail}</div>
                      </td>
                      <td className="py-3 text-right font-semibold text-red-600 tabular-nums">
                        {formatTHB(Math.abs(Number(tx.amount || 0)))}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
