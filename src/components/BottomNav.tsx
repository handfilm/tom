import React from 'react';
import { Bath, Gamepad2, Moon, Music, UtensilsCrossed } from 'lucide-react';
import { PetStats, RoomId } from '../types/game';

interface BottomNavProps {
  activeRoom: RoomId;
  stats: PetStats;
  isSick: boolean;
  onSelectRoom: (room: RoomId) => void;
}

interface RoomNavItem {
  id: RoomId;
  label: string;
  statKey: keyof PetStats;
  ringColor: string;
  bgActive: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROOMS: RoomNavItem[] = [
  {
    id: 'playroom',
    label: 'Play',
    statKey: 'fun',
    ringColor: '#F59E0B',
    bgActive: 'from-amber-400 to-orange-500 text-white',
    icon: Music,
  },
  {
    id: 'kitchen',
    label: 'Kitchen',
    statKey: 'hunger',
    ringColor: '#10B981',
    bgActive: 'from-emerald-400 to-green-600 text-white',
    icon: UtensilsCrossed,
  },
  {
    id: 'bathroom',
    label: 'Care',
    statKey: 'hygiene',
    ringColor: '#0EA5E9',
    bgActive: 'from-sky-400 to-blue-600 text-white',
    icon: Bath,
  },
  {
    id: 'bedroom',
    label: 'Sleep',
    statKey: 'energy',
    ringColor: '#8B5CF6',
    bgActive: 'from-indigo-400 to-purple-600 text-white',
    icon: Moon,
  },
  {
    id: 'arcade',
    label: 'Games',
    statKey: 'arcade',
    ringColor: '#EC4899',
    bgActive: 'from-pink-400 to-rose-600 text-white',
    icon: Gamepad2,
  },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeRoom,
  stats,
  isSick,
  onSelectRoom,
}) => {
  const radius = 21;
  const circumference = 2 * Math.PI * radius;

  return (
    <nav
      aria-label="Rooms navigation"
      className="relative z-40 w-full px-2 sm:px-4 pb-2.5 pt-1.5 bg-white/85 backdrop-blur-md border-t-2 border-white/90 shadow-[0_-6px_20px_rgba(15,23,42,0.12)]"
    >
      <div className="max-w-lg mx-auto grid grid-cols-5 gap-1.5 sm:gap-2">
        {ROOMS.map((room) => {
          const Icon = room.icon;
          const isActive = activeRoom === room.id;
          const value = Math.max(0, Math.min(100, stats[room.statKey]));
          const dashOffset = circumference * (1 - value / 100);
          const lowNeed = value < 30 || (room.id === 'bathroom' && isSick);

          return (
            <button
              key={room.id}
              type="button"
              onClick={() => onSelectRoom(room.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group flex flex-col items-center justify-center py-1 rounded-2xl transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                isActive ? '-translate-y-1.5 scale-105' : 'hover:-translate-y-0.5'
              }`}
            >
              <div className="relative w-12 h-12 flex items-center justify-center">
                {/* Circular Status Progress Ring */}
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 50 50">
                  <circle
                    cx="25"
                    cy="25"
                    r={radius}
                    fill="#FFFFFF"
                    stroke="#E2E8F0"
                    strokeWidth="4.5"
                  />
                  <circle
                    cx="25"
                    cy="25"
                    r={radius}
                    fill="none"
                    stroke={lowNeed ? '#EF4444' : room.ringColor}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-500 ease-out"
                  />
                </svg>

                {/* Glossy Room Icon Button */}
                <div
                  className={`relative z-10 w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                    isActive
                      ? `bg-gradient-to-b ${room.bgActive} shadow-sm`
                      : 'bg-slate-50 text-slate-700 group-hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" />
                </div>

                {/* Alert exclamation if sick or low */}
                {lowNeed && (
                  <span
                    className="absolute -top-0.5 -right-0.5 z-20 w-4.5 h-4.5 rounded-full bg-rose-500 border-2 border-white text-white font-display font-bold text-[10px] flex items-center justify-center shadow-sm"
                    aria-label="Needs attention"
                  >
                    !
                  </span>
                )}
              </div>

              <span
                className={`mt-0.5 font-display text-[11px] font-bold tracking-tight whitespace-nowrap ${
                  isActive ? 'text-slate-900' : 'text-slate-600'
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
