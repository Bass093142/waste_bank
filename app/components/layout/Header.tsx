"use client";
import { Bell, User, PanelLeft, Menu } from 'lucide-react';
import Link from 'next/link';

interface HeaderProps {
  title: string;
  userName?: string;
  userPoints?: number;
  unreadMessages?: number;
  onToggleSidebar?: () => void;
  onOpenMobileMenu?: () => void;
}

export function Header({
  title,
  userName,
  userPoints,
  unreadMessages,
  onToggleSidebar,
  onOpenMobileMenu,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-card/90 backdrop-blur-xl border-b border-border px-3 sm:px-6 flex items-center justify-between gap-2 shrink-0">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="เปิดเมนูนำทาง"
            className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-accent rounded-xl transition-colors text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        )}

        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="ย่อหรือขยายแถบเมนู"
            className="hidden lg:flex min-w-[44px] min-h-[44px] items-center justify-center hover:bg-accent rounded-xl transition-colors text-muted-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <PanelLeft className="w-5 h-5" aria-hidden="true" />
          </button>
        )}

        <h2 className="text-base sm:text-xl font-bold truncate text-foreground">{title}</h2>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {userPoints !== undefined && (
          <div className="px-3 py-1.5 bg-emerald-600/10 text-emerald-700 dark:text-emerald-300 rounded-xl tabular-nums text-sm">
            <span className="font-bold">{userPoints.toLocaleString()}</span>
            <span className="ml-1 text-xs">คะแนน</span>
          </div>
        )}

        <Link
          href="/admin/chat"
          aria-label={
            unreadMessages && unreadMessages > 0
              ? `ข้อความที่ยังไม่อ่าน ${unreadMessages} รายการ`
              : 'กล่องข้อความ'
          }
          className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-accent rounded-xl transition-colors relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          <Bell className="w-5 h-5" aria-hidden="true" />
          {unreadMessages !== undefined && unreadMessages > 0 && (
            <span className="absolute top-1 right-1 min-w-[18px] h-[18px] bg-red-600 text-white text-[10px] font-black flex items-center justify-center rounded-full px-1 border-2 border-card tabular-nums">
              {unreadMessages > 99 ? '99+' : unreadMessages}
            </span>
          )}
        </Link>

        <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-border">
          <div className="w-9 h-9 bg-emerald-600 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-white" aria-hidden="true" />
          </div>
          {userName && <span className="text-sm font-semibold">{userName}</span>}
        </div>
      </div>
    </header>
  );
}
