"use client";

import Link from 'next/link';
import { LucideIcon } from 'lucide-react';
import { WoodenPixelIcon, WoodenIconName } from '@/app/components/pixel/WoodenPixelIcons';

export interface BottomNavItem {
  id: string;
  label: string;
  icon?: LucideIcon;
  pixelIcon?: WoodenIconName;
  href?: string;
  onClick?: () => void;
  active?: boolean;
  badge?: number | null;
  highlight?: boolean;
}

interface MobileBottomNavProps {
  items: BottomNavItem[];
  ariaLabel?: string;
}

export function MobileBottomNav({
  items,
  ariaLabel = 'เมนูนำทางหลักบนมือถือ',
}: MobileBottomNavProps) {
  const visibleItems = items.slice(0, 5);

  return (
    <nav
      aria-label={ariaLabel}
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-emerald-200/80 dark:border-slate-800 shadow-[0_-8px_30px_rgba(6,78,59,0.08)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-lg mx-auto grid grid-cols-5 items-center gap-1 px-2 py-1.5">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = Boolean(item.active);

          const innerContent = (
            <>
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-7 h-0.5 rounded-full bg-emerald-600 dark:bg-emerald-400"
                />
              )}

              <div
                className={`relative flex items-center justify-center w-9 h-9 rounded-xl transition-colors ${
                  item.highlight
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                    : isActive
                    ? 'bg-emerald-600/12 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {item.pixelIcon ? (
                  <WoodenPixelIcon name={item.pixelIcon} pxSize={1.35} />
                ) : Icon ? (
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                ) : null}
                {typeof item.badge === 'number' && item.badge > 0 && (
                  <span className="absolute -top-1 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-black flex items-center justify-center border-2 border-white dark:border-slate-900 tabular-nums">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>

              <span
                className={`text-[11px] leading-tight truncate max-w-full mt-0.5 ${
                  isActive
                    ? 'font-extrabold text-emerald-700 dark:text-emerald-300'
                    : item.highlight
                    ? 'font-bold text-emerald-700 dark:text-emerald-300'
                    : 'font-semibold text-slate-600 dark:text-slate-400'
                }`}
              >
                {item.label}
              </span>
            </>
          );

          const baseClass =
            'relative flex flex-col items-center justify-center min-h-[50px] min-w-[44px] px-1 py-1 rounded-xl transition-colors cursor-pointer touch-manipulation select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 dark:focus-visible:ring-emerald-400 hover:bg-emerald-50/80 dark:hover:bg-slate-800/70';

          if (item.href) {
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={baseClass}
              >
                {innerContent}
              </Link>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-pressed={isActive}
              className={baseClass}
            >
              {innerContent}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
