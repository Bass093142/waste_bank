"use client";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  itemsPerPage,
  totalItems,
}) {
  if (totalPages <= 1) return null;

  const hasRangeInfo =
    typeof itemsPerPage === 'number' &&
    typeof totalItems === 'number' &&
    totalItems > 0;

  const startItem = hasRangeInfo ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const endItem = hasRangeInfo ? Math.min(currentPage * itemsPerPage, totalItems) : 0;

  const btnClass =
    'min-w-[44px] min-h-[44px] flex items-center justify-center border border-border rounded-xl bg-background text-foreground disabled:opacity-40 disabled:cursor-not-allowed hover:bg-accent transition-colors cursor-pointer touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600';

  return (
    <nav
      aria-label="การแบ่งหน้า"
      className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 sm:px-6 py-4 border-t border-border bg-card"
    >
      {hasRangeInfo && (
        <p className="text-xs sm:text-sm text-muted-foreground font-medium text-center sm:text-left whitespace-nowrap tabular-nums">
          แสดง {startItem.toLocaleString()}–{endItem.toLocaleString()} จากทั้งหมด{' '}
          {totalItems.toLocaleString()} รายการ
        </p>
      )}

      <div className="flex items-center justify-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          aria-label="หน้าแรก"
          title="หน้าแรก"
          className={btnClass}
        >
          <ChevronsLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          aria-label="หน้าก่อนหน้า"
          title="หน้าก่อนหน้า"
          className={btnClass}
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="min-h-[44px] flex items-center px-3.5 font-bold text-xs sm:text-sm text-foreground bg-accent/60 rounded-xl whitespace-nowrap tabular-nums">
          หน้า {currentPage} / {totalPages}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          aria-label="หน้าถัดไป"
          title="หน้าถัดไป"
          className={btnClass}
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          aria-label="หน้าสุดท้าย"
          title="หน้าสุดท้าย"
          className={btnClass}
        >
          <ChevronsRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
