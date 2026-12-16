"use client";
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Pagination } from '@/app/components/ui/Pagination';
import { MobileBottomNav } from '@/app/components/layout/MobileBottomNav';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/app/contexts/LanguageContext';
import { useTheme } from 'next-themes';
import { getEcoLevel } from '@/lib/eco-level';
import {
  PixelShieldBadge,
  PixelShieldShowcase,
  getShieldRankByCarbon,
} from '@/app/components/pixel/PixelShieldRank';
import {
  PixelSlimeCanvas,
  DEFAULT_SLIME_CONFIG,
  mergeSlimeConfig,
} from '@/app/components/pixel/PixelSlimeCanvas';
import { PixelG2VLogo } from '@/app/components/pixel/PixelG2VLogo';
import { PixelTreeStage, getTreeStageInfo, getTreeStageByPoints, getDefaultLevelTargets, TREE_LEVELS } from '@/app/components/pixel/PixelTreeStage';
import { SlimeCustomizer } from '@/app/components/pixel/SlimeCustomizer';
import { WoodenPixelIcon } from '@/app/components/pixel/WoodenPixelIcons';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts';
import {
  Trophy,
  Leaf,
  Gift,
  History,
  Search,
  ArrowRight,
  Cloud,
  Scale,
  Star,
  Package,
  MessageCircle,
  X,
  Send,
  Edit2,
  Camera,
  User as UserIcon,
  Phone,
  QrCode,
  Download,
  RefreshCw,
  Sun,
  Moon,
  Languages,
  LogOut,
  Home,
  Wallet,
  Crown,
  Gem,
  Sprout,
  Sparkles,
  Droplets,
  TreePine,
} from 'lucide-react';

export default function UserDashboard() {
  const router = useRouter();
  const { t, lang, toggleLang } = useLanguage();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  const isTh = lang === 'th';

  // Safe translation helper so raw i18n keys never leak to UI
  const tr = (key, thText, enText) => {
    const val = t(key);
    if (!val || val === key) return isTh ? thText : enText;
    return val;
  };

  // Active tab ('overview' | 'quest' | 'rewards' | 'history')
  const [mobileTab, setMobileTab] = useState('overview');

  const [stats, setStats] = useState({ totalKg: 0, totalCo2: 0, rank: 0, totalMembers: 0 });
  const [topUsers, setTopUsers] = useState([]);
  const [co2ChartData, setCo2ChartData] = useState([]);

  // World Quest & Slime state
  const [communityTree, setCommunityTree] = useState(null);
  const [levelTargets, setLevelTargets] = useState(null);
  const [myDonatedPoints, setMyDonatedPoints] = useState(0);
  const [slimeConfig, setSlimeConfig] = useState(DEFAULT_SLIME_CONFIG);
  const [savingSlime, setSavingSlime] = useState(false);
  const [savedSlime, setSavedSlime] = useState(false);
  const [waterAmount, setWaterAmount] = useState(10);
  const [isWatering, setIsWatering] = useState(false);
  const [justWateredPts, setJustWateredPts] = useState(0);
  const [plantHappy, setPlantHappy] = useState(false);
  const [waterToast, setWaterToast] = useState(null);
  const [waterError, setWaterError] = useState(null);

  const [rewards, setRewards] = useState([]);
  const [rPage, setRPage] = useState(1);
  const [rTotal, setRTotal] = useState(0);
  const rLimit = 6;
  const [qReward, setQReward] = useState('');
  const [fPoint, setFPoint] = useState('');

  const [history, setHistory] = useState([]);
  const [hPage, setHPage] = useState(1);
  const [hTotal, setHTotal] = useState(0);
  const hLimit = 5;

  const [selectedReward, setSelectedReward] = useState(null);
  const [isRedeeming, setIsRedeeming] = useState(false);

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [uploadingProfile, setUploadingProfile] = useState(false);
  const [editFormData, setEditFormData] = useState({
    firstname: '',
    lastname: '',
    phone: '',
    profile_image: '',
  });
  const [newlyUploadedImageUrl, setNewlyUploadedImageUrl] = useState(null);

  const [isQrOpen, setIsQrOpen] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrLoading, setQrLoading] = useState(false);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [newChatMessage, setNewChatMessage] = useState('');
  const [unreadAdminMessages, setUnreadAdminMessages] = useState(0);
  const chatEndRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [rPage, hPage, qReward, fPoint, lang]);

  useEffect(() => {
    if (isChatOpen) chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isChatOpen]);

  useEffect(() => {
    if (currentUser && isChatOpen) fetchChatMessages();
  }, [isChatOpen, currentUser]);

  // Handle ?tab=quest | qr | rewards | history | chat deep links
  useEffect(() => {
    if (!currentUser || typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('tab');
    if (tab === 'quest') {
      setMobileTab('quest');
    } else if (tab === 'rewards') {
      setMobileTab('rewards');
    } else if (tab === 'history') {
      setMobileTab('history');
    } else if (tab === 'qr') {
      handleOpenQr();
    } else if (tab === 'chat') {
      handleOpenChat();
    }
  }, [currentUser?.id]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const userDataStr = localStorage.getItem('waste_bank_user');
      if (!userDataStr) {
        router.push('/');
        return;
      }
      const localUser = JSON.parse(userDataStr);
      if (localUser.role !== 'user') {
        router.push('/admin');
        return;
      }

      const { data: user } = await supabase.from('users').select('*').eq('id', localUser.id).single();
      if (!user || user.status === 'banned') {
        localStorage.removeItem('waste_bank_user');
        router.push('/');
        return;
      }
      setCurrentUser(user);
      setSlimeConfig(mergeSlimeConfig(user.slime_config));

      // Fetch World Quest tree via server API (bypasses RLS and auto-creates default tree)
      try {
        const qRes = await fetch(`/api/quest/water?userId=${user.id}`);
        if (qRes.ok) {
          const qData = await qRes.json();
          if (qData.tree) setCommunityTree(qData.tree);
          if (qData.levelTargets) setLevelTargets(qData.levelTargets);
          if (typeof qData.donatedPoints === 'number') setMyDonatedPoints(qData.donatedPoints);
        }
      } catch (e) {
        console.error('World quest fetch error:', e);
      }

      const { count: unreadCount } = await supabase
        .from('chat_messages')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('sender_type', 'admin')
        .eq('is_read', false);
      setUnreadAdminMessages(unreadCount || 0);

      const { data: deposits } = await supabase
        .from('deposit_stats')
        .select('weight_kg, created_at, waste_type')
        .eq('user_id', user.id);
      const { data: wasteTypes } = await supabase.from('waste_types').select('name, co2_factor');

      let totalKg = 0;
      let totalCo2 = 0;
      const chartMap = {};

      if (deposits && wasteTypes) {
        deposits.forEach((dep) => {
          totalKg += Number(dep.weight_kg);
          const typeInfo = wasteTypes.find((wt) => wt.name === dep.waste_type);
          const co2 = typeInfo ? Number(dep.weight_kg) * Number(typeInfo.co2_factor) : 0;
          totalCo2 += co2;
          const d = new Date(dep.created_at);
          const monthKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
          chartMap[monthKey] = (chartMap[monthKey] || 0) + co2;
        });
      }

      const last5Months = Array.from({ length: 5 }, (_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      }).reverse();

      setCo2ChartData(
        last5Months.map((m) => ({
          label: new Date(m + '-01').toLocaleDateString(isTh ? 'th-TH' : 'en-US', { month: 'short' }),
          co2: Number((chartMap[m] || 0).toFixed(2)),
        }))
      );

      const { data: allDeposits } = await supabase.from('deposit_stats').select('user_id, weight_kg');
      const { count: totalMembers } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'user');

      const userTotals = {};
      if (allDeposits) {
        allDeposits.forEach((d) => {
          userTotals[d.user_id] = (userTotals[d.user_id] || 0) + Number(d.weight_kg);
        });
      }

      const sortedUsers = Object.entries(userTotals).sort((a, b) => b[1] - a[1]);
      const myRankIndex = sortedUsers.findIndex((u) => u[0] === user.id.toString());
      const rank = myRankIndex === -1 ? totalMembers || 1 : myRankIndex + 1;

      setStats({ totalKg, totalCo2, rank, totalMembers: totalMembers || 0 });

      const top5Ids = sortedUsers.slice(0, 5).map((u) => u[0]);
      if (top5Ids.length > 0) {
        const { data: topUserData } = await supabase
          .from('users')
          .select('id, firstname, lastname, username, profile_image')
          .in('id', top5Ids);
        const top5Formatted = top5Ids
          .map((id) => {
            const u = topUserData?.find((x) => x.id.toString() === id);
            return u ? { ...u, total_weight: userTotals[id] } : null;
          })
          .filter((u) => u && u.firstname);
        setTopUsers(top5Formatted);
      }

      let rQuery = supabase
        .from('rewards')
        .select('*', { count: 'exact' })
        .eq('active', true)
        .gt('stock', 0);
      if (qReward) rQuery = rQuery.ilike('name', `%${qReward}%`);
      if (fPoint) {
        if (fPoint === 'can_redeem') rQuery = rQuery.lte('points_required', user.points);
        if (fPoint === 'under_500') rQuery = rQuery.lt('points_required', 500);
        if (fPoint === '500_1000') rQuery = rQuery.gte('points_required', 500).lte('points_required', 1000);
        if (fPoint === 'over_1000') rQuery = rQuery.gt('points_required', 1000);
      }
      rQuery = rQuery
        .order('points_required', { ascending: true })
        .range((rPage - 1) * rLimit, rPage * rLimit - 1);

      const { data: rwData, count: rwCount } = await rQuery;
      setRewards(rwData || []);
      setRTotal(rwCount || 0);

      const { data: hData, count: hCount } = await supabase
        .from('redemptions')
        .select('*, rewards(name)', { count: 'exact' })
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .range((hPage - 1) * hLimit, hPage * hLimit - 1);
      setHistory(hData || []);
      setHTotal(hCount || 0);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSlimeConfig = async () => {
    if (!currentUser) return;
    setSavingSlime(true);
    setSavedSlime(false);
    try {
      const { error } = await supabase
        .from('users')
        .update({ slime_config: slimeConfig })
        .eq('id', currentUser.id);
      if (error) throw error;
      const updatedUser = { ...currentUser, slime_config: slimeConfig };
      setCurrentUser(updatedUser);
      localStorage.setItem('waste_bank_user', JSON.stringify(updatedUser));
      setSavedSlime(true);
      setTimeout(() => setSavedSlime(false), 2500);
    } catch (err) {
      alert((isTh ? 'บันทึกสไลม์ไม่สำเร็จ: ' : 'Failed to save slime: ') + err.message);
    } finally {
      setSavingSlime(false);
    }
  };

  const handleWaterTree = async () => {
    if (!currentUser || isWatering) return;
    if ((currentUser.points || 0) < waterAmount) {
      alert(isTh ? 'แต้มสะสมของคุณไม่เพียงพอ' : 'Not enough points');
      return;
    }

    setWaterError(null);
    setJustWateredPts(0);
    setIsWatering(true);
    try {
      const res = await fetch('/api/quest/water', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          treeId: communityTree?.id || 'auto',
          pointsToSpend: waterAmount,
        }),
      });
      const result = await res.json();
      if (!res.ok || (!result.success && !result.ok)) {
        throw new Error(result.error || (isTh ? 'รดน้ำไม่สำเร็จ' : 'Failed to water tree'));
      }

      const spent = Number(result.points_spent ?? waterAmount);
      if (result.levelTargets) setLevelTargets(result.levelTargets);
      setWaterToast(isTh ? `+${spent} แต้มความชุ่มชื้น!` : `+${spent} Hydration!`);
      setCurrentUser((prev) =>
        prev ? { ...prev, points: result.user_points ?? Math.max(0, (prev.points || 0) - spent) } : prev
      );
      setMyDonatedPoints((prev) => prev + spent);
      setCommunityTree((prev) => ({
        ...(prev || {
          id: result.tree_id,
          title: isTh ? 'ต้นไม้แห่งความหวัง Green2Value' : 'Community World Tree',
          tree_type: 'sakura',
          stage_bg: 'bg-meadow',
        }),
        current_points: result.tree_current_points ?? Number(prev?.current_points || 0) + spent,
        target_points: result.tree_target_points ?? prev?.target_points ?? 5000,
      }));

      setTimeout(() => {
        setIsWatering(false);
        setPlantHappy(true);
        setJustWateredPts(spent);
        setTimeout(() => setPlantHappy(false), 900);
        setTimeout(() => setJustWateredPts(0), 2500);
      }, 1350);
      setTimeout(() => setWaterToast(null), 2500);
    } catch (err) {
      setIsWatering(false);
      setWaterError(err.message);
      alert(err.message);
    }
  };

  const getFileNameFromUrl = (url) =>
    url && url !== 'null' && !url.includes('default.png') ? url.split('/').pop() : null;

  const handleOpenEditProfile = () => {
    setEditFormData({
      firstname: currentUser.firstname || '',
      lastname: currentUser.lastname || '',
      phone: currentUser.phone || '',
      profile_image: currentUser.profile_image || '',
    });
    setNewlyUploadedImageUrl(null);
    setIsEditProfileOpen(true);
  };

  const handleProfileImageUpload = async (e) => {
    try {
      setUploadingProfile(true);
      const file = e.target.files[0];
      if (!file) return;

      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('profile_images')
        .upload(fileName, file);
      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('profile_images').getPublicUrl(fileName);

      if (newlyUploadedImageUrl) {
        const tempName = getFileNameFromUrl(newlyUploadedImageUrl);
        if (tempName) await supabase.storage.from('profile_images').remove([tempName]);
      }

      setNewlyUploadedImageUrl(data.publicUrl);
      setEditFormData({ ...editFormData, profile_image: data.publicUrl });
    } catch (error) {
      alert((isTh ? 'อัปโหลดรูปล้มเหลว: ' : 'Upload failed: ') + error.message);
    } finally {
      setUploadingProfile(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setUploadingProfile(true);
    try {
      const { error } = await supabase
        .from('users')
        .update({
          firstname: editFormData.firstname,
          lastname: editFormData.lastname,
          phone: editFormData.phone,
          profile_image: editFormData.profile_image,
        })
        .eq('id', currentUser.id);

      if (error) throw error;

      if (
        newlyUploadedImageUrl &&
        currentUser.profile_image &&
        !currentUser.profile_image.includes('default.png')
      ) {
        const oldFileName = getFileNameFromUrl(currentUser.profile_image);
        if (oldFileName) await supabase.storage.from('profile_images').remove([oldFileName]);
      }

      const updatedUser = { ...currentUser, ...editFormData };
      setCurrentUser(updatedUser);
      localStorage.setItem('waste_bank_user', JSON.stringify(updatedUser));

      setIsEditProfileOpen(false);
      setNewlyUploadedImageUrl(null);
    } catch (error) {
      alert(isTh ? 'เกิดข้อผิดพลาดในการบันทึกข้อมูล' : 'Failed to save profile');
    } finally {
      setUploadingProfile(false);
    }
  };

  const handleCancelEditProfile = async () => {
    if (newlyUploadedImageUrl) {
      const tempName = getFileNameFromUrl(newlyUploadedImageUrl);
      if (tempName) await supabase.storage.from('profile_images').remove([tempName]);
    }
    setNewlyUploadedImageUrl(null);
    setIsEditProfileOpen(false);
  };

  const generateQrCode = async (user) => {
    setQrLoading(true);
    try {
      const QRCode = (await import('qrcode')).default;
      const payload = JSON.stringify({
        uid: user.id,
        name: `${user.firstname || ''} ${user.lastname || ''}`.trim(),
        ts: Date.now(),
      });
      const url = await QRCode.toDataURL(payload, {
        width: 260,
        margin: 2,
        color: { dark: '#064e3b', light: '#ffffff' },
      });
      setQrDataUrl(url);
    } catch (err) {
      alert((isTh ? 'สร้าง QR ไม่สำเร็จ: ' : 'QR generation failed: ') + err.message);
    } finally {
      setQrLoading(false);
    }
  };

  const handleOpenQr = async () => {
    setIsQrOpen(true);
    if (currentUser) await generateQrCode(currentUser);
  };

  const handleRefreshQr = async () => {
    if (currentUser) await generateQrCode(currentUser);
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `waste-bank-qr-${currentUser?.id}.png`;
    a.click();
  };

  const fetchChatMessages = async () => {
    if (!currentUser) return;
    const { data } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('user_id', currentUser.id)
      .order('created_at', { ascending: true });
    setChatMessages(data || []);
  };

  const handleOpenChat = async () => {
    setIsChatOpen(true);
    setUnreadAdminMessages(0);
    if (currentUser) {
      await supabase
        .from('chat_messages')
        .update({ is_read: true })
        .eq('user_id', currentUser.id)
        .eq('sender_type', 'admin')
        .eq('is_read', false);
      fetchChatMessages();
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newChatMessage.trim() || !currentUser) return;
    const newMsgObj = {
      user_id: currentUser.id,
      sender_type: 'user',
      message: newChatMessage.trim(),
      is_read: false,
    };
    const { data } = await supabase.from('chat_messages').insert([newMsgObj]).select();
    if (data) {
      setChatMessages([...chatMessages, data[0]]);
      setNewChatMessage('');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('waste_bank_user');
    router.push('/');
  };

  // ผูกแรงค์โล่ 5 ระดับเข้ากับแรงค์จริงของระบบ (น้ำหนักรีไซเคิล + โบนัสช่วยรดน้ำต้นไม้โลก 20 แต้ม = +1 กก.)
  const effectiveEcoKg = Number((stats.totalKg + myDonatedPoints * 0.05).toFixed(2));
  const ecoLevel = getEcoLevel(effectiveEcoKg);
  const currentShieldRank = getShieldRankByCarbon(effectiveEcoKg);

  const rankThemeById = {
    1: { Icon: Sprout, color: 'bg-slate-300', bg: 'bg-slate-100 text-slate-800' },
    2: { Icon: Leaf, color: 'bg-emerald-400', bg: 'bg-emerald-100 text-emerald-900' },
    3: { Icon: Star, color: 'bg-amber-400', bg: 'bg-amber-100 text-amber-900' },
    4: { Icon: Gem, color: 'bg-sky-400', bg: 'bg-sky-100 text-sky-900' },
    5: { Icon: Crown, color: 'bg-fuchsia-400', bg: 'bg-fuchsia-100 text-fuchsia-900' },
  };
  const activeRankVisual = rankThemeById[currentShieldRank.id] || rankThemeById[1];
  const LevelIcon = activeRankVisual.Icon;

  const treeGrowthPct = communityTree
    ? Math.min(
        100,
        Math.round(
          (Number(communityTree.current_points || 0) /
            Math.max(1, Number(communityTree.target_points || 1))) *
            100
        )
      )
    : 0;
  const treeCurrentPts = Number(communityTree?.current_points || 0);
  const treeTargetPts = Math.max(1, Number(communityTree?.target_points || 5000));
  const treeStage = getTreeStageByPoints(treeCurrentPts, treeTargetPts, levelTargets, lang);
  const resolvedLevelTargets = treeStage.targets || getDefaultLevelTargets(treeTargetPts);

  const confirmRedeem = async () => {
    if (!selectedReward || !currentUser) return;
    setIsRedeeming(true);
    try {
      if (currentUser.points < selectedReward.points_required) {
        throw new Error(tr('notEnoughPoints', 'แต้มไม่พอ', 'Not enough points'));
      }
      const { data: currentReward } = await supabase
        .from('rewards')
        .select('stock')
        .eq('id', selectedReward.id)
        .single();
      if (!currentReward || currentReward.stock <= 0) {
        throw new Error(isTh ? 'ของรางวัลหมดแล้ว' : 'Reward is out of stock');
      }

      const newPoints = currentUser.points - selectedReward.points_required;
      await supabase.from('users').update({ points: newPoints }).eq('id', currentUser.id);
      await supabase
        .from('rewards')
        .update({ stock: currentReward.stock - 1 })
        .eq('id', selectedReward.id);
      await supabase.from('redemptions').insert([
        {
          user_id: currentUser.id,
          reward_id: selectedReward.id,
          points_used: selectedReward.points_required,
          status: 'pending',
        },
      ]);

      alert(
        isTh
          ? 'แลกรางวัลสำเร็จ! กรุณาติดต่อรับของรางวัลที่จุดบริการ G2V'
          : 'Redeemed successfully! Please collect your reward at the G2V counter.'
      );
      setSelectedReward(null);
      fetchDashboardData();
    } catch (error) {
      alert(error.message);
    } finally {
      setIsRedeeming(false);
    }
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white text-xs font-bold p-3 rounded-xl shadow-xl border border-slate-700">
          <p className="mb-1 text-slate-300">{label}</p>
          <p className="text-emerald-300 text-sm tabular-nums">
            {isTh ? 'ลด CO2:' : 'CO₂ Saved:'} {payload[0].value} kg
          </p>
        </div>
      );
    }
    return null;
  };

  const userMobileNavItems = [
    {
      id: 'overview',
      label: isTh ? 'หน้าหลัก' : 'Home',
      pixelIcon: 'home',
      active: mobileTab === 'overview' && !isQrOpen && !isChatOpen,
      onClick: () => {
        setIsQrOpen(false);
        setIsChatOpen(false);
        setMobileTab('overview');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
    {
      id: 'quest',
      label: isTh ? 'สไลม์' : 'Slime',
      pixelIcon: 'sparkles',
      active: mobileTab === 'quest' && !isQrOpen && !isChatOpen,
      onClick: () => {
        setIsQrOpen(false);
        setIsChatOpen(false);
        setMobileTab('quest');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
    {
      id: 'qr',
      label: isTh ? 'คิวอาร์' : 'QR',
      pixelIcon: 'tag',
      highlight: true,
      active: isQrOpen,
      onClick: handleOpenQr,
    },
    {
      id: 'rewards',
      label: isTh ? 'แลกรางวัล' : 'Rewards',
      pixelIcon: 'gift',
      active: mobileTab === 'rewards' && !isQrOpen && !isChatOpen,
      onClick: () => {
        setIsQrOpen(false);
        setIsChatOpen(false);
        setMobileTab('rewards');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
    {
      id: 'chat',
      label: isTh ? 'แชท' : 'Chat',
      pixelIcon: 'chat',
      active: isChatOpen,
      badge: unreadAdminMessages > 0 ? unreadAdminMessages : null,
      onClick: handleOpenChat,
    },
  ];

  if (loading && !currentUser) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-3 bg-emerald-50 dark:bg-slate-950 p-6">
        <Leaf className="w-10 h-10 text-emerald-600 animate-pulse" aria-hidden="true" />
        <p className="font-bold text-emerald-900 dark:text-emerald-200 animate-pulse">
          {isTh ? 'กำลังโหลดข้อมูล...' : 'Loading data...'}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-gradient-to-br from-emerald-50 via-teal-50/70 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-colors duration-300">
      {/* Top Navbar */}
      <nav
        aria-label={isTh ? 'แถบเครื่องมือด้านบน' : 'Top Navigation'}
        className="sticky top-0 z-30 w-full bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border-b border-emerald-200/70 dark:border-slate-800 px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2 shadow-xs"
      >
        <Link
          href="/user"
          className="flex items-center gap-2.5 min-h-[44px] rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          <PixelG2VLogo size={36} showLabel subtitle={isTh ? 'ธนาคารขยะรักษ์โลก' : 'Green2Value'} />
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setMobileTab(mobileTab === 'quest' ? 'overview' : 'quest')}
            className={`hidden lg:inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-xl text-sm font-bold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              mobileTab === 'quest'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-800'
            }`}
          >
            <WoodenPixelIcon name="sparkles" pxSize={1.15} />
            <span>{isTh ? 'แต่งสไลม์ & ทำเนียบโล่' : 'Slime & Ranks'}</span>
          </button>

          <Link
            href="/user/leaderboard"
            className="hidden lg:inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <WoodenPixelIcon name="trophy" pxSize={1.15} />
            <span>{tr('leaderboard', 'อันดับ', 'Leaderboard')}</span>
          </Link>

          {mounted && (
            <button
              type="button"
              onClick={toggleLang}
              aria-label={isTh ? 'สลับภาษา' : 'Switch language'}
              className="min-w-[44px] min-h-[44px] px-2.5 rounded-xl text-slate-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5 font-bold text-sm cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <Languages className="w-5 h-5" aria-hidden="true" />
              <span className="hidden sm:inline">{isTh ? 'EN' : 'TH'}</span>
            </button>
          )}

          {mounted && (
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-w-[44px] min-h-[44px] rounded-xl text-slate-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Moon className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleLogout}
            aria-label={tr('logout', 'ออกจากระบบ', 'Logout')}
            className="flex items-center justify-center gap-2 min-w-[44px] min-h-[44px] px-3 sm:px-4 bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 rounded-xl hover:bg-red-100 dark:hover:bg-red-500/25 transition-colors text-sm font-bold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <WoodenPixelIcon name="power" pxSize={1.15} />
            <span className="hidden sm:inline">{tr('logout', 'ออกจากระบบ', 'Logout')}</span>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto space-y-5 p-4 md:p-6 pb-28 lg:pb-10 relative">


        {/* Welcome & Eco Rank Hero Card */}
        <section
          aria-label={isTh ? 'ข้อมูลสมาชิกและระดับรักษ์โลก' : 'Member Profile & Eco Rank'}
          className={mobileTab === 'overview' || mobileTab === 'quest' ? 'block' : 'hidden lg:block'}
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-600 rounded-3xl p-5 sm:p-7 text-white shadow-xl relative overflow-hidden border border-emerald-400/20"
          >
            <div className="flex flex-col lg:flex-row gap-6 items-center lg:items-start relative z-10">
              <div className="relative shrink-0">
                <div className="w-24 h-24 md:w-28 md:h-28 rounded-full bg-white/20 p-1.5 backdrop-blur-sm border border-white/30 shadow-xl overflow-hidden flex items-center justify-center">
                  {currentUser?.profile_image && !currentUser.profile_image.includes('default.png') ? (
                    <img
                      src={currentUser.profile_image}
                      alt={currentUser?.firstname || 'Avatar'}
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    <UserIcon className="w-12 h-12 text-white/80" aria-hidden="true" />
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleOpenEditProfile}
                  aria-label={isTh ? 'แก้ไขข้อมูลโปรไฟล์' : 'Edit Profile'}
                  className="absolute -bottom-1 -right-1 min-w-[44px] min-h-[44px] bg-white text-emerald-700 rounded-full flex items-center justify-center shadow-lg border border-emerald-100 hover:bg-emerald-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Edit2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 w-full text-center lg:text-left">
                <h1 className="text-2xl sm:text-3xl font-black mb-2 tracking-tight">
                  {tr('helloUser', 'สวัสดี,', 'Hello,')} {currentUser?.firstname} {currentUser?.lastname}
                </h1>

                {/* Points, Balance & Action Buttons */}
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 mt-2">
                  <div className="inline-flex items-center gap-2 bg-slate-950/25 px-4 py-2 rounded-2xl border border-white/15">
                    <Star className="w-4 h-4 text-amber-300 fill-amber-300 shrink-0" aria-hidden="true" />
                    <span className="text-xs text-emerald-100 font-semibold">
                      {tr('accumulatedPoints', 'แต้มสะสม', 'Points')}
                    </span>
                    <span className="font-black text-lg text-amber-300 tabular-nums">
                      {currentUser?.points?.toLocaleString() || 0}
                    </span>
                  </div>

                  <div className="inline-flex items-center gap-2 bg-slate-950/25 px-4 py-2 rounded-2xl border border-white/15">
                    <Wallet className="w-4 h-4 text-lime-300 shrink-0" aria-hidden="true" />
                    <span className="text-xs text-emerald-100 font-semibold">
                      {isTh ? 'ยอดเงินสะสม' : 'Balance'}
                    </span>
                    <span className="font-black text-lg text-lime-200 tabular-nums">
                      {Number(currentUser?.balance || 0).toLocaleString(isTh ? 'th-TH' : 'en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{' '}
                      {isTh ? 'บาท' : 'THB'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenQr}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 bg-white text-emerald-800 hover:bg-emerald-50 rounded-2xl font-black text-sm transition-all active:scale-95 shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <QrCode className="w-4 h-4" aria-hidden="true" />
                    <span>{tr('showQrCode', 'แสดง QR Code', 'Show QR')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMobileTab(mobileTab === 'quest' ? 'overview' : 'quest')}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 bg-amber-300 text-slate-900 hover:bg-amber-200 rounded-2xl font-black text-sm transition-all active:scale-95 shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <WoodenPixelIcon name="sparkles" pxSize={1.15} />
                    <span>
                      {mobileTab === 'quest'
                        ? isTh
                          ? 'กลับหน้าหลัก'
                          : 'Back to Overview'
                        : isTh
                        ? 'แต่งสไลม์ & ดูทำเนียบโล่'
                        : 'Customize Slime & Ranks'}
                    </span>
                  </button>
                </div>

                {/* กล่องระดับแรงค์จริง + โล่ 5 ระดับในกล่องเดียวกัน */}
                <div className="mt-5 bg-slate-950/30 p-4 rounded-2xl backdrop-blur-md border border-white/15 flex items-center gap-4">
                  <div
                    onClick={() => setMobileTab('quest')}
                    className="shrink-0 flex flex-col items-center cursor-pointer bg-slate-950/35 px-3 py-2 rounded-2xl border border-white/10"
                    title={isTh ? 'คลิกเพื่อดูทำเนียบโล่ 5 ระดับ' : 'Click to view 5 Shield Ranks'}
                  >
                    <PixelShieldBadge carbonKg={effectiveEcoKg} pxSize={2} showEffects={true} />
                    <span className="text-[10px] font-black text-amber-200 mt-1">
                      LV.{currentShieldRank.id}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black shadow-xs ${activeRankVisual.bg}`}
                        >
                          <LevelIcon className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isTh ? ecoLevel.title : ecoLevel.titleEn}</span>
                        </span>
                        <span className="text-xs font-black text-amber-200 tracking-wide">
                          {currentShieldRank.name}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[11px] font-bold text-emerald-100 uppercase tracking-wider mr-2">
                          {tr('nextGoal', 'เป้าหมายถัดไป', 'NEXT GOAL')}
                        </span>
                        <span className="font-black text-sm sm:text-base tabular-nums">
                          {effectiveEcoKg.toLocaleString(isTh ? 'th-TH' : 'en-US', {
                            maximumFractionDigits: 1,
                          })}
                          {ecoLevel.nextTarget ? ` / ${ecoLevel.nextTarget} ${tr('unitKg', 'กก.', 'kg')}` : ' (MAX)'}
                        </span>
                      </div>
                    </div>
                    <div
                      role="progressbar"
                      aria-valuenow={ecoLevel.progressPercent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={isTh ? 'ความคืบหน้าระดับรักษ์โลก' : 'Eco Rank Progress'}
                      className="w-full bg-slate-900/50 rounded-full h-3.5 overflow-hidden border border-white/10"
                    >
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${ecoLevel.progressPercent}%` }}
                        transition={{ duration: 0.9, ease: 'easeOut' }}
                        className={`h-full rounded-full ${activeRankVisual.color}`}
                      />
                    </div>
                    <p className="text-[11px] text-emerald-100/80 mt-1.5 font-medium text-left">
                      {isTh
                        ? `รีไซเคิล ${stats.totalKg.toLocaleString()} กก. + โบนัสรดน้ำต้นไม้ ${(myDonatedPoints * 0.05).toFixed(1)} กก. • ยศโล่ผูกกับแรงค์จริงของระบบ`
                        : `Recycled ${stats.totalKg.toLocaleString()} kg + Tree watering bonus ${(myDonatedPoints * 0.05).toFixed(1)} kg`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Companion Slime Box (Right side) */}
              <div
                onClick={() => setMobileTab('quest')}
                className="shrink-0 flex flex-col items-center justify-center bg-slate-950/25 px-5 py-3.5 rounded-2xl border border-white/15 backdrop-blur-sm cursor-pointer group hover:bg-slate-950/35 transition-colors"
                title={isTh ? 'คลิกเพื่อแต่งสไลม์' : 'Click to customize slime'}
              >
                <PixelSlimeCanvas config={slimeConfig} size={86} isWatering={isWatering} interactive={true} />
                <span className="text-xs font-bold text-emerald-100 group-hover:text-amber-200 transition-colors mt-1">
                  {isTh ? 'แต่งสไลม์คู่ใจ' : 'Customize Slime'}
                </span>
              </div>
            </div>
          </motion.div>
        </section>

        {/* ══════════ WORLD QUEST TREE & SLIME WATERING ON MAIN USER PAGE ══════════ */}
        {mobileTab === 'overview' && (
          <section aria-label={isTh ? 'ต้นไม้โลกและสไลม์ผู้ช่วยโลก' : 'Community World Tree'}>
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-emerald-100 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-900/40 flex items-center justify-center shrink-0">
                    <WoodenPixelIcon name="tree" size={2} tone="moss" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                        {communityTree?.title || communityTree?.tree_name || (isTh ? 'ต้นไม้แห่งความหวัง Green2Value' : 'Community World Tree')}
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300">
                        Lv.{treeStage.stage} • {treeStage.label}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                      {communityTree?.description || communityTree?.reward_description ||
                        (isTh
                          ? 'ร่วมรดน้ำต้นไม้ด้วยแต้มสะสมเพื่อช่วยให้ต้นไม้โตและเพิ่มแรงค์ผู้ช่วยโลกของคุณ'
                          : 'Water the community tree with your points to grow it together and boost your Eco Rank')}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileTab('quest')}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-slate-700 hover:bg-emerald-100 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isTh ? 'แต่งสไลม์ & ดูโล่ 5 ระดับ' : 'Customize & 5 Ranks'}</span>
                </button>
              </div>

              <div className="grid lg:grid-cols-5 gap-6 items-center">
                <div className="lg:col-span-3">
                  <PixelTreeStage
                    slimeConfig={slimeConfig}
                    treeType={communityTree?.tree_type || 'sakura'}
                    stageBg={communityTree?.stage_bg || 'bg-meadow'}
                    growthPercent={treeGrowthPct}
                    currentPoints={treeCurrentPts}
                    targetPoints={treeTargetPts}
                    levelTargets={resolvedLevelTargets}
                    isWatering={isWatering}
                    lang={lang}
                    height={300}
                  />
                  {/* 5-Level Natural Tree Evolution Milestones (Exact Points & Remaining Needed) */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 sm:gap-2 mt-3">
                    {([1, 2, 3, 4, 5]).map((lvl) => {
                      const meta = TREE_LEVELS[lvl];
                      const currentTreeLvl = treeStage.level;
                      const isUnlocked = currentTreeLvl >= lvl;
                      const isCurrent = currentTreeLvl === lvl;
                      const lvlGoal = Number(resolvedLevelTargets?.[lvl] ?? 0);
                      const remainingPts = Math.max(0, lvlGoal - treeCurrentPts);
                      return (
                        <div
                          key={lvl}
                          className={`rounded-xl px-2 py-2 text-center border transition-all ${
                            isCurrent
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 shadow-sm ring-1 ring-emerald-400/40'
                              : isUnlocked
                                ? 'bg-slate-50 dark:bg-slate-800/70 border-emerald-300 dark:border-emerald-700/60'
                                : 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-85'
                          }`}
                        >
                          <p className="text-[11px] font-black text-slate-800 dark:text-white">
                            LV.{lvl}
                          </p>
                          <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 truncate">
                            {isTh ? meta.labelTh.split('— ')[1]?.split(' (')[0] || meta.short : meta.short}
                          </p>
                          <p className="text-[10px] font-bold text-slate-600 dark:text-slate-300 tabular-nums mt-0.5">
                            {lvlGoal.toLocaleString()} {isTh ? 'แต้ม' : 'pts'}
                          </p>
                          <p
                            className={`text-[9px] font-extrabold tabular-nums mt-0.5 ${
                              isUnlocked
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {isUnlocked
                              ? isTh
                                ? '✓ ปลดล็อกแล้ว'
                                : '✓ Unlocked'
                              : isTh
                                ? `ขาดอีก ${remainingPts.toLocaleString()}`
                                : `${remainingPts.toLocaleString()} left`}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-2 space-y-4">
                  <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-slate-800/70 border border-emerald-100 dark:border-slate-700 space-y-2.5">
                    <div className="flex justify-between items-center text-sm font-bold text-slate-700 dark:text-slate-200">
                      <span className="flex items-center gap-1.5">
                        <TreePine className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                        {isTh ? 'ความเติบโตต้นไม้โลก' : 'World Tree Growth'}
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-400 tabular-nums">{treeGrowthPct}%</span>
                    </div>
                    <div className="h-3.5 w-full rounded-full bg-white dark:bg-slate-900 overflow-hidden border border-emerald-200/70 dark:border-slate-700">
                      <div
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
                        style={{ width: `${treeGrowthPct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>
                        {isTh ? 'คุณช่วยรดแล้ว:' : 'Your contribution:'} {myDonatedPoints.toLocaleString()}{' '}
                        {tr('unitPoints', 'แต้ม', 'pts')}
                      </span>
                      <span>
                        {Number(communityTree?.current_points || 0).toLocaleString()} /{' '}
                        {Number(communityTree?.target_points || 1000).toLocaleString()}{' '}
                        {tr('unitPoints', 'แต้ม', 'pts')}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                      <span>{isTh ? 'เลือกจำนวนแต้มรดน้ำ:' : 'Select points to water:'}</span>
                      <span className="text-amber-600 dark:text-amber-400 tabular-nums">
                        {isTh ? 'คงเหลือ' : 'Available'} {(currentUser?.points || 0).toLocaleString()}{' '}
                        {tr('unitPoints', 'แต้ม', 'pts')}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[10, 50, 100].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => setWaterAmount(amt)}
                          className={`min-h-[44px] rounded-xl text-sm font-black transition-all cursor-pointer border tabular-nums ${
                            waterAmount === amt
                              ? 'bg-sky-600 text-white border-sky-600 shadow-sm'
                              : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-sky-50 dark:hover:bg-slate-700'
                          }`}
                        >
                          {amt} {tr('unitPoints', 'แต้ม', 'pts')}
                        </button>
                      ))}
                    </div>
                  </div>

                  {waterError && (
                    <p className="text-xs font-semibold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 px-3 py-2 rounded-xl border border-red-200 dark:border-red-900">
                      {waterError}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleWaterTree}
                    disabled={isWatering || (currentUser?.points || 0) < waterAmount}
                    aria-busy={isWatering}
                    className={`w-full min-h-[50px] text-white font-black text-sm rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer ${
                      isWatering
                        ? 'bg-gradient-to-r from-sky-500 to-cyan-500 ring-4 ring-sky-300/60 dark:ring-sky-500/40 animate-pulse cursor-wait'
                        : justWateredPts > 0
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-500 ring-4 ring-emerald-300/60 dark:ring-emerald-500/40'
                          : 'bg-gradient-to-r from-sky-600 to-emerald-600 hover:from-sky-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed'
                    }`}
                  >
                    <Droplets
                      className={`w-5 h-5 ${isWatering ? 'animate-bounce text-sky-100' : ''}`}
                      aria-hidden="true"
                    />
                    <span>
                      {isWatering
                        ? isTh
                          ? '💧 สไลม์กำลังรดน้ำต้นไม้...'
                          : '💧 Slime is watering...'
                        : justWateredPts > 0
                          ? isTh
                            ? `✅ รดน้ำสำเร็จแล้ว! (+${justWateredPts} แต้ม)`
                            : `✅ Watered! (+${justWateredPts} pts)`
                          : isTh
                            ? `รดน้ำต้นไม้ (-${waterAmount} แต้ม)`
                            : `Water Tree (-${waterAmount} pts)`}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ══════════ PIXEL SLIME STUDIO & 5 SHIELD RANKS TAB ══════════ */}
        {mobileTab === 'quest' && (
          <section aria-label={isTh ? 'สไลม์คู่ใจและทำเนียบโล่' : 'Slime Studio & Shield Ranks'} className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-emerald-100 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-900/40 flex items-center justify-center shrink-0">
                  <WoodenPixelIcon name="sparkles" size={2} tone="oak" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900 dark:text-white">
                    {isTh ? 'สตูดิโอตกแต่งสไลม์ (Pixel Slime Studio)' : 'Pixel Slime Studio'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isTh
                      ? 'ปรับแต่งสี รูปทรง หน้าตา ของตกแต่ง และอนิเมชั่นของสไลม์คู่ใจคุณ'
                      : 'Customize your companion slime colors, shape, face, accessories, and animation'}
                  </p>
                </div>
              </div>

              <SlimeCustomizer
                value={slimeConfig}
                onChange={setSlimeConfig}
                onSave={handleSaveSlimeConfig}
                saving={savingSlime}
                saved={savedSlime}
              />
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-emerald-100 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
                  <WoodenPixelIcon name="shield" size={2} tone="walnut" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900 dark:text-white">
                    {isTh ? 'ทำเนียบยศโล่พิทักษ์โลก 5 ระดับ (Shield Ranks)' : '5-Tier Eco Shield Ranks'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isTh
                      ? `ระดับของคุณตอนนี้: ${effectiveEcoKg.toFixed(1)} กก. (${currentShieldRank.name})`
                      : `Current Rank Progress: ${effectiveEcoKg.toFixed(1)} kg (${currentShieldRank.name})`}
                  </p>
                </div>
              </div>

              <PixelShieldShowcase currentRankId={currentShieldRank.id} soundEnabled={true} />
            </div>
          </section>
        )}

        <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 ${mobileTab === 'quest' ? 'hidden' : ''}`}>
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* CO2 Chart */}
            <section
              aria-label={isTh ? 'สถิติการลดก๊าซเรือนกระจก' : 'CO2 Stats'}
              className={mobileTab === 'overview' ? 'block' : 'hidden lg:block'}
            >
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-emerald-100 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="text-lg sm:text-xl font-black flex items-center gap-2 text-slate-900 dark:text-white">
                      <Cloud className="text-sky-600 dark:text-sky-400 w-5 h-5" aria-hidden="true" />
                      <span>{tr('ecoStats', 'สถิติรักษ์โลกของคุณ', 'Eco Impact Stats')}</span>
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 font-medium mt-1">
                      {tr('co2Reduced', 'ช่วยลดคาร์บอนได้แล้ว', 'CO₂ Reduced')}{' '}
                      <span className="text-sky-700 dark:text-sky-400 font-black tabular-nums">
                        {stats.totalCo2.toFixed(2)} kgCO2e
                      </span>
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400 rounded-2xl flex items-center justify-center shrink-0">
                    <Leaf className="w-6 h-6" aria-hidden="true" />
                  </div>
                </div>

                <div className="h-[230px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={co2ChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#cbd5e1" opacity={0.35} />
                      <XAxis
                        dataKey="label"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }}
                        dy={8}
                      />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                      <RechartsTooltip content={<CustomTooltip />} cursor={{ fill: '#e2e8f0', opacity: 0.25 }} />
                      <Bar dataKey="co2" radius={[6, 6, 0, 0]} animationDuration={1000}>
                        {co2ChartData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={index === co2ChartData.length - 1 ? '#059669' : '#34d399'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>

            {/* Rewards Store */}
            <section
              id="rewards-section"
              aria-label={isTh ? 'ร้านค้าของรางวัล' : 'Rewards Store'}
              className={mobileTab === 'rewards' ? 'block' : 'hidden lg:block'}
            >
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-emerald-100 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col lg:h-[640px]">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-5 shrink-0">
                  <div>
                    <h2 className="text-lg sm:text-xl font-black flex items-center gap-2 text-slate-900 dark:text-white">
                      <Gift className="text-orange-600 dark:text-orange-400 w-5 h-5" aria-hidden="true" />
                      <span>{tr('redeem', 'แลกของรางวัล', 'Redeem Rewards')}</span>
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 font-medium mt-0.5">
                      {tr('chooseRewards', 'ใช้แต้มสะสมแลกของรางวัลรักษ์โลก', 'Use your points to redeem rewards')}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-52">
                      <Search
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        type="text"
                        aria-label={tr('searchRewards', 'ค้นหาของรางวัล...', 'Search rewards...')}
                        placeholder={tr('searchRewards', 'ค้นหาของรางวัล...', 'Search rewards...')}
                        value={qReward}
                        onChange={(e) => {
                          setQReward(e.target.value);
                          setRPage(1);
                        }}
                        className="w-full min-h-[44px] pl-9 pr-3 py-2 text-sm font-semibold border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-600/30"
                      />
                    </div>
                    <select
                      aria-label={isTh ? 'กรองตามช่วงคะแนน' : 'Filter by points'}
                      value={fPoint}
                      onChange={(e) => {
                        setFPoint(e.target.value);
                        setRPage(1);
                      }}
                      className="min-h-[44px] py-2 px-3 text-sm font-semibold border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-600/30 cursor-pointer"
                    >
                      <option value="">{tr('allPoints', 'ทุกช่วงแต้ม', 'All Points')}</option>
                      <option value="can_redeem">{tr('canRedeemNow', 'แลกได้ทันที', 'Redeemable Now')}</option>
                      <option value="under_500">{tr('under500', 'ต่ำกว่า 500 แต้ม', 'Under 500')}</option>
                      <option value="500_1000">{tr('from500to1000', '500 - 1,000 แต้ม', '500 - 1,000')}</option>
                      <option value="over_1000">{tr('over1000', 'มากกว่า 1,000 แต้ม', 'Over 1,000')}</option>
                    </select>
                  </div>
                </div>

                <div className="flex-1 lg:overflow-y-auto px-0.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {rewards.length === 0 ? (
                      <div className="col-span-full text-center py-12 text-slate-500 dark:text-slate-400">
                        <Package className="w-12 h-12 mx-auto mb-2 opacity-50" aria-hidden="true" />
                        <p className="font-bold">{tr('noRewards', 'ไม่พบของรางวัล', 'No rewards available')}</p>
                      </div>
                    ) : (
                      rewards.map((reward) => {
                        const canRedeem = currentUser?.points >= reward.points_required;
                        return (
                          <div
                            key={reward.id}
                            className="border border-slate-200/80 dark:border-slate-800 rounded-2xl p-3.5 flex flex-col shadow-xs hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition-all bg-white dark:bg-slate-800/50"
                          >
                            <div className="aspect-square bg-slate-100 dark:bg-slate-800 rounded-xl mb-3 overflow-hidden relative">
                              {reward.image ? (
                                <img
                                  src={reward.image}
                                  alt={reward.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Gift className="text-slate-400 w-10 h-10" aria-hidden="true" />
                                </div>
                              )}
                            </div>
                            <h3 className="font-bold text-sm truncate mb-1 text-slate-900 dark:text-white">
                              {reward.name}
                            </h3>
                            <div className="flex justify-between items-center gap-2 mt-auto pt-3 border-t border-slate-100 dark:border-slate-700/60">
                              <span
                                className={`text-sm font-black tabular-nums ${
                                  canRedeem ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-500'
                                }`}
                              >
                                {reward.points_required.toLocaleString()} {tr('unitPoints', 'แต้ม', 'pts')}
                              </span>
                              <button
                                type="button"
                                onClick={() => setSelectedReward(reward)}
                                disabled={!canRedeem}
                                className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                                  canRedeem
                                    ? 'bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                                }`}
                              >
                                {canRedeem
                                  ? tr('redeemNowBtn', 'แลกรางวัล', 'Redeem')
                                  : tr('notEnoughPoints', 'แต้มไม่พอ', 'Low Points')}
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {rTotal > rLimit && (
                  <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 shrink-0">
                    <Pagination
                      currentPage={rPage}
                      totalPages={Math.ceil(rTotal / rLimit)}
                      onPageChange={setRPage}
                    />
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Leaderboard Summary */}
            <section
              aria-label={isTh ? 'อันดับของคุณและ 5 อันดับแรก' : 'Your Rank & Top 5'}
              className={mobileTab === 'overview' ? 'block' : 'hidden lg:block'}
            >
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-emerald-100 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
                <h2 className="text-lg font-black flex items-center gap-2 mb-4 text-slate-900 dark:text-white">
                  <Trophy className="text-amber-500 w-5 h-5" aria-hidden="true" />
                  <span>{tr('leaderboardBoard', 'ตารางอันดับรักษ์โลก', 'Eco Leaderboard')}</span>
                </h2>

                <div className="bg-gradient-to-br from-emerald-900 to-slate-900 rounded-2xl p-5 text-white mb-5 relative overflow-hidden shadow-md">
                  <Trophy
                    className="absolute -right-3 -bottom-3 w-28 h-28 opacity-10"
                    aria-hidden="true"
                  />
                  <p className="text-xs font-bold text-emerald-200 uppercase tracking-wider mb-1">
                    {tr('yourRank', 'อันดับของคุณ', 'YOUR RANK')}
                  </p>
                  <div className="flex items-end gap-2">
                    <p className="text-4xl font-black text-amber-300 tabular-nums">#{stats.rank}</p>
                    <span className="text-sm font-medium text-slate-300 mb-1 tabular-nums">
                      / {stats.totalMembers}
                    </span>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                      <Scale className="w-4 h-4 opacity-80" aria-hidden="true" />
                      {tr('totalWeight', 'น้ำหนักสะสม', 'Total Weight')}
                    </span>
                    <span className="text-sm font-black text-lime-300 tabular-nums">
                      {stats.totalKg.toLocaleString()} {tr('unitKg', 'กก.', 'kg')}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
                    {tr('top5', '5 อันดับแรก', 'TOP 5')}
                  </h3>
                  {topUsers.map((user, idx) => (
                    <div
                      key={user.id}
                      className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800"
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs text-white shrink-0 tabular-nums ${
                          idx === 0
                            ? 'bg-amber-500'
                            : idx === 1
                            ? 'bg-slate-500'
                            : idx === 2
                            ? 'bg-amber-700'
                            : 'bg-slate-700'
                        }`}
                      >
                        #{idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold truncate text-slate-900 dark:text-white">
                          {user.firstname} {user.lastname?.charAt(0)}.
                        </p>
                      </div>
                      <div className="text-right bg-white dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-200/70 dark:border-slate-700 shrink-0">
                        <p className="text-xs font-black text-emerald-700 dark:text-emerald-400 tabular-nums">
                          {user.total_weight.toLocaleString()}{' '}
                          <span className="text-[11px] text-slate-500 font-semibold">{tr('unitKg', 'กก.', 'kg')}</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <Link
                  href="/user/leaderboard"
                  className="w-full mt-5 min-h-[44px] py-2.5 px-4 bg-emerald-50 dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 hover:bg-emerald-100 dark:hover:bg-slate-700 text-emerald-800 dark:text-emerald-300 font-bold text-sm rounded-xl transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <span>{tr('seeAllRanks', 'ดูอันดับทั้งหมด', 'See All Ranks')}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </section>

            {/* Redemption History */}
            <section
              id="history-section"
              aria-label={isTh ? 'ประวัติการแลกของรางวัล' : 'Redemption History'}
              className={mobileTab === 'history' ? 'block' : 'hidden lg:block'}
            >
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-emerald-100 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
                <h2 className="text-lg font-black flex items-center gap-2 mb-4 text-slate-900 dark:text-white">
                  <History className="text-emerald-600 dark:text-emerald-400 w-5 h-5" aria-hidden="true" />
                  <span>{tr('history', 'ประวัติการแลกรางวัล', 'Redemption History')}</span>
                </h2>

                <div className="space-y-3 mb-4">
                  {history.length === 0 ? (
                    <p className="text-center py-8 text-sm font-semibold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                      {tr('noHistory', 'ยังไม่มีประวัติการแลกรางวัล', 'No history yet')}
                    </p>
                  ) : (
                    history.map((h) => (
                      <div
                        key={h.id}
                        className="flex justify-between items-center gap-3 p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {h.rewards?.name}
                          </p>
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                            {new Date(h.created_at).toLocaleDateString(isTh ? 'th-TH' : 'en-US')} •{' '}
                            {new Date(h.created_at).toLocaleTimeString(isTh ? 'th-TH' : 'en-US', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-black text-red-600 dark:text-red-400 mb-1 tabular-nums">
                            -{h.points_used}
                          </p>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                              h.status === 'completed' || h.status === 'approved'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300'
                                : h.status === 'cancelled' || h.status === 'rejected'
                                ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                                : 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                            }`}
                          >
                            {h.status === 'completed' || h.status === 'approved'
                              ? tr('received', 'รับแล้ว', 'Received')
                              : h.status === 'cancelled' || h.status === 'rejected'
                              ? tr('cancelled', 'ยกเลิก', 'Cancelled')
                              : tr('pendingStatus', 'รอดำเนินการ', 'Pending')}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {hTotal > hLimit && (
                  <div className="pt-2">
                    <Pagination
                      currentPage={hPage}
                      totalPages={Math.ceil(hTotal / hLimit)}
                      onPageChange={setHPage}
                    />
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Mobile Bottom Navigation (5 items) */}
      <MobileBottomNav items={userMobileNavItems} ariaLabel={isTh ? 'เมนูนำทางสมาชิกบนมือถือ' : 'Mobile Navigation'} />

      {/* Modal QR Code */}
      <AnimatePresence>
        {isQrOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={tr('qrTitle', 'คิวอาร์โค้ดสมาชิก', 'Member QR Code')}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
            >
              <div className="bg-gradient-to-r from-emerald-700 to-teal-600 p-5 text-white flex items-center justify-between">
                <div>
                  <h3 className="font-black text-lg flex items-center gap-2">
                    <QrCode className="w-5 h-5" aria-hidden="true" />
                    <span>{tr('qrTitle', 'คิวอาร์โค้ดสมาชิก', 'Member QR Code')}</span>
                  </h3>
                  <p className="text-emerald-100 text-xs mt-0.5 font-medium">
                    {tr('qrSubtitle', 'แสดงให้เจ้าหน้าที่สแกนเมื่อฝากขยะ', 'Show staff when depositing waste')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsQrOpen(false)}
                  aria-label={isTh ? 'ปิดหน้าต่างคิวอาร์โค้ด' : 'Close QR modal'}
                  className="min-w-[44px] min-h-[44px] bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="px-6 pt-5 pb-3 flex items-center gap-3 border-b border-slate-100 dark:border-slate-800">
                <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/50 overflow-hidden flex items-center justify-center shrink-0">
                  {currentUser?.profile_image && !currentUser.profile_image.includes('default.png') ? (
                    <img
                      src={currentUser.profile_image}
                      alt={currentUser.firstname}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserIcon className="w-6 h-6 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 dark:text-white truncate">
                    {currentUser?.firstname} {currentUser?.lastname}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    @{currentUser?.username}
                  </p>
                </div>
                <div className="ml-auto text-right shrink-0">
                  <p className="text-xs text-slate-500 font-bold">{tr('points', 'แต้ม', 'Points')}</p>
                  <p className="font-black text-amber-600 dark:text-amber-400 text-lg tabular-nums">
                    {currentUser?.points?.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="px-6 py-5 flex flex-col items-center">
                {qrLoading ? (
                  <div className="w-52 h-52 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center border-4 border-emerald-100 dark:border-slate-700">
                    <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : qrDataUrl ? (
                  <div className="p-3 border-4 border-emerald-100 dark:border-slate-700 rounded-2xl bg-white shadow-inner">
                    <img src={qrDataUrl} alt="QR Code" className="w-52 h-52 rounded-lg" />
                  </div>
                ) : (
                  <div className="w-52 h-52 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center border-4 border-slate-100 dark:border-slate-700">
                    <p className="text-slate-500 text-sm font-bold">
                      {isTh ? 'ไม่สามารถสร้าง QR ได้' : 'Could not generate QR'}
                    </p>
                  </div>
                )}
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium text-center mt-3 leading-relaxed whitespace-pre-line">
                  {tr('qrInstruction', 'ยื่น QR Code นี้ให้เจ้าหน้าที่สแกนเพื่อบันทึกการฝากขยะ', 'Present this QR Code to staff to record your deposit')}
                </p>
              </div>

              <div className="px-6 pb-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleRefreshQr}
                  disabled={qrLoading}
                  className="min-h-[44px] flex items-center justify-center gap-2 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-2xl font-bold text-sm hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${qrLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
                  <span>{tr('refresh', 'รีเฟรช', 'Refresh')}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  disabled={!qrDataUrl || qrLoading}
                  className="min-h-[44px] flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white rounded-2xl font-bold text-sm hover:bg-emerald-700 transition-colors shadow-md disabled:opacity-50 cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>{tr('saveImage', 'บันทึกรูป', 'Save Image')}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Edit Profile */}
      <AnimatePresence>
        {isEditProfileOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={tr('editProfile', 'แก้ไขโปรไฟล์', 'Edit Profile')}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md p-6 shadow-2xl relative border border-slate-200 dark:border-slate-800"
            >
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  {tr('editProfile', 'แก้ไขโปรไฟล์', 'Edit Profile')}
                </h3>
                <button
                  type="button"
                  onClick={handleCancelEditProfile}
                  aria-label={isTh ? 'ปิดหน้าต่างแก้ไขโปรไฟล์' : 'Close Edit Profile'}
                  className="min-w-[44px] min-h-[44px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="flex flex-col items-center justify-center mb-4">
                  <label className="relative w-24 h-24 rounded-full border-4 border-dashed border-emerald-300 cursor-pointer hover:border-emerald-500 transition-all overflow-hidden group">
                    {editFormData.profile_image && !editFormData.profile_image.includes('default.png') ? (
                      <img src={editFormData.profile_image} alt="Profile preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-800 text-slate-500 group-hover:text-emerald-600 transition-colors">
                        <Camera className="w-6 h-6 mb-1" aria-hidden="true" />
                        <span className="text-[10px] font-bold uppercase">{tr('upload', 'อัปโหลด', 'Upload')}</span>
                      </div>
                    )}
                    <input type="file" className="hidden" accept="image/*" onChange={handleProfileImageUpload} />
                    {uploadingProfile && (
                      <div className="absolute inset-0 bg-white/75 dark:bg-slate-900/75 flex items-center justify-center">
                        <div className="w-6 h-6 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                  </label>
                  <p className="text-xs font-semibold text-slate-500 mt-2">
                    {tr('clickToChangeProfile', 'คลิกเพื่อเปลี่ยนรูปโปรไฟล์', 'Click to change profile photo')}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 ml-1">
                      {tr('firstName', 'ชื่อ', 'First Name')}
                    </label>
                    <input
                      type="text"
                      value={editFormData.firstname}
                      onChange={(e) => setEditFormData({ ...editFormData, firstname: e.target.value })}
                      className="w-full min-h-[44px] px-3 py-2.5 text-sm font-semibold border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-emerald-600/30 text-slate-900 dark:text-white"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-600 dark:text-slate-300 ml-1">
                      {tr('lastName', 'นามสกุล', 'Last Name')}
                    </label>
                    <input
                      type="text"
                      value={editFormData.lastname}
                      onChange={(e) => setEditFormData({ ...editFormData, lastname: e.target.value })}
                      className="w-full min-h-[44px] px-3 py-2.5 text-sm font-semibold border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-emerald-600/30 text-slate-900 dark:text-white"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 ml-1">
                    {tr('phone', 'เบอร์โทรศัพท์', 'Phone')}
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" aria-hidden="true" />
                    <input
                      type="tel"
                      value={editFormData.phone}
                      onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                      className="w-full min-h-[44px] pl-9 pr-3 py-2.5 text-sm font-semibold border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-emerald-600/30 text-slate-900 dark:text-white"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={uploadingProfile}
                  className="w-full min-h-[48px] py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-md disabled:opacity-50 mt-2 cursor-pointer"
                >
                  {uploadingProfile ? '...' : tr('saveChanges', 'บันทึกการเปลี่ยนแปลง', 'Save Changes')}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Confirm Redeem */}
      <AnimatePresence>
        {selectedReward && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={tr('confirmRedeemTitle', 'ยืนยันการแลกรางวัล', 'Confirm Redemption')}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-sm p-6 sm:p-7 shadow-2xl text-center border border-slate-200 dark:border-slate-800"
            >
              <div className="w-20 h-20 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-5 border border-emerald-200 dark:border-emerald-800">
                <Gift className="w-10 h-10" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-black mb-2 text-slate-900 dark:text-white">
                {tr('confirmRedeemTitle', 'ยืนยันการแลกรางวัล', 'Confirm Redemption')}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 font-medium mb-6">
                {tr('youWillUse', 'คุณต้องการใช้', 'You will use')}{' '}
                <strong className="text-red-600 dark:text-red-400 tabular-nums">
                  {selectedReward.points_required.toLocaleString()} {tr('unitPoints', 'แต้ม', 'pts')}
                </strong>
                <br />
                {tr('toRedeem', 'เพื่อแลกรับ', 'to redeem')}{' '}
                <span className="font-bold text-slate-900 dark:text-white">"{selectedReward.name}"</span>{' '}
                {tr('yesOrNo', 'ใช่หรือไม่?', '?')}
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={isRedeeming}
                  onClick={() => setSelectedReward(null)}
                  className="flex-1 min-h-[44px] py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                >
                  {tr('cancel', 'ยกเลิก', 'Cancel')}
                </button>
                <button
                  type="button"
                  disabled={isRedeeming}
                  onClick={confirmRedeem}
                  className="flex-1 min-h-[44px] py-2.5 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {isRedeeming ? '...' : tr('confirmRedeemBtn', 'ยืนยันแลก', 'Confirm')}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Chat Modal / Drawer */}
      <div className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-40 flex flex-col items-end">
        <AnimatePresence>
          {isChatOpen && (
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={tr('contactAdmin', 'ติดต่อเจ้าหน้าที่', 'Contact Admin')}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="w-[calc(100vw-2rem)] sm:w-[350px] h-[440px] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 mb-3 flex flex-col overflow-hidden"
            >
              <div className="bg-emerald-600 p-4 flex items-center justify-between text-white shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <MessageCircle className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm">{tr('contactAdmin', 'ติดต่อเจ้าหน้าที่', 'Contact Admin')}</h4>
                    <p className="text-[11px] text-emerald-100 font-medium">
                      {tr('askOrReport', 'สอบถามหรือแจ้งปัญหาการใช้งาน', 'Ask or report an issue')}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsChatOpen(false)}
                  aria-label={isTh ? 'ปิดหน้าต่างแชท' : 'Close chat'}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-white/20 rounded-full transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50 dark:bg-slate-950/40">
                {chatMessages.length === 0 ? (
                  <p className="text-center text-xs font-semibold text-slate-500 dark:text-slate-400 mt-10 bg-white dark:bg-slate-800 p-4 rounded-2xl mx-2 border border-slate-200 dark:border-slate-700 whitespace-pre-line">
                    {tr('noMessages', 'ยังไม่มีข้อความ เริ่มพูดคุยกับเจ้าหน้าที่ได้เลยครับ', 'No messages yet')}
                  </p>
                ) : (
                  chatMessages.map((msg, idx) => {
                    const isMe = msg.sender_type === 'user';
                    return (
                      <div key={idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                        <div
                          className={`max-w-[82%] p-3 rounded-2xl text-sm font-medium break-words whitespace-pre-wrap ${
                            isMe
                              ? 'bg-emerald-600 text-white rounded-tr-sm shadow-xs'
                              : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-tl-sm border border-slate-200 dark:border-slate-700 shadow-xs'
                          }`}
                        >
                          {msg.message}
                        </div>
                        <span className="text-[10px] font-semibold text-slate-400 mt-1 px-1 tabular-nums">
                          {new Date(msg.created_at).toLocaleTimeString(isTh ? 'th-TH' : 'en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={chatEndRef} />
              </div>

              <div className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                <form onSubmit={handleSendMessage} className="flex gap-2 items-center">
                  <input
                    type="text"
                    aria-label={isTh ? 'พิมพ์ข้อความ' : 'Type message'}
                    value={newChatMessage}
                    onChange={(e) => setNewChatMessage(e.target.value)}
                    placeholder={tr('typeHere', 'พิมพ์ข้อความที่นี่...', 'Type a message...')}
                    className="flex-1 min-h-[44px] bg-slate-100 dark:bg-slate-800 rounded-full px-4 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-emerald-600/30 text-slate-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    disabled={!newChatMessage.trim()}
                    aria-label={isTh ? 'ส่งข้อความ' : 'Send message'}
                    className="min-w-[44px] min-h-[44px] bg-emerald-600 text-white rounded-full flex items-center justify-center hover:bg-emerald-700 transition-colors disabled:opacity-50 shadow-sm cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Desktop Floating Chat Button */}
        {!isChatOpen && (
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleOpenChat}
            aria-label={tr('contactAdmin', 'ติดต่อเจ้าหน้าที่', 'Contact Admin')}
            className="hidden lg:flex w-14 h-14 bg-emerald-600 text-white rounded-full shadow-xl items-center justify-center relative border-2 border-white dark:border-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <WoodenPixelIcon name="chat" pxSize={1.5} />
            {unreadAdminMessages > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1 bg-red-600 rounded-full flex items-center justify-center text-xs font-black border-2 border-white dark:border-slate-800 tabular-nums">
                {unreadAdminMessages > 9 ? '9+' : unreadAdminMessages}
              </span>
            )}
          </motion.button>
        )}
      </div>
    </div>
  );
}
