import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Mic,
  MicOff,
  Plus,
  ShoppingCart,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { BathroomMode, RoomId } from '../types/game';

interface TopHudProps {
  level: number;
  xp: number;
  xpToNext: number;
  coins: number;
  room: RoomId;
  bathroomMode: BathroomMode;
  health: number;
  muted: boolean;
  micAlwaysOn: boolean;
  inputLevel: number;
  onOpenWardrobe: () => void;
  onToggleMute: () => void;
  onToggleMic: () => void;
  onDrumHit: (piece: 'bass' | 'snare' | 'tom' | 'cymbal') => void;
  onExitSubMode: () => void;
}

const PawCoinSvg: React.FC = () => (
  <div className="w-9 h-9 rounded-full bg-gradient-to-b from-yellow-200 via-amber-400 to-amber-600 border-2 border-yellow-100 flex items-center justify-center shadow-lg shrink-0 -mr-1.5">
    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-amber-900">
      <circle cx="8" cy="8.5" r="1.8" />
      <circle cx="12" cy="7" r="1.8" />
      <circle cx="16" cy="8.5" r="1.8" />
      <path d="M12 10.5c-2.6 0-4.5 2-4.5 4.2 0 1.6 1.2 2.8 2.8 2.8.8 0 1.2-.3 1.7-.3s.9.3 1.7.3c1.6 0 2.8-1.2 2.8-2.8 0-2.2-1.9-4.2-4.5-4.2z" />
    </svg>
  </div>
);

export const TopHud: React.FC<TopHudProps> = ({
  level,
  xp,
  xpToNext,
  coins,
  room,
  bathroomMode,
  health,
  muted,
  micAlwaysOn,
  inputLevel,
  onOpenWardrobe,
  onToggleMute,
  onToggleMic,
  onDrumHit,
  onExitSubMode,
}) => {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0.06, Math.min(1, xp / xpToNext));
  const strokeDashoffset = circumference * (1 - pct);

  const isDoctor = room === 'bathroom' && bathroomMode === 'doctor';
  const isDental = room === 'bathroom' && bathroomMode === 'dental';
  const isPlayroom = room === 'playroom';

  return (
    <header className="relative z-30 w-full px-3 sm:px-5 pt-2.5 pb-1 flex items-start justify-between gap-2 pointer-events-none">
      {/* Top-Left: Glossy Purple Level Circle (Pure Number) + Shopping Cart Button Below */}
      <div className="pointer-events-auto flex flex-col items-center gap-2">
        {!isDoctor && (
          <div
            className="relative w-15.5 h-15.5 flex items-center justify-center rounded-full bg-sky-200/80 border-2 border-white/80 shadow-xl"
            title={`Level ${level} (${xp}/${xpToNext} XP)`}
          >
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 60 60">
              <circle
                cx="30"
                cy="30"
                r={radius}
                fill="none"
                stroke="rgba(148,163,184,0.4)"
                strokeWidth="5.5"
              />
              <circle
                cx="30"
                cy="30"
                r={radius}
                fill="none"
                stroke="#84CC16"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-500 ease-out"
              />
            </svg>
            <div className="glossy-pill relative z-10 w-11.5 h-11.5 rounded-full bg-gradient-to-b from-fuchsia-400 via-purple-500 to-purple-700 border-2 border-purple-200 flex items-center justify-center text-white">
              <span className="font-display text-2xl font-bold tabular-nums drop-shadow">
                {level}
              </span>
            </div>
          </div>
        )}

        {/* Glossy Purple Shopping Cart Button (Screenshots 2, 5, 6) */}
        {!isDoctor && !isDental && !isPlayroom && (
          <button
            type="button"
            onClick={onOpenWardrobe}
            aria-label="Open Wardrobe Shop"
            className="glossy-btn w-11.5 h-11 rounded-2xl bg-gradient-to-b from-fuchsia-400 via-purple-500 to-purple-700 border-2 border-purple-200 text-white flex items-center justify-center cursor-pointer"
          >
            <ShoppingCart className="w-5.5 h-5.5" />
          </button>
        )}

        {/* Compact Always-Active Talk Mic Pill */}
        {!isDental && (
          <div className="flex flex-col items-center gap-1">
            <button
              type="button"
              onClick={onToggleMic}
              aria-label={micAlwaysOn ? 'Pause microphone' : 'Turn on voice mimicry microphone'}
              className={`glossy-btn px-2.5 py-1.5 rounded-full border-2 border-white flex items-center gap-1.5 font-display text-[11px] font-bold cursor-pointer ${
                micAlwaysOn
                  ? 'bg-gradient-to-b from-lime-400 to-green-600 text-slate-950'
                  : 'bg-slate-950/70 text-white'
              }`}
            >
              {micAlwaysOn ? (
                <Mic className="w-3.5 h-3.5" />
              ) : (
                <MicOff className="w-3.5 h-3.5 text-rose-400" />
              )}
              <span>{micAlwaysOn ? 'Mic On' : 'Talk'}</span>
            </button>
            {micAlwaysOn && (
              <div className="w-16 h-1.5 bg-slate-950/75 rounded-full overflow-hidden border border-white/40">
                <div
                  className="h-full bg-lime-400 rounded-full transition-transform duration-75 origin-left"
                  style={{ transform: `scaleX(${Math.max(0.08, inputLevel)})` }}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Top-Center: Room-Specific Bar (Doctor Health Bar / Playroom Drum Pill / Coin Balance Pill) */}
      <div className="pointer-events-auto pt-1 flex flex-col items-center gap-1.5">
        {isDoctor ? (
          /* Screenshot 3: Green Cross + Red Health Bar */
          <div className="flex items-center">
            <div className="relative z-10 w-10 h-10 rounded-xl bg-white border-2 border-slate-200 flex items-center justify-center shadow-md -mr-2">
              <Plus className="w-6 h-6 text-green-500 stroke-[4]" />
            </div>
            <div className="w-44 sm:w-52 h-6 rounded-full bg-slate-900/75 border-2 border-white p-0.5 shadow-lg overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-b from-rose-400 via-red-500 to-red-700 transition-all duration-300"
                style={{ width: `${Math.max(8, health)}%` }}
              />
            </div>
          </div>
        ) : isPlayroom ? (
          /* Screenshot 1: Glossy Purple Drum Top Capsule [ < | drum | > | X ] */
          <div className="glossy-pill flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-b from-purple-500 to-indigo-700 border-2 border-purple-200 shadow-xl">
            <button
              type="button"
              onClick={() => onDrumHit('tom')}
              aria-label="Hit Floor Tom"
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 stroke-[3]" />
            </button>
            <button
              type="button"
              onClick={() => onDrumHit('bass')}
              aria-label="Hit Bass Drum"
              className="px-2 py-0.5 rounded-full hover:bg-white/15 flex items-center gap-1.5 cursor-pointer"
            >
              <svg viewBox="0 0 36 28" className="w-8 h-6">
                <rect x="4" y="6" width="28" height="16" rx="4" fill="#DC2626" stroke="#CBD5E1" strokeWidth="2" />
                <ellipse cx="18" cy="6" rx="14" ry="4" fill="#FEF9C3" stroke="#E2E8F0" strokeWidth="1.5" />
                <polygon points="8,9 13,9 10.5,16" fill="#FACC15" />
                <polygon points="15.5,9 20.5,9 18,16" fill="#FACC15" />
                <polygon points="23,9 28,9 25.5,16" fill="#FACC15" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => onDrumHit('snare')}
              aria-label="Hit Snare Drum"
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-5 h-5 stroke-[3]" />
            </button>
            <button
              type="button"
              onClick={() => onDrumHit('cymbal')}
              aria-label="Crash Cymbal"
              className="glossy-btn w-8 h-8 rounded-full bg-gradient-to-b from-fuchsia-400 to-purple-600 border-2 border-white text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4.5 h-4.5 stroke-[3]" />
            </button>
          </div>
        ) : (
          /* Screenshots 2, 5, 6, 7: Dark Coin Balance Pill with Gold Paw Coin Overlapping Right */
          <div className="glossy-pill flex items-center gap-2 pl-2.5 pr-1 py-0.5 rounded-full bg-slate-950/70 border border-white/25">
            {isDental && (
              <button
                type="button"
                onClick={onOpenWardrobe}
                aria-label="Open Shop"
                className="w-6 h-6 rounded-full bg-purple-500 border border-purple-200 text-white flex items-center justify-center -ml-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
              </button>
            )}
            <span className="font-display text-lg sm:text-xl font-bold text-white tabular-nums tracking-tight px-1.5">
              {coins.toLocaleString()}
            </span>
            <PawCoinSvg />
          </div>
        )}
      </div>

      {/* Top-Right: Glossy Purple Wardrobe/Deck Circle + Audio Mute (Strictly Zero AD Badges!) */}
      <div className="pointer-events-auto flex items-center gap-2">
        {(isDoctor || isDental) && (
          <button
            type="button"
            onClick={onExitSubMode}
            aria-label="Back to Bathroom"
            className="glossy-btn w-10.5 h-10.5 rounded-full bg-gradient-to-b from-fuchsia-400 to-purple-700 border-2 border-white text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[3]" />
          </button>
        )}

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="glossy-btn w-10 h-10 rounded-full bg-slate-950/65 border-2 border-white/50 text-white flex items-center justify-center cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-4.5 h-4.5 text-rose-400" />
          ) : (
            <Volume2 className="w-4.5 h-4.5 text-lime-400" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenWardrobe}
          aria-label="Open Wardrobe and Outfits"
          className="glossy-btn w-12 h-12 rounded-full bg-gradient-to-b from-fuchsia-400 via-purple-500 to-purple-700 border-2 border-purple-200 text-white flex items-center justify-center cursor-pointer"
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-none stroke-white" strokeWidth="2.2">
            <rect x="4" y="6" width="14" height="12" rx="3" fill="rgba(255,255,255,0.22)" />
            <polygon points="9,9 15,12 9,15" fill="#FFFFFF" stroke="none" />
            <path d="M8 4h10a2 2 0 0 1 2 2v10" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </header>
  );
};
