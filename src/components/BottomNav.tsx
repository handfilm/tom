import React from 'react';
import { Cross, Home, Moon, Sparkles, UtensilsCrossed } from 'lucide-react';
import { PetStats, RoomId } from '../types/game';

interface BottomNavProps {
  activeRoom: RoomId;
  stats: PetStats;
  isSick: boolean;
  onSelectRoom: (room: RoomId) => void;
}

const DOCK_ROOMS: Array<{
  id: RoomId;
  label: string;
  statKey: keyof PetStats;
  iconBg: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'playroom',
    label: 'Play',
    statKey: 'fun',
    iconBg: 'from-amber-400 to-orange-500',
    icon: Sparkles,
  },
  {
    id: 'kitchen',
    label: 'Eat',
    statKey: 'hunger',
    iconBg: 'from-rose-500 to-emerald-500',
    icon: UtensilsCrossed,
  },
  {
    id: 'bathroom',
    label: 'Care',
    statKey: 'hygiene',
    iconBg: 'from-sky-400 to-cyan-600',
    icon: Cross,
  },
  {
    id: 'bedroom',
    label: 'Sleep',
    statKey: 'energy',
    iconBg: 'from-indigo-500 to-purple-700',
    icon: Moon,
  },
  {
    id: 'yard',
    label: 'Yard',
    statKey: 'yard',
    iconBg: 'from-emerald-400 to-green-600',
    icon: Home,
  },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeRoom,
  stats,
  isSick,
  onSelectRoom,
}) => {
  const radius = 24;
  const circumference = 2 * Math.PI * radius;

  return (
    <nav
      aria-label="Rooms Dock"
      className="relative z-30 w-full px-2 sm:px-4 pb-3 pt-1 flex justify-center pointer-events-none"
    >
      <div className="pointer-events-auto w-full max-w-md grid grid-cols-5 gap-1.5 sm:gap-2.5 items-end">
        {DOCK_ROOMS.map((room) => {
          const Icon = room.icon;
          const isActive = activeRoom === room.id;
          const val = Math.max(0, Math.min(100, stats[room.statKey]));
          const dashOffset = circumference * (1 - val / 100);
          const needsAlert = val < 35 || (room.id === 'bathroom' && isSick);

          return (
            <button
              key={room.id}
              type="button"
              onClick={() => onSelectRoom(room.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex flex-col items-center justify-center transition-transform duration-150 cursor-pointer focus:outline-none ${
                isActive ? '-translate-y-2 scale-108' : 'hover:-translate-y-0.5'
              }`}
            >
              <div className="relative w-14 h-14 flex items-center justify-center rounded-full bg-slate-900/65 shadow-xl">
                {/* Circular Lime-Green / Red Status Progress Ring */}
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 56 56">
                  <circle
                    cx="28"
                    cy="28"
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.22)"
                    strokeWidth="5"
                  />
                  <circle
                    cx="28"
                    cy="28"
                    r={radius}
                    fill="none"
                    stroke={needsAlert ? '#EF4444' : '#84CC16'}
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-500 ease-out"
                  />
                </svg>

                {/* Glossy Bubbly Circular Button */}
                <div
                  className={`glossy-pill relative z-10 w-10.5 h-10.5 rounded-full bg-gradient-to-b ${room.iconBg} border-2 border-white/90 text-white flex items-center justify-center`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                {needsAlert && (
                  <span className="absolute -top-0.5 -right-0.5 z-20 w-5 h-5 rounded-full bg-red-500 border-2 border-white text-white font-display font-bold text-[11px] flex items-center justify-center shadow">
                    !
                  </span>
                )}
              </div>

              <span
                className={`mt-1 px-2 py-0.5 rounded-full font-display text-[11px] font-bold tracking-tight text-white shadow-sm ${
                  isActive ? 'bg-slate-950/85' : 'bg-slate-950/55'
                }`}
              >
                {room.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
