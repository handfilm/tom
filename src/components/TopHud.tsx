import React from 'react';
import { Shirt, ShoppingBag, Volume2, VolumeX } from 'lucide-react';

interface TopHudProps {
  level: number;
  xp: number;
  xpToNext: number;
  coins: number;
  muted: boolean;
  onOpenWardrobe: () => void;
  onToggleMute: () => void;
}

export const TopHud: React.FC<TopHudProps> = ({
  level,
  xp,
  xpToNext,
  coins,
  muted,
  onOpenWardrobe,
  onToggleMute,
}) => {
  const radius = 25;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(1, xp / xpToNext));
  const strokeDashoffset = circumference * (1 - pct);

  return (
    <header className="relative z-30 w-full px-3 sm:px-5 pt-2.5 pb-1 flex items-center justify-between gap-2 pointer-events-none">
      {/* Top-Left: Large Glossy Purple Circular Level Badge wrapped in Lime-Green XP Ring */}
      <div className="pointer-events-auto">
        <div
          className="relative w-15 h-15 flex items-center justify-center rounded-full bg-slate-900/70 shadow-xl"
          title={`Level ${level} (${xp}/${xpToNext} XP)`}
        >
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 60 60">
            <circle
              cx="30"
              cy="30"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="6"
            />
            <circle
              cx="30"
              cy="30"
              r={radius}
              fill="none"
              stroke="#84CC16"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-500 ease-out"
            />
          </svg>
          <div className="glossy-pill relative z-10 w-11 h-11 rounded-full bg-gradient-to-b from-purple-500 to-indigo-700 border-2 border-purple-200 flex flex-col items-center justify-center leading-none text-white">
            <span className="text-[8px] font-bold uppercase tracking-wider text-purple-100">
              Level
            </span>
            <span className="font-display text-lg font-bold tabular-nums">{level}</span>
          </div>
        </div>
      </div>

      {/* Top-Center: Dark Translucent Coin Balance Pill with 3D Gold Paw-Print Coin */}
      <div className="pointer-events-auto">
        <div className="glossy-pill flex items-center gap-2.5 pl-2 pr-4 py-1.5 rounded-full bg-slate-950/75 border-2 border-white/25">
          {/* Shiny 3D Gold Paw-Print Coin */}
          <div className="w-8 h-8 rounded-full bg-gradient-to-b from-yellow-200 via-amber-400 to-amber-600 border-2 border-yellow-100 flex items-center justify-center shadow-md shrink-0">
            <svg viewBox="0 0 24 24" className="w-4.5 h-4.5 fill-amber-950">
              <circle cx="8" cy="8.5" r="1.8" />
              <circle cx="12" cy="7" r="1.8" />
              <circle cx="16" cy="8.5" r="1.8" />
              <path d="M12 10.5c-2.6 0-4.5 2-4.5 4.2 0 1.6 1.2 2.8 2.8 2.8.8 0 1.2-.3 1.7-.3s.9.3 1.7.3c1.6 0 2.8-1.2 2.8-2.8 0-2.2-1.9-4.2-4.5-4.2z" />
            </svg>
          </div>
          <span className="font-display text-xl font-bold text-white tabular-nums tracking-tight">
            {coins.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Top-Right: Glossy Purple Wardrobe & Shop Buttons (Zero AD Badges) */}
      <div className="pointer-events-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="glossy-btn w-11 h-11 rounded-full bg-slate-900/75 border-2 border-white/40 text-white flex items-center justify-center cursor-pointer"
        >
          {muted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5 text-lime-400" />}
        </button>

        <button
          type="button"
          onClick={onOpenWardrobe}
          aria-label="Open Wardrobe"
          className="glossy-btn w-12 h-12 rounded-full bg-gradient-to-b from-purple-500 to-indigo-700 border-2 border-purple-200 text-white flex items-center justify-center cursor-pointer"
        >
          <Shirt className="w-5.5 h-5.5" />
        </button>

        <button
          type="button"
          onClick={onOpenWardrobe}
          aria-label="Open Coin Shop"
          className="glossy-btn w-12 h-12 rounded-full bg-gradient-to-b from-fuchsia-500 to-purple-700 border-2 border-fuchsia-200 text-white flex items-center justify-center cursor-pointer"
        >
          <ShoppingBag className="w-5.5 h-5.5" />
        </button>
      </div>
    </header>
  );
};
