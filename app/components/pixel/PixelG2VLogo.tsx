'use client';

import React from 'react';

interface PixelG2VLogoProps {
  size?: number;
  showLabel?: boolean;
  subtitle?: string;
  className?: string;
}

/**
 * Pixel-art G2V logo with subtle floating & sparkle animation.
 */
export function PixelG2VLogo({
  size = 38,
  showLabel = false,
  subtitle,
  className = '',
}: PixelG2VLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div
        className="relative inline-flex items-center justify-center shrink-0"
        style={{
          width: size,
          height: size,
          animation: 'g2vLogoFloat 3.4s ease-in-out infinite',
        }}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          shapeRendering="crispEdges"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="G2V Pixel Logo"
          className="drop-shadow-[0_2px_4px_rgba(16,185,129,0.45)]"
        >
          {/* Outer pixel border */}
          <rect x="4" y="2" width="16" height="1" fill="#064e3b" />
          <rect x="2" y="3" width="2" height="1" fill="#064e3b" />
          <rect x="20" y="3" width="2" height="1" fill="#064e3b" />
          <rect x="1" y="4" width="1" height="15" fill="#064e3b" />
          <rect x="22" y="4" width="1" height="15" fill="#064e3b" />
          <rect x="2" y="19" width="2" height="1" fill="#064e3b" />
          <rect x="20" y="19" width="2" height="1" fill="#064e3b" />
          <rect x="4" y="20" width="16" height="2" fill="#064e3b" />

          {/* Gold inner rim */}
          <rect x="4" y="3" width="16" height="1" fill="#facc15" />
          <rect x="2" y="4" width="2" height="1" fill="#fde047" />
          <rect x="20" y="4" width="2" height="1" fill="#eab308" />
          <rect x="2" y="5" width="1" height="14" fill="#facc15" />
          <rect x="21" y="5" width="1" height="14" fill="#ca8a04" />
          <rect x="3" y="19" width="18" height="1" fill="#ca8a04" />

          {/* Emerald body background */}
          <rect x="3" y="4" width="18" height="15" fill="#059669" />
          <rect x="4" y="4" width="16" height="5" fill="#10b981" />
          <rect x="3" y="15" width="18" height="4" fill="#047857" />

          {/* Top pixel sprout leaf */}
          <rect x="11" y="0" width="3" height="1" fill="#86efac" />
          <rect x="10" y="1" width="4" height="1" fill="#4ade80" />
          <rect x="14" y="1" width="2" height="1" fill="#22c55e" />
          <rect x="11" y="2" width="2" height="2" fill="#16a34a" />

          {/* Pixel letter "G" (x=4..8, y=8..15) */}
          <rect x="5" y="8" width="3" height="1" fill="#fef08a" />
          <rect x="4" y="9" width="1" height="5" fill="#ffffff" />
          <rect x="8" y="9" width="1" height="1" fill="#ffffff" />
          <rect x="6" y="11" width="3" height="1" fill="#ffffff" />
          <rect x="8" y="12" width="1" height="2" fill="#ffffff" />
          <rect x="5" y="14" width="3" height="1" fill="#fef08a" />

          {/* Pixel "2" (x=10..13, y=8..15) */}
          <rect x="10" y="8" width="3" height="1" fill="#ffffff" />
          <rect x="13" y="9" width="1" height="2" fill="#ffffff" />
          <rect x="11" y="11" width="2" height="1" fill="#fef08a" />
          <rect x="10" y="12" width="1" height="2" fill="#ffffff" />
          <rect x="10" y="14" width="4" height="1" fill="#ffffff" />

          {/* Pixel "V" (x=15..19, y=8..15) */}
          <rect x="15" y="8" width="1" height="4" fill="#ffffff" />
          <rect x="19" y="8" width="1" height="4" fill="#ffffff" />
          <rect x="16" y="12" width="1" height="2" fill="#ffffff" />
          <rect x="18" y="12" width="1" height="2" fill="#ffffff" />
          <rect x="17" y="14" width="1" height="1" fill="#fef08a" />

          {/* Twinkling pixel sparkles */}
          <rect
            x="4"
            y="5"
            width="1"
            height="1"
            fill="#fef08a"
            style={{ animation: 'g2vSparkle 2.2s ease-in-out infinite' }}
          />
          <rect
            x="19"
            y="5"
            width="1"
            height="1"
            fill="#bbf7d0"
            style={{ animation: 'g2vSparkle 2.2s ease-in-out 0.9s infinite' }}
          />
          <rect
            x="12"
            y="17"
            width="1"
            height="1"
            fill="#fde047"
            style={{ animation: 'g2vSparkle 2.2s ease-in-out 1.5s infinite' }}
          />
        </svg>
      </div>

      {showLabel && (
        <div className="flex flex-col leading-none">
          <span className="font-black tracking-tight text-lg bg-gradient-to-r from-emerald-500 via-teal-400 to-lime-400 bg-clip-text text-transparent">
            G2V
          </span>
          {subtitle && (
            <span className="text-[10px] font-semibold tracking-wide text-slate-500 dark:text-slate-400 mt-0.5">
              {subtitle}
            </span>
          )}
        </div>
      )}

      <style jsx>{`
        @keyframes g2vLogoFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-2.5px);
          }
        }
        @keyframes g2vSparkle {
          0%, 100% {
            opacity: 0.25;
            transform: scale(0.9);
          }
          50% {
            opacity: 1;
            transform: scale(1.15);
          }
        }
      `}</style>
    </div>
  );
}
