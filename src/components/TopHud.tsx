import React from 'react';
import { Shirt, Volume2, VolumeX } from 'lucide-react';
import { OutfitId } from '../types/game';

interface TopHudProps {
  level: number;
  xp: number;
  xpToNext: number;
  coins: number;
  outfit: OutfitId;
  muted: boolean;
  onOpenWardrobe: () => void;
  onToggleMute: () => void;
}

export const TopHud: React.FC<TopHudProps> = ({
  level,
  xp,
  xpToNext,
  coins,
  outfit,
  muted,
  onOpenWardrobe,
  onToggleMute,
}) => {
  const radius = 21;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(1, xp / xpToNext));
  const strokeDashoffset = circumference * (1 - pct);

  return (
    <header className="relative z-40 w-full px-3 sm:px-5 pt-2.5 pb-1.5 flex items-center justify-between gap-2 pointer-events-none">
      {/* Top-Left: Circular Level Badge with Animated XP Ring */}
      <div className="pointer-events-auto flex items-center gap-2">
        <div
          className="relative w-13 h-13 flex items-center justify-center rounded-full bg-white/95 shadow-[0_4px_14px_rgba(15,23,42,0.18)]"
          title={`Level ${level} (${xp}/${xpToNext} XP)`}
        >
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 52 52">
            <circle
              cx="26"
              cy="26"
              r={radius}
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="5"
            />
            <circle
              cx="26"
              cy="26"
              r={radius}
              fill="none"
              stroke="#22C55E"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500 ease-out"
            />
          </svg>
          <div className="relative z-10 flex flex-col items-center leading-none">
            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">LVL</span>
            <span className="font-display text-lg font-bold text-slate-900 tabular-nums">{level}</span>
          </div>
        </div>
      </div>

      {/* Top-Center: Gold Coin Counter Pill */}
      <div className="pointer-events-auto">
        <div className="glossy-pill flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 border-2 border-amber-100">
          <span
            className="w-6 h-6 rounded-full bg-gradient-to-b from-yellow-200 to-amber-500 border-2 border-amber-700/40 flex items-center justify-center font-display font-bold text-xs text-amber-950 shadow-inner"
            aria-hidden="true"
          >
            $
          </span>
          <span className="font-display text-lg font-bold text-amber-950 tabular-nums tracking-tight">
            {coins.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Top-Right: Wardrobe Button + Sound Toggle */}
      <div className="pointer-events-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
          className="glossy-btn w-11 h-11 rounded-full bg-white/95 border-2 border-white flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-transform cursor-pointer"
        >
          {muted ? <VolumeX className="w-5 h-5 text-rose-500" /> : <Volume2 className="w-5 h-5 text-sky-600" />}
        </button>

        <button
          type="button"
          onClick={onOpenWardrobe}
          aria-label="Open hat and outfit wardrobe"
          className={`glossy-btn min-w-[48px] h-11 px-3 rounded-full border-2 border-white flex items-center gap-1.5 font-display text-sm font-bold transition-transform cursor-pointer ${
            outfit !== 'none'
              ? 'bg-gradient-to-b from-fuchsia-400 to-purple-600 text-white'
              : 'bg-gradient-to-b from-sky-400 to-blue-600 text-white'
          }`}
        >
          <Shirt className="w-5 h-5 shrink-0" />
          <span className="hidden sm:inline whitespace-nowrap">Outfits</span>
        </button>
      </div>
    </header>
  );
};
