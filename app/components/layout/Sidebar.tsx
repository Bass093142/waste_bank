"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useTheme } from 'next-themes';
import { useLanguage } from '@/app/contexts/LanguageContext';
import { PixelG2VLogo } from '@/app/components/pixel/PixelG2VLogo';
import { WoodenPixelIcon, WoodenIconName } from '@/app/components/pixel/WoodenPixelIcons';
import {
  LayoutDashboard,
  Users,
  Trash2,
  DollarSign,
  Wallet,
  Gift,
  Settings,
  Trophy,
  Home,
  History,
  ShoppingBag,
  LogOut,
  Leaf,
  BarChart3,
  MessageCircle,
  Sun,
  Moon,
  Languages,
  X,
  TreePine,
  Sparkles,
} from 'lucide-react';

interface SidebarProps {
  userRole: 'admin' | 'staff' | 'user';
  isCollapsed: boolean;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

interface MenuItem {
  icon: any;
  pixelIcon?: WoodenIconName;
  label: string;
  path: string;
  badge?: number | null;
}

export function Sidebar({
  userRole,
  isCollapsed,
  isMobileOpen = false,
  onCloseMobile,
}: SidebarProps) {
  const pathname = usePathname();
  const [unreadTotal, setUnreadTotal] = useState<number>(0);

  const { theme, setTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (userRole === 'admin' || userRole === 'staff') {
      const fetchUnreadCount = async () => {
        const { count } = await supabase
          .from('chat_messages')
          .select('*', { count: 'exact', head: true })
          .eq('sender_type', 'user')
          .eq('is_read', false);
        setUnreadTotal(count || 0);
      };
      fetchUnreadCount();
    }
  }, [userRole, pathname]);

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!isMobileOpen || !onCloseMobile) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  const isStaffOrAdmin = userRole === 'admin' || userRole === 'staff';

  const adminMenuItems: MenuItem[] = [
    { icon: LayoutDashboard, pixelIcon: 'dashboard', label: t('overview'), path: '/admin' },
    { icon: Users, pixelIcon: 'users', label: t('manageUsers'), path: '/admin/users' },
    { icon: Trash2, pixelIcon: 'trash', label: t('wasteTypes'), path: '/admin/waste-types' },
    { icon: DollarSign, pixelIcon: 'coin', label: t('finance'), path: '/admin/finance' },
    { icon: Wallet, pixelIcon: 'orders', label: lang === 'th' ? 'ถอนเงินสมาชิก' : 'Withdrawals', path: '/admin/withdraw' },
    { icon: BarChart3, pixelIcon: 'analytics', label: t('reports'), path: '/admin/reports' },
    {
      icon: MessageCircle,
      pixelIcon: 'chat',
      label: t('messages'),
      path: '/admin/chat',
      badge: unreadTotal > 0 ? unreadTotal : null,
    },
    { icon: Gift, pixelIcon: 'gift', label: t('rewards'), path: '/admin/rewards' },
    { icon: TreePine, pixelIcon: 'tree', label: lang === 'th' ? 'เควสโลก & ต้นไม้' : 'World Quest', path: '/admin/quest' },
    { icon: Settings, pixelIcon: 'settings', label: t('settings'), path: '/admin/settings' },
  ];

  const userMenuItems: MenuItem[] = [
    { icon: Home, pixelIcon: 'home', label: t('home'), path: '/user' },
    { icon: Sparkles, pixelIcon: 'sparkles', label: lang === 'th' ? 'สไลม์ & เควสโลก' : 'Slime & Quest', path: '/user?tab=quest' },
    { icon: Trophy, pixelIcon: 'trophy', label: t('leaderboard'), path: '/user/leaderboard' },
    { icon: ShoppingBag, pixelIcon: 'gift', label: t('redeem'), path: '/user?tab=rewards' },
    { icon: History, pixelIcon: 'clock', label: t('history'), path: '/user?tab=history' },
  ];

  const menuItems = isStaffOrAdmin ? adminMenuItems : userMenuItems;
  const isActive = (path: string) =>
    path === '/admin' || path === '/user'
      ? pathname === path
      : pathname?.startsWith(path.split('?')[0]);

  const renderSidebarContent = (mobileMode: boolean) => {
    const collapsed = mobileMode ? false : isCollapsed;
    return (
      <div
        className={`${
          collapsed ? 'w-20' : 'w-64'
        } h-full bg-sidebar text-sidebar-foreground flex flex-col shrink-0 transition-all duration-300 ease-in-out motion-reduce:transition-none border-r border-sidebar-border`}
      >
        <div className="px-4 py-3 border-b border-sidebar-border overflow-hidden shrink-0 flex items-center justify-between gap-2">
          <Link
            href={isStaffOrAdmin ? '/admin' : '/user'}
            onClick={() => mobileMode && onCloseMobile?.()}
            className="flex items-center gap-3 min-h-[44px] rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <PixelG2VLogo size={38} />
            {!collapsed && (
              <div className="whitespace-nowrap">
                <h1 className="font-bold text-base text-slate-900 dark:text-white leading-tight">
                  {t('wasteBank')}
                </h1>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {isStaffOrAdmin ? t('adminSys') : t('userSys')}
                </p>
              </div>
            )}
          </Link>

          {mobileMode && onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label={lang === 'th' ? 'ปิดเมนู' : 'Close menu'}
              className="min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>

        <nav
          aria-label={lang === 'th' ? (isStaffOrAdmin ? 'เมนูผู้ดูแลระบบ' : 'เมนูสมาชิก') : (isStaffOrAdmin ? 'Admin Menu' : 'Member Menu')}
          className="flex-1 px-2.5 py-2 space-y-0.5 overflow-y-auto lg:overflow-visible overflow-x-hidden [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => mobileMode && onCloseMobile?.()}
                title={collapsed ? item.label : ''}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 px-3 min-h-[36px] py-1.5 rounded-xl transition-colors relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm font-bold'
                    : 'hover:bg-emerald-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium'
                }`}
              >
                {item.pixelIcon ? <WoodenPixelIcon name={item.pixelIcon} pxSize={1.25} /> : <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />}
                {!collapsed && <span className="whitespace-nowrap text-[13px] leading-tight">{item.label}</span>}

                {item.badge && (
                  <span
                    className={`${
                      collapsed ? 'absolute top-1.5 right-1.5 px-1' : 'ml-auto px-2'
                    } bg-red-600 text-white text-[10px] font-black py-0.5 rounded-full shadow-sm tabular-nums`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="px-2.5 py-2 border-t border-sidebar-border overflow-hidden space-y-0.5 shrink-0">
          {mounted && (
            <button
              type="button"
              onClick={toggleLang}
              className="w-full flex items-center gap-3 px-3 min-h-[36px] py-1.5 rounded-xl hover:bg-emerald-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors font-semibold text-[13px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              title="Switch Language"
            >
              <WoodenPixelIcon name="book" pxSize={1.25} />
              {!collapsed && (
                <span className="whitespace-nowrap">{lang === 'th' ? 'English' : 'ภาษาไทย'}</span>
              )}
            </button>
          )}

          {mounted && (
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="w-full flex items-center gap-3 px-3 min-h-[36px] py-1.5 rounded-xl hover:bg-emerald-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors font-semibold text-[13px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              title="Toggle Theme"
            >
              {theme === 'dark' ? (
                <WoodenPixelIcon name="lantern" pxSize={1.25} />
              ) : (
                <WoodenPixelIcon name="moon" pxSize={1.25} />
              )}
              {!collapsed && (
                <span className="whitespace-nowrap">
                  {theme === 'dark' ? t('lightMode') : t('darkMode')}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              localStorage.removeItem('waste_bank_user');
              window.location.href = '/';
            }}
            className="w-full flex items-center gap-3 px-3 min-h-[36px] py-1.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 text-red-600 dark:text-red-400 transition-colors font-bold text-[13px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            title="Logout"
          >
            <WoodenPixelIcon name="power" pxSize={1.25} />
            {!collapsed && <span className="whitespace-nowrap">{t('logout')}</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      {/* Desktop Sidebar (Fixed in place, immune to parent overflow) */}
      <div
        className={`hidden lg:block shrink-0 transition-all duration-300 ease-in-out motion-reduce:transition-none ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
        aria-hidden="true"
      />
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 h-screen">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Slide-over Drawer */}
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="เมนูนำทาง">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full max-w-[82vw] shadow-2xl">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
