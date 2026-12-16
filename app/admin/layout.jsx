"use client";
import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Sidebar } from '@/app/components/layout/Sidebar';
import { Header } from '@/app/components/layout/Header';
import { MobileBottomNav } from '@/app/components/layout/MobileBottomNav';
import { supabase } from '@/lib/supabase';
import {
  LayoutDashboard,
  Wallet,
  Users,
  MessageCircle,
  Menu,
} from 'lucide-react';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [unreadTotal, setUnreadTotal] = useState(0);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [currentRole, setCurrentRole] = useState('admin');
  const [currentUserName, setCurrentUserName] = useState('Administrator');

  useEffect(() => {
    const checkAuth = () => {
      const userDataStr = localStorage.getItem('waste_bank_user');
      if (!userDataStr) {
        router.push('/');
        return;
      }

      try {
        const user = JSON.parse(userDataStr);
        if (!['admin', 'staff'].includes(user.role)) {
          router.push('/user');
          return;
        }
        setCurrentRole(user.role);
        const fullName = `${user.firstname || ''} ${user.lastname || ''}`.trim();
        if (fullName) setCurrentUserName(fullName);
        setIsAuthorized(true);
      } catch (error) {
        localStorage.removeItem('waste_bank_user');
        router.push('/');
      }
    };

    checkAuth();
  }, [router]);

  const fetchUnreadCount = async () => {
    const { count } = await supabase
      .from('chat_messages')
      .select('*', { count: 'exact', head: true })
      .eq('sender_type', 'user')
      .eq('is_read', false);
    setUnreadTotal(count || 0);
  };

  useEffect(() => {
    if (isAuthorized) {
      fetchUnreadCount();
    }
  }, [pathname, isAuthorized]);

  const getPageTitle = () => {
    if (pathname.includes('/users')) return 'จัดการข้อมูลผู้ใช้งาน';
    if (pathname.includes('/waste-types')) return 'ประเภทขยะรีไซเคิล';
    if (pathname.includes('/rewards')) return 'จัดการของรางวัล';
    if (pathname.includes('/withdraw')) return 'ถอนเงินสมาชิก';
    if (pathname.includes('/finance')) return 'จัดการการเงินและกองทุน';
    if (pathname.includes('/reports')) return 'สถิติและการส่งออกข้อมูล';
    if (pathname.includes('/chat')) return 'ระบบข้อความ (Chat)';
    if (pathname.includes('/settings')) return 'ตั้งค่าระบบ';
    return 'ภาพรวมระบบ (Dashboard)';
  };

  const adminMobileNavItems = [
    {
      id: 'overview',
      label: 'ภาพรวม',
      icon: LayoutDashboard,
      href: '/admin',
      active: pathname === '/admin',
    },
    {
      id: 'withdraw',
      label: 'ถอนเงิน',
      icon: Wallet,
      href: '/admin/withdraw',
      active: pathname.startsWith('/admin/withdraw'),
    },
    {
      id: 'users',
      label: 'สมาชิก',
      icon: Users,
      href: '/admin/users',
      active: pathname.startsWith('/admin/users'),
    },
    {
      id: 'chat',
      label: 'แชท',
      icon: MessageCircle,
      href: '/admin/chat',
      active: pathname.startsWith('/admin/chat'),
      badge: unreadTotal > 0 ? unreadTotal : null,
    },
    {
      id: 'more',
      label: 'เมนูอื่น',
      icon: Menu,
      onClick: () => setIsMobileMenuOpen(true),
      active:
        pathname.startsWith('/admin/waste-types') ||
        pathname.startsWith('/admin/finance') ||
        pathname.startsWith('/admin/reports') ||
        pathname.startsWith('/admin/rewards') ||
        pathname.startsWith('/admin/settings'),
    },
  ];

  if (!isAuthorized) {
    return (
      <div className="flex min-h-dvh w-full items-center justify-center bg-background">
        <div className="animate-pulse font-bold text-muted-foreground">กำลังตรวจสอบสิทธิ์...</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh w-full bg-background font-sans overflow-x-hidden">
      <Sidebar
        userRole={currentRole}
        isCollapsed={isCollapsed}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex flex-col flex-1 min-w-0 relative">
        <Header
          title={getPageTitle()}
          userName={currentUserName}
          unreadMessages={unreadTotal}
          onToggleSidebar={() => setIsCollapsed(!isCollapsed)}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        />

        <main className="flex-1 overflow-y-auto bg-muted/30 p-4 md:p-6 lg:p-8 pb-24 lg:pb-8">
          {children}
        </main>
      </div>

      <MobileBottomNav items={adminMobileNavItems} ariaLabel="เมนูนำทางผู้ดูแลระบบบนมือถือ" />
    </div>
  );
}
