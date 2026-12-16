"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { motion } from 'framer-motion';
import {
  Trophy,
  ArrowLeft,
  User as UserIcon,
  Home,
  QrCode,
  Gift,
  MessageCircle,
  Globe,
} from 'lucide-react';
import { MobileBottomNav } from '@/app/components/layout/MobileBottomNav';

export default function UserLeaderboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [leaderboard, setLeaderboard] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [myRank, setMyRank] = useState(null);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const userDataStr = localStorage.getItem('waste_bank_user');
      if (!userDataStr) {
        router.push('/');
        return;
      }
      const localUser = JSON.parse(userDataStr);
      setCurrentUser(localUser);

      const { data: users } = await supabase
        .from('users')
        .select('id, firstname, lastname, username, profile_image')
        .eq('role', 'user');

      const { data: deposits } = await supabase
        .from('deposit_stats')
        .select('user_id, weight_kg');

      const userTotals = {};
      if (deposits) {
        deposits.forEach((d) => {
          userTotals[d.user_id] = (userTotals[d.user_id] || 0) + Number(d.weight_kg);
        });
      }

      if (users) {
        const ranked = users
          .map((u) => ({
            ...u,
            total_weight: userTotals[u.id] || 0,
          }))
          .sort((a, b) => b.total_weight - a.total_weight);

        setLeaderboard(ranked);

        const myIndex = ranked.findIndex((u) => u.id === localUser.id);
        setMyRank(myIndex !== -1 ? myIndex + 1 : ranked.length + 1);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const userMobileNavItems = [
    {
      id: 'home',
      label: 'หน้าหลัก',
      icon: Home,
      href: '/user',
      active: false,
    },
    {
      id: 'qr',
      label: 'คิวอาร์',
      icon: QrCode,
      href: '/user?tab=qr',
      highlight: true,
    },
    {
      id: 'rewards',
      label: 'แลกรางวัล',
      icon: Gift,
      href: '/user?tab=rewards',
      active: false,
    },
    {
      id: 'leaderboard',
      label: 'อันดับ',
      icon: Trophy,
      href: '/user/leaderboard',
      active: true,
    },
    {
      id: 'chat',
      label: 'แชท',
      icon: MessageCircle,
      href: '/user?tab=chat',
      active: false,
    },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-dvh gap-4 bg-emerald-50/70 dark:bg-slate-950">
        <Trophy className="w-14 h-14 text-amber-500 animate-bounce" aria-hidden="true" />
        <p className="font-bold text-slate-600 dark:text-slate-300 animate-pulse">
          กำลังโหลดกระดานผู้นำ...
        </p>
      </div>
    );
  }

  const top3 = leaderboard.slice(0, 3);
  const others = leaderboard.slice(3);

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: Math.min(i * 0.06, 0.4), duration: 0.4, ease: 'easeOut' },
    }),
  };

  return (
    <div className="min-h-dvh bg-gradient-to-br from-emerald-50 via-teal-50/70 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-colors">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-emerald-200/70 dark:border-slate-800 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <Link
            href="/user"
            className="inline-flex items-center gap-2 min-h-[44px] px-3 rounded-xl text-emerald-800 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-800 font-bold text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            <span>กลับหน้าหลัก</span>
          </Link>

          <h1 className="font-black text-base sm:text-lg text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" aria-hidden="true" />
            <span>กระดานผู้นำ</span>
          </h1>

          <div className="w-10 sm:w-24" aria-hidden="true" />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6 pb-28 lg:pb-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-slate-600 dark:text-slate-300 font-medium text-sm sm:text-base flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>สุดยอดนักรักษ์โลกที่มีส่วนร่วมรีไซเคิลมากที่สุด</span>
            </p>
          </div>

          {currentUser && myRank && (
            <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-800 shadow-sm">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">อันดับของคุณ</span>
              <span className="text-xl font-black text-emerald-700 dark:text-emerald-400 tabular-nums">
                #{myRank}
              </span>
            </div>
          )}
        </div>

        {/* Top 3 Podium */}
        <section
          aria-label="ผู้ติดอันดับสูงสุด 3 อันดับแรก"
          className="bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-950 rounded-3xl p-5 sm:p-8 text-white shadow-xl relative overflow-hidden border border-emerald-800/40"
        >
          <div className="flex items-end justify-center gap-2 sm:gap-6 mt-8 relative z-10 h-60 sm:h-64">
            {/* 2nd */}
            {top3[1] && (
              <motion.div
                initial="hidden"
                animate="visible"
                custom={1}
                variants={itemVariants}
                className="flex flex-col items-center w-1/3 min-w-0"
              >
                <div className="relative mb-3">
                  <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full border-4 border-slate-300 bg-slate-200 overflow-hidden shadow-lg relative">
                    {top3[1].profile_image && !top3[1].profile_image.includes('default.png') ? (
                      <img src={top3[1].profile_image} alt={top3[1].firstname} className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="w-full h-full p-3 text-slate-500" aria-hidden="true" />
                    )}
                  </div>
                  <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-slate-200 text-slate-900 font-black text-[11px] px-2 py-0.5 rounded-full border-2 border-slate-900">
                    2nd
                  </div>
                </div>
                <p className="font-bold text-xs sm:text-sm truncate w-full text-center">{top3[1].firstname}</p>
                <p className="text-[11px] text-slate-300 font-semibold mt-0.5 tabular-nums">
                  {top3[1].total_weight.toLocaleString()} กก.
                </p>
                <div className="w-full bg-slate-700/60 rounded-t-xl h-20 sm:h-28 mt-3 border border-white/10 border-b-0 flex items-end justify-center pb-3">
                  <span className="text-3xl font-black text-slate-400/60">2</span>
                </div>
              </motion.div>
            )}

            {/* 1st */}
            {top3[0] && (
              <motion.div
                initial="hidden"
                animate="visible"
                custom={0}
                variants={itemVariants}
                className="flex flex-col items-center w-1/3 min-w-0 z-20"
              >
                <div className="relative mb-3">
                  <Trophy
                    className="absolute -top-9 left-1/2 -translate-x-1/2 w-7 h-7 text-amber-400"
                    aria-hidden="true"
                  />
                  <div className="w-18 h-18 sm:w-24 sm:h-24 rounded-full border-4 border-amber-400 bg-slate-200 overflow-hidden shadow-[0_0_25px_rgba(251,191,36,0.35)] relative">
                    {top3[0].profile_image && !top3[0].profile_image.includes('default.png') ? (
                      <img src={top3[0].profile_image} alt={top3[0].firstname} className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="w-full h-full p-4 text-slate-500" aria-hidden="true" />
                    )}
                  </div>
                  <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-amber-400 text-amber-950 font-black text-[11px] px-2.5 py-0.5 rounded-full border-2 border-amber-950">
                    1st
                  </div>
                </div>
                <p className="font-black text-sm sm:text-base truncate w-full text-center text-amber-300">
                  {top3[0].firstname}
                </p>
                <p className="text-[11px] sm:text-xs text-emerald-200 font-bold mt-0.5 tabular-nums">
                  {top3[0].total_weight.toLocaleString()} กก.
                </p>
                <div className="w-full bg-amber-500/20 rounded-t-xl h-28 sm:h-36 mt-3 border border-amber-400/30 border-b-0 flex items-end justify-center pb-4">
                  <span className="text-4xl font-black text-amber-300/50">1</span>
                </div>
              </motion.div>
            )}

            {/* 3rd */}
            {top3[2] && (
              <motion.div
                initial="hidden"
                animate="visible"
                custom={2}
                variants={itemVariants}
                className="flex flex-col items-center w-1/3 min-w-0"
              >
                <div className="relative mb-3">
                  <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full border-4 border-amber-600 bg-slate-200 overflow-hidden shadow-lg relative">
                    {top3[2].profile_image && !top3[2].profile_image.includes('default.png') ? (
                      <img src={top3[2].profile_image} alt={top3[2].firstname} className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="w-full h-full p-3 text-slate-500" aria-hidden="true" />
                    )}
                  </div>
                  <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-amber-600 text-white font-black text-[11px] px-2 py-0.5 rounded-full border-2 border-slate-900">
                    3rd
                  </div>
                </div>
                <p className="font-bold text-xs sm:text-sm truncate w-full text-center">{top3[2].firstname}</p>
                <p className="text-[11px] text-slate-300 font-semibold mt-0.5 tabular-nums">
                  {top3[2].total_weight.toLocaleString()} กก.
                </p>
                <div className="w-full bg-slate-700/60 rounded-t-xl h-16 sm:h-24 mt-3 border border-white/10 border-b-0 flex items-end justify-center pb-2">
                  <span className="text-3xl font-black text-slate-400/60">3</span>
                </div>
              </motion.div>
            )}
          </div>
        </section>

        {/* Other Ranks */}
        <section
          aria-label="อันดับสมาชิกทั้งหมด"
          className="bg-white dark:bg-slate-900 rounded-3xl border border-emerald-100 dark:border-slate-800 p-4 sm:p-6 shadow-sm"
        >
          <h2 className="font-black text-lg mb-4 text-slate-900 dark:text-white px-1">อันดับอื่นๆ</h2>
          <div className="space-y-2.5">
            {others.map((user, idx) => {
              const rank = idx + 4;
              const isMe = currentUser?.id === user.id;

              return (
                <motion.div
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  custom={idx}
                  variants={itemVariants}
                  key={user.id}
                  className={`flex items-center gap-3 sm:gap-4 p-3.5 rounded-2xl transition-colors ${
                    isMe
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-2 border-emerald-600 dark:border-emerald-500'
                      : 'bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800'
                  }`}
                >
                  <div className="w-8 font-black text-slate-500 dark:text-slate-400 text-center text-base shrink-0 tabular-nums">
                    {rank}
                  </div>
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0">
                    {user.profile_image && !user.profile_image.includes('default.png') ? (
                      <img src={user.profile_image} alt={user.firstname} className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="w-full h-full p-2 text-slate-400" aria-hidden="true" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`font-bold text-sm sm:text-base truncate ${
                        isMe ? 'text-emerald-800 dark:text-emerald-300' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {user.firstname} {user.lastname?.charAt(0)}.
                      {isMe && (
                        <span className="text-[11px] bg-emerald-600 text-white px-2 py-0.5 rounded-full ml-2 font-bold">
                          คุณ
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">
                      @{user.username}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-black text-emerald-700 dark:text-emerald-400 text-sm sm:text-base tabular-nums">
                      {user.total_weight.toLocaleString()} <span className="text-xs font-semibold">กก.</span>
                    </p>
                  </div>
                </motion.div>
              );
            })}

            {others.length === 0 && (
              <p className="text-center py-8 text-slate-500 dark:text-slate-400 font-semibold">
                ยังไม่มีข้อมูลอันดับอื่นๆ
              </p>
            )}
          </div>
        </section>
      </main>

      <MobileBottomNav items={userMobileNavItems} ariaLabel="เมนูนำทางสมาชิกบนมือถือ" />
    </div>
  );
}
